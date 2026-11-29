"""Backup/restore rehearsal using only synthetic data and local disposable PostgreSQL."""
import hashlib
import os
import subprocess
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
SOURCE="hoe_backup_fixture"
TARGET="hoe_restore_fixture"
OWNER="11111111-1111-4111-8111-111111111111"
OTHER="22222222-2222-4222-8222-222222222222"
LEAD="33333333-3333-4333-8333-333333333333"

def run(program,*args,data=None,ok=True):
    env={k:v for k,v in os.environ.items() if not k.startswith("PG")}
    r=subprocess.run(["sudo","-u","postgres",program,*args],input=data,capture_output=True,timeout=30,env=env)
    if ok and r.returncode: raise AssertionError(r.stderr.decode(errors="replace"))
    if not ok and not r.returncode: raise AssertionError("Unexpected success")
    return r.stdout

def sql(db,query,ok=True):
    assert db in (SOURCE,TARGET)
    return run("psql","-X","-qAt","-v","ON_ERROR_STOP=1","-d",db,"-c",query,ok=ok).decode().strip()

def snapshot(db):
    return sql(db,"select jsonb_build_object('leads',(select jsonb_agg(to_jsonb(l) order by id) from public.leads l),'bookings',(select jsonb_agg(to_jsonb(b) order by id) from public.bookings b),'calling_leads',(select jsonb_agg(to_jsonb(c) order by id) from public.calling_leads c))")

class BackupRestore(unittest.TestCase):
    def test_backup_restore_and_post_restore_conversion(self):
        run("psql","-X","-q","-v","ON_ERROR_STOP=1","-d",SOURCE,"-f","-",data=(ROOT/"tests/booking_conversion_fixture.sql").read_bytes())
        sql(SOURCE,f"insert into public.leads values ('{LEAD}','{OWNER}',null,'Spiti','2027-01-01',2,'Website','Website lead form · Channel: google_search · Landing: /','Home city: Mumbai'); insert into public.calling_leads values ('{LEAD}'); insert into public.bookings(owner_id,package_quantity,total_amount,amount_paid,notes) values ('{OWNER}',1,1200,300,'fixture booking');")
        before=snapshot(SOURCE)
        archive=run("pg_dump","--format=custom","--dbname",SOURCE)
        self.assertTrue(archive.startswith(b"PGDMP"))
        digest=hashlib.sha256(archive).hexdigest()
        contents=run("pg_restore","--list",data=archive)
        for token in (b"leads",b"bookings",b"POLICY",b"FK CONSTRAINT"):
            self.assertIn(token,contents)
        run("pg_restore","--exit-on-error","--single-transaction","--dbname",TARGET,data=archive)
        self.assertEqual(hashlib.sha256(archive).hexdigest(),digest)
        self.assertEqual(snapshot(TARGET),before)
        print("PASS: backup archive validated and restored data exactly matches source",flush=True)
        for table in ("leads","bookings"):
            self.assertEqual(sql(TARGET,f"select relrowsecurity from pg_class where oid='public.{table}'::regclass"),"t")
            for owner,n in ((OWNER,"1"),(OTHER,"0")):
                self.assertEqual(sql(TARGET,f"set role authenticated; set request.jwt.claim.sub='{owner}'; select count(*) from public.{table}"),n)
        print("PASS: restored RLS and owner isolation",flush=True)
        run("psql","-X","-q","-v","ON_ERROR_STOP=1","-d",TARGET,"-f","-",data=(ROOT/"review/booking-conversion-candidate.sql").read_bytes())
        q=f"set role authenticated; set request.jwt.claim.sub='{OWNER}'; select public.convert_lead_once('{LEAD}',2,1000,500,'fixture',100)"
        bid=sql(TARGET,q)
        self.assertEqual(sql(TARGET,q),bid)
        self.assertEqual(sql(TARGET,f"select count(*) from public.bookings where source_lead_id='{LEAD}'"),"1")
        self.assertEqual(sql(TARGET,f"select count(*) from public.calling_leads where id='{LEAD}'"),"0")
        self.assertEqual(sql(TARGET,f"select total_amount||':'||amount_paid from public.bookings where id='{bid}'"),"2000:100")
        self.assertEqual(snapshot(SOURCE),before)
        print("PASS: candidate migration and retry on restored copy; original source untouched",flush=True)

if __name__=="__main__":
    if os.environ.get("HOE_DISPOSABLE_PG")!="1":raise SystemExit("Fixture only; CI guard required")
    unittest.main(verbosity=2)
