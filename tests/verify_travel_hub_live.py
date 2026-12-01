"""Public-only live smoke checks. No messages, reservations, or database writes."""
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
from concurrent.futures import ThreadPoolExecutor
BASE="https://himalayanexpedition.co.in"
today=datetime.now(ZoneInfo("Asia/Kolkata")).date()
start=(today+timedelta(days=3)).isoformat()
end=(today+timedelta(days=4)).isoformat()
def get(path):
    try:
        with urlopen(Request(BASE+path,headers={"User-Agent":"HOE read-only release check","Cache-Control":"no-cache","Accept":"application/json, text/html"}),timeout=20) as r:
            code=r.status;body=r.read().decode()
    except HTTPError as e:
        code=e.code;body=e.read().decode()
    try: data=json.loads(body)
    except ValueError: data={}
    return code,data,body
checks=[
("page","/smart-travel-hub/",lambda c,d,b:c==200 and "hotelSearch" in b and "cabSearch" in b),
("discovery","/api/v1",lambda c,d,b:c==200 and "/api/v1/cabs" in d.get("routes",[])),
("planner","/api/v1/trip-planner?destination=Spiti&travellers=2",lambda c,d,b:c==200 and isinstance(d.get("data"),list) and all(x.get("estimated_base_total_inr")==round(2*x["advertised_price_per_person_inr"],2) for x in d["data"])),
("price","/api/v1/price-calculator?destination=Spiti&travellers=2",lambda c,d,b:c==200 and isinstance(d.get("data"),list)),
("cab","/api/v1/cabs?travellers=2&days=8",lambda c,d,b:c==200 and isinstance(d.get("data"),list) and all(x.get("availability_status")=="on_request" for x in d["data"])),
("hotel","/api/v1/hotels?destination=spiti&guests=2&check_in="+start+"&check_out="+end,lambda c,d,b:c==200 and isinstance(d.get("data"),list)),
("road","/api/v1/road-status",lambda c,d,b:c==200 and d.get("status") in ("official_notice_found","on_request") and "source_url" in d),
("advisory","/api/v1/travel-advisory",lambda c,d,b:c==200 and d.get("status")=="source_links_only"),
("packing","/api/v1/packing-list?season=winter",lambda c,d,b:c==200 and len(d.get("items",[]))==6),
("weather","/api/v1/weather?place=Kaza",lambda c,d,b:(c==503 and d.get("error") in ("weather_not_configured","weather_temporarily_unavailable")) or (c==200 and bool(d.get("forecast_days")))),
("invalid","/api/v1/trip-planner?travellers=0",lambda c,d,b:c==400 and d.get("error")=="invalid_filters"),
("existing_packages","/api/v1/packages?destination=spiti",lambda c,d,b:c==200 and isinstance(d.get("data"),list)),
("existing_mcp","/mcp/health",lambda c,d,b:c==200 and d.get("status")=="pass")
]
def check(item):
    name,path,validate=item
    try:
        code,data,body=get(path)
        passed=validate(code,data,body)
        print(json.dumps({"check":name,"http":code,"pass":passed,"count":data.get("count"),"error":data.get("error"),"status":data.get("status"),"notice_start_date":data.get("notice_start_date"),"tools":data.get("counts",{}).get("tools")}),flush=True)
        return passed
    except Exception as exc:
        print(json.dumps({"check":name,"pass":False,"error":str(exc)[:200]}),flush=True)
        return False
with ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(check,checks))
print(f"PUBLIC HTTP SMOKE: {sum(results)}/{len(results)} passed")
if not all(results):raise SystemExit(1)
