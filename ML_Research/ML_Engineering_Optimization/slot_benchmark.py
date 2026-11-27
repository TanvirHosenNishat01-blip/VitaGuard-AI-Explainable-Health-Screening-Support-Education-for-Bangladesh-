"""Exercise doctor and patient conflicts using synthetic accounts and a temporary SQLite file."""
from datetime import datetime, timedelta
from tempfile import TemporaryDirectory
import os
import secrets
import sys
import json
import time
from pathlib import Path
import numpy as np
from fastapi.testclient import TestClient
from sqlalchemy import event

OUT = Path(__file__).resolve().parent
sys.path.insert(0, str(OUT.parents[1] / "backend"))


def run():
    with TemporaryDirectory() as tmp:
        os.environ.update(VITAGUARD_DB_PATH=str(Path(tmp)/"slots.db"), VITAGUARD_ENV="development",
                          VITAGUARD_APPLY_PHASE2_SCHEMA="1", JWT_SECRET=secrets.token_urlsafe(48),
                          CORS_ORIGINS="http://localhost:5173")
        from app.main import app
        from app.database.database import SessionLocal, engine
        from app.models.models import User, Appointment
        from app.models.phase2 import DoctorTimeBlock
        from app.auth import get_password_hash
        pw = secrets.token_urlsafe(24)
        pw_hash = get_password_hash(pw)
        start = (datetime.now()+timedelta(days=4)).replace(hour=10,minute=15,second=0,microsecond=0)
        date = start.strftime("%Y-%m-%d")
        with SessionLocal() as db:
            for i,role in enumerate(["patient","doctor","patient","doctor"],1):
                db.add(User(id=i,username=f"synthetic{i}",name=f"Synthetic {i}",email=f"test{i}@example.invalid",
                            role=role,password_hash=pw_hash,verification_status="approved",is_active=1))
            db.flush()
            for patient,doctor,delta,status in [(1,4,0,"confirmed"),(3,2,90,"pending"),(3,4,180,"pending"),(1,2,210,"cancelled")]:
                at=start+timedelta(minutes=delta)
                db.add(Appointment(patient_id=patient,doctor_id=doctor,record_id=1,kind="diabetes",starts_at=at,
                                   ends_at=at+timedelta(minutes=30),status=status))
            db.add(DoctorTimeBlock(doctor_id=2,block_date=date,block_time="14:00"))
            db.commit()
        statements = 0
        @event.listens_for(engine,"before_cursor_execute")
        def count(*args):
            nonlocal statements
            statements+=1

        with TestClient(app) as client:
            login=client.post("/api/auth/login",json={"username":"synthetic1","password":pw,"role":"patient"})
            assert login.status_code==200, login.status_code
            headers={"Authorization":"Bearer "+login.json()["token"]}
            timings=[];counts=[]
            for _ in range(100):
                prior=statements
                before=time.perf_counter()
                res=client.get("/api/appointments/slots",params={"doctor_id":2,"date":date},headers=headers)
                timings.append(1000*(time.perf_counter()-before))
                counts.append(statements-prior)
                assert res.status_code==200
                rows=res.json()["slots"]
                assert len(rows)==16
                assert {r["time"] for r in rows if not r["available"]}=={"10:00","10:30","11:30","12:00","14:00"}
        event.remove(engine,"before_cursor_execute",count)
        engine.dispose()
        return dict(samples=len(timings),queries_min=min(counts),queries_max=max(counts),p50_ms=np.median(timings),
                    p95_ms=np.percentile(timings,95),p99_ms=np.percentile(timings,99))


if __name__=="__main__":
    data=run()
    with (OUT/f"slots_{sys.argv[1]}.json").open("x") as f:json.dump(data,f,indent=2)
    print(data)
