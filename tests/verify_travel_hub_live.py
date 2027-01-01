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
("page","/smart-travel-hub/",lambda c,d,b:c==200 and "hotelSearch" in b and "cabSearch" in b and "samplePlan" in b and "routeSearch" in b and "altitude-guide" in b),
("discovery","/api/v1",lambda c,d,b:c==200 and all("/api/v1/"+x in d.get("routes",[]) for x in ("cabs","itinerary-planner","route-distance","destination-guide"))),
("sample_itinerary","/api/v1/itinerary-planner?destination=Spiti&days=8&travellers=2&budget=18000&pickup=Delhi",lambda c,d,b:c==200 and len(d.get("days",[]))==8 and d.get("budget_total_inr")==36000 and d.get("status")=="sample_only"),
("short_itinerary","/api/v1/itinerary-planner?destination=Spiti&days=3",lambda c,d,b:c==200 and d.get("status")=="custom_quote_required" and d.get("days")==[]),
("invalid_itinerary","/api/v1/itinerary-planner?travellers=0",lambda c,d,b:c==400 and d.get("error")=="invalid_plan"),
("route_distance","/api/v1/route-distance?from=Shimla&to=Kaza",lambda c,d,b:c==200 and d.get("km")==412 and d.get("status")=="published_estimate"),
("unknown_route","/api/v1/route-distance?from=Delhi&to=Kaza",lambda c,d,b:c==200 and d.get("km") is None and d.get("status")=="on_request"),
("destination_guide","/api/v1/destination-guide",lambda c,d,b:c==200 and len(d.get("data",[]))==4 and all(x.get("source","").startswith("https://") for x in d["data"])),
("planner","/api/v1/trip-planner?destination=Spiti&travellers=2",lambda c,d,b:c==200 and isinstance(d.get("data"),list) and all(x.get("estimated_base_total_inr")==round(2*x["advertised_price_per_person_inr"],2) for x in d["data"])),
("price","/api/v1/price-calculator?destination=Spiti&travellers=2",lambda c,d,b:c==200 and isinstance(d.get("data"),list)),
("cab","/api/v1/cabs?travellers=2&days=8",lambda c,d,b:c==200 and isinstance(d.get("data"),list) and all(x.get("availability_status")=="on_request" for x in d["data"])),
("hotel","/api/v1/hotels?destination=spiti&guests=2&check_in="+start+"&check_out="+end,lambda c,d,b:c==200 and isinstance(d.get("data"),list)),
("road","/api/v1/road-status",lambda c,d,b:c==200 and d.get("status") in ("official_notice_found","on_request") and "source_url" in d),
("advisory","/api/v1/travel-advisory",lambda c,d,b:c==200 and d.get("status")=="source_links_only"),
("packing","/api/v1/packing-list?season=winter",lambda c,d,b:c==200 and len(d.get("items",[]))==6),
("weather_invalid","/api/v1/weather?place=invalid",lambda c,d,b:c==400 and d.get("error")=="invalid_place"),
("weather_Kaza","/api/v1/weather?place=Kaza",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Kaza" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Tabo","/api/v1/weather?place=Tabo",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Tabo" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Kalpa","/api/v1/weather?place=Kalpa",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Kalpa" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Chitkul","/api/v1/weather?place=Chitkul",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Chitkul" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Narkanda","/api/v1/weather?place=Narkanda",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Narkanda" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Shimla","/api/v1/weather?place=Shimla",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Shimla" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Manali","/api/v1/weather?place=Manali",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Manali" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
("weather_Sangla","/api/v1/weather?place=Sangla",lambda c,d,b:c==200 and d.get("provider")=="MET Norway" and d.get("place")=="Sangla" and len(d.get("forecast_days",[]))==3 and bool(d.get("cache_expires_at")) and bool(d.get("license_url")) and all(x.get("snow_chance_percent") is None for x in d["forecast_days"])),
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
# Read-only MCP tool call; no guest records or messages.
try:
    req=Request(BASE+"/mcp",data=json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_weather_forecast","arguments":{"place":"Kaza"}}}).encode(),headers={"Content-Type":"application/json","Accept":"application/json, text/event-stream","User-Agent":"HOE read-only release check"},method="POST")
    with urlopen(req,timeout=20) as res: rpc=json.loads(res.read())
    result=rpc.get("result",{})
    serialized=json.dumps(result)
    plugin_pass=not result.get("isError") and "MET Norway" in serialized and "forecast_days" in serialized
    print(json.dumps({"check":"mcp_weather","pass":plugin_pass}),flush=True)
except Exception as e:
    plugin_pass=False
    print(json.dumps({"check":"mcp_weather","pass":False,"error":str(e)[:200]}),flush=True)
if not all(results) or not plugin_pass:raise SystemExit(1)
