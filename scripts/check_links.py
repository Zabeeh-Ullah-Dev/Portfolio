"""Check public destinations with a GET, following redirects. Report blocks separately."""
import json,subprocess,concurrent.futures,sys
from pathlib import Path
data=json.loads((Path(__file__).resolve().parents[1]/'backend/seed.json').read_text())
urls=[data['cv'],data['search'],*data['social'].values()]
for entry in data['projects']+data['credentials']+data['featured']:
    urls.extend(entry[k] for k in ('link','repo') if entry.get(k))
def check(url):
    result=subprocess.run(['curl','-sL','--max-time','40','--retry','1','-o','/dev/null','-w','%{http_code}',*sys.argv[1:],url],capture_output=True,text=True)
    print(result.stdout,url,flush=True)
    return result.stdout=='200'
with concurrent.futures.ThreadPoolExecutor(7) as pool:
    ok=list(pool.map(check,urls))
sys.exit(0 if all(ok) else 1)
