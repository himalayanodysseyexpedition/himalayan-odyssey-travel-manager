"""Bounded, read-only live authorization diagnostics. No real tokens or writes."""
import json
import urllib.request
import urllib.error
import sys

URL = "https://ynkoiuyjevclypumnyes.supabase.co/functions/v1/ai-admin-summary"
ORIGIN = "https://himalayanexpedition.co.in"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def request(method, origin, token=None):
    headers = {"Origin":origin,"Content-Type":"application/json","User-Agent":"HOE-Release-QA/1.0"}
    if token:
        headers["Authorization"] = "Bearer " + token
    if method == "OPTIONS":
        headers["Access-Control-Request-Method"]="POST"
        headers["Access-Control-Request-Headers"]="authorization,apikey,content-type"
    req = urllib.request.Request(URL, data=b"{}" if method=="POST" else None, headers=headers,method=method)
    opener=urllib.request.build_opener(NoRedirect())
    try:
        response=opener.open(req,timeout=12)
    except urllib.error.HTTPError as exc:
        response=exc
    with response:
        return response.status,response.headers,response.read(65536)

def verify():
    probes=[
        ("Missing authorization","POST",ORIGIN,None,{401,403}),
        ("Invalid bearer authorization","POST",ORIGIN,"invalid-test-token",{401,403}),
        ("Unexpected origin","POST","https://untrusted.invalid",None,{401,403}),
        ("Allowed CORS preflight","OPTIONS",ORIGIN,None,{200,204}),
    ]
    passed=True
    for label,method,origin,token,allowed in probes:
        try:
            status,headers,data=request(method,origin,token)
            try:
                body=json.loads(data)
            except (ValueError,UnicodeError):
                body={}
            no_summary=not isinstance(body,dict) or not ("counts" in body or "scope" in body)
            ok=status in allowed and no_summary
            if method=="OPTIONS":
                ok=ok and headers.get("Access-Control-Allow-Origin")==ORIGIN
            if origin!=ORIGIN:
                ok=ok and headers.get("Access-Control-Allow-Origin") not in (origin,"*")
            print(("PASS" if ok else "FAIL")+": "+label+" — HTTP "+str(status))
            passed=passed and ok
        except (OSError,ValueError):
            print("BLOCKED: "+label+" — network unavailable")
            passed=False
    print("Scope: live negative authorization and CORS only; no signed expired token or second owner session.")
    return passed

if __name__=="__main__":
    sys.exit(0 if verify() else 1)
