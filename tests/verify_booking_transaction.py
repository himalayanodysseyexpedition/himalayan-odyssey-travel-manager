"""Real PostgreSQL rehearsal; only run against a disposable CI fixture database."""
import concurrent.futures
import os
import subprocess
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OWNER='11111111-1111-4111-8111-111111111111'
OTHER='22222222-2222-4222-8222-222222222222'
def psql(sql=None,file=None,ok=True):
    cmd=['sudo','-u','postgres','psql','-X','-qAt','-v','ON_ERROR_STOP=1','-d','hoe_conversion_fixture']
    cmd+=['-f','-'] if file else ['-c',sql]
    r=subprocess.run(cmd,input=file.read_text() if file else None,text=True,capture_output=True,timeout=25)
    if ok and r.returncode: raise AssertionError(r.stderr)
    if not ok and not r.returncode: raise AssertionError('Unexpected success')
    return r.stdout.strip()
def lead(n,owner=OWNER,dest='Spiti'):
    uid=f'33333333-3333-4333-8333-{n:012d}'
    psql(f"insert into public.leads values ('{uid}','{owner}',null,'{dest}','2027-01-01',2,'Website','Website lead form · Channel: google_business_profile · Landing: /', 'Home city: Mumbai'); insert into public.calling_leads values ('{uid}');")
    return uid
def convert(uid,owner=OWNER,role='authenticated',ok=True,amount='1000'):
    return psql(f"set role {role}; set request.jwt.claim.sub='{owner}'; select public.convert_lead_once('{uid}',2,{amount},500,'fixture',100);",ok=ok)
def count(table,where):
    return psql(f"select count(*) from public.{table} where {where}")
class Conversion(unittest.TestCase):
    def test_success_and_retry(self):
        uid=lead(1); b=convert(uid); self.assertEqual(convert(uid),b)
        self.assertEqual(count('bookings',f"source_lead_id='{uid}'"),'1')
        self.assertEqual(count('leads',f"id='{uid}'"),'0')
        self.assertEqual(count('calling_leads',f"id='{uid}'"),'0')
        self.assertEqual(psql(f"select total_amount||':'||amount_paid from public.bookings where id='{b}'"),'2000:100')
        self.assertIn('Marketing channel: google_business_profile',psql(f"select notes from public.bookings where id='{b}'"))
    def test_concurrent_retries(self):
        uid=lead(2)
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            a,b=list(pool.map(convert,[uid,uid]))
        self.assertEqual(a,b);self.assertEqual(count('bookings',f"source_lead_id='{uid}'"),'1')
    def test_cleanup_failure_rolls_back(self):
        uid=lead(3,dest='fail-cleanup');convert(uid,ok=False)
        self.assertEqual(count('bookings',f"source_lead_id='{uid}'"),'0')
        self.assertEqual(count('leads',f"id='{uid}'"),'1')
        self.assertEqual(count('calling_leads',f"id='{uid}'"),'1')
    def test_other_owner_and_anon_denied(self):
        uid=lead(4);convert(uid,owner=OTHER,ok=False);convert(uid,owner='',role='anon',ok=False)
        self.assertEqual(count('leads',f"id='{uid}'"),'1')
        b=convert(uid);self.assertTrue(b);convert(uid,owner=OTHER,ok=False)
    def test_invalid_amount_no_write(self):
        uid=lead(5)
        for amount in ['-1',"'NaN'","'Infinity'","null"]:convert(uid,amount=amount,ok=False)
        self.assertEqual(count('bookings',f"source_lead_id='{uid}'"),'0')
    def test_historical_partial_conversion_blocks_retry(self):
        uid=lead(6)
        psql(f"insert into public.bookings(owner_id,package_quantity,notes) values('{OWNER}',1,'Marketing lead ID: {uid}'||chr(10)||'Marketing origin city: unknown'||chr(10)||'Marketing channel: google_search')")
        convert(uid,ok=False)
        self.assertEqual(count('leads',f"id='{uid}'"),'1')
        self.assertEqual(count('bookings',f"source_lead_id='{uid}'"),'0')
if __name__=='__main__':
    if os.environ.get('HOE_DISPOSABLE_PG')!='1':raise SystemExit('Fixture-only: explicit CI guard required')
    psql(file=ROOT/'tests/booking_conversion_fixture.sql')
    psql(file=ROOT/'review/booking-conversion-candidate.sql')
    unittest.main(verbosity=2)
