"""Exercise business scheduling invariants on a fresh file-backed SQLite database."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date,datetime,timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
import json,os,secrets,sys
from fastapi.testclient import TestClient
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parents[1]/"backend"))

def run():
    with TemporaryDirectory() as tmp:
        os.environ.update(VITAGUARD_DB_PATH=str(Path(tmp)/"fixture.db"),VITAGUARD_APPLY_PHASE2_SCHEMA="1",
                          JWT_SECRET=secrets.token_urlsafe(48),VITAGUARD_ENV="development")
        from app.main import app
        from app.auth import create_access_token
        from app.database.database import SessionLocal,engine
        from app.models.models import User,PredictionRecord,Appointment
        from app.models.phase2 import DoctorTimeBlock
        day=(date.today()+timedelta(days=4)).isoformat()
        headers={}
        with SessionLocal() as db:
            for i,role in enumerate(["patient","patient","doctor","doctor"],1):
                name=f"synthetic{i}"
                db.add(User(id=i,name=name,username=name,email=name+"@example.invalid",password_hash="unused",
                            role=role,is_active=1,verification_status="approved"))
                headers[i]={"Authorization":"Bearer "+create_access_token({"sub":str(i),"username":name,"role":role})}
            db.flush()
            for i in [1,2]:db.add(PredictionRecord(user_id=i,prediction=0,risk_level="Low Risk",risk_probability_percentage=10))
            db.add(DoctorTimeBlock(doctor_id=3,block_date=day,block_time="14:00"))
            db.commit()
        results={}
        with TestClient(app) as client:
            def book(pair,slot):
                return client.post("/api/appointments",headers=headers[pair[0]],json={"doctor_id":pair[1],"date":day,"time":slot,"kind":"diabetes"}).status_code
            def available(slot):
                response=client.get("/api/appointments/slots",headers=headers[1],params={"doctor_id":3,"date":day})
                return next(x["available"] for x in response.json()["slots"] if x["time"]==slot)
            for name,slot,pairs in [("doctor","10:00",[(1,3),(2,3)]),("patient","11:00",[(1,3),(1,4)]),
                                     ("duplicate","12:00",[(1,3),(1,3)])]:
                gate=Barrier(4)
                def compete(i):
                    gate.wait(timeout=10)
                    return book(pairs[i%2],slot)
                with ThreadPoolExecutor(4) as pool:codes=sorted(pool.map(compete,range(4)))
                assert codes==[200,409,409,409],codes
                results[name]=codes
            assert not available("12:00") and not available("14:00")
            results["blocked_booking"]=book((1,3),"14:00")
            with SessionLocal() as db:
                original=db.query(Appointment).filter_by(patient_id=1,doctor_id=3).filter(
                    Appointment.starts_at==datetime.fromisoformat(day+"T12:00")).one()
                original_id=original.id
                begin=datetime.fromisoformat(day+"T15:15")
                db.add(Appointment(patient_id=2,doctor_id=4,kind="diabetes",record_id=1,status="confirmed",
                                   starts_at=begin,ends_at=begin+timedelta(minutes=30)))
                db.commit()
            for pair,slot in [((1,4),"15:00"),((2,3),"15:30")]:
                assert book(pair,slot)==409
            suggest=client.post(f"/api/doctor/appointments/{original_id}/suggest",headers=headers[3],
                                json={"date":day,"time":"14:00","note":"Synthetic fixture"})
            assert suggest.status_code==200
            refused=client.post(f"/api/appointments/{original_id}/accept-suggestion",headers=headers[1])
            assert refused.status_code==409 and not available("12:00")
            results["blocked_reschedule"]=refused.status_code
            results["legacy_partial_overlaps_rejected"]=2
        with SessionLocal() as db:results["rows"]=db.query(Appointment).count()
        engine.dispose()
        return results
if __name__=="__main__":
    result=run()
    print(json.dumps(result))
    assert result["blocked_booking"]==409 and result["rows"]==4
