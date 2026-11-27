"""Single-process Windows TestClient benchmark. Synthetic inputs, disposable DB."""
import ctypes
from ctypes import wintypes
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from tempfile import TemporaryDirectory
from pathlib import Path
from unittest.mock import patch
import hashlib,json,os,secrets,sys,time
import numpy as np
from fastapi.testclient import TestClient
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[1]/"backend"))

def memory_mib():
    class Counters(ctypes.Structure):
        _fields_=[("cb",wintypes.DWORD),("faults",wintypes.DWORD)]+[(name,ctypes.c_size_t) for name in
            ("peak","working","peakpaged","paged","peaknonpaged","nonpaged","pagefile","peakpagefile")]
    counters=Counters(); counters.cb=ctypes.sizeof(counters)
    ok=ctypes.windll.psapi.GetProcessMemoryInfo(wintypes.HANDLE(-1),ctypes.byref(counters),counters.cb)
    if not ok:raise ctypes.WinError()
    return counters.working/2**20

def run():
    with TemporaryDirectory() as tmp, ExitStack() as cleanup:
        os.environ.update(VITAGUARD_DB_PATH=str(Path(tmp)/"fixture.db"),JWT_SECRET=secrets.token_urlsafe(48),
                          VITAGUARD_ENV="development",VITAGUARD_APPLY_PHASE2_SCHEMA="0")
        start=time.perf_counter()
        from app.main import app
        from app.database.database import engine
        cleanup.callback(engine.dispose)
        from app.services.model_service import predict_cardio
        out={"cold_app_import_ms":1000*(time.perf_counter()-start),"runs":[],"public_profile":{}}
        fixture=json.loads((HERE/"cleveland_fixture.json").read_text())
        first=time.perf_counter()
        assert predict_cardio(fixture[0]["input"])==fixture[0]["expected"]
        out["first_cardio_ms"]=1000*(time.perf_counter()-first)
        with TestClient(app) as client:
            targets={}
            for path in ["/api/ai/lineage","/api/evaluation"]:
                sample=client.get(path);sample.raise_for_status()
                targets[path]=sample.content
                old=json.loads((HERE.parent/"ML_Engineering_Optimization/benchmark_after.json").read_text())
                assert hashlib.sha256(json.dumps(sample.json(),sort_keys=True).encode()).hexdigest()==old[path]["response_sha256"]
                # Nested FastAPI routers can obscure route.endpoint; instrument actual requests.
                timers={"read_ms":0.,"parse_ms":0.};read=Path.read_text;parse=json.loads
                def timed(fn,key,*args,**kwargs):
                    start=time.perf_counter()
                    try:return fn(*args,**kwargs)
                    finally:timers[key]+=1000*(time.perf_counter()-start)
                with patch.object(Path,"read_text",lambda *a,**kw:timed(read,"read_ms",*a,**kw)),patch.object(json,"loads",lambda *a,**kw:timed(parse,"parse_ms",*a,**kw)):
                    start=time.perf_counter()
                    for _ in range(30):assert client.get(path).content==sample.content
                    total=1000*(time.perf_counter()-start)/30
                parsed=sample.json();start=time.perf_counter()
                for _ in range(100):json.dumps(parsed,ensure_ascii=False,separators=(",",":"))
                out["public_profile"][path]={**{k:v/30 for k,v in timers.items()},"mean_roundtrip_ms":total,
                    "standalone_json_encode_ms":10*(time.perf_counter()-start),"response_bytes":len(sample.content)}
            for name in [*targets,"cardio_service"]:
                def one(i):
                    start=time.perf_counter()
                    if name=="cardio_service":
                        row=fixture[i%len(fixture)];ok=predict_cardio(row["input"])==row["expected"]
                    else:
                        response=client.get(name);ok=response.status_code==200 and response.content==targets[name]
                    return 1000*(time.perf_counter()-start),ok
                for workers in [1,5,10,20,1]:
                    with ThreadPoolExecutor(workers) as pool:
                        mem=memory_mib();cpu=time.process_time();start=time.perf_counter()
                        results=list(pool.map(one,range(120)));duration=time.perf_counter()-start
                        used=time.process_time()-cpu
                        times,ok=zip(*results)
                        out["runs"].append(dict(target=name,clients=workers,samples=len(ok),failures=ok.count(False),
                            throughput=len(ok)/duration,p50_ms=np.median(times),p95_ms=np.percentile(times,95),
                            p99_ms=np.percentile(times,99),cpu_core_percent=100*used/duration,
                            working_set_mib_before=mem,working_set_mib_after=memory_mib()))
    return out
if __name__=="__main__":
    result=run()
    with (HERE/"load_results.json").open("x") as f:json.dump(result,f,indent=2)
    assert all(r["failures"]==0 for r in result["runs"])
