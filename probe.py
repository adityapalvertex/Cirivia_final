import sys,json
from playwright.sync_api import sync_playwright
import os,pathlib
url=pathlib.Path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','prototype','index.html')).resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    out={}
    for name,vp in [('desktop',{'width':1280,'height':800}),('mobile',{'width':390,'height':780})]:
        pg=b.new_page(viewport=vp); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        pg.goto(url); pg.wait_for_timeout(500)
        for v in ['today','messages','friends','circles','availability','meetups','feed','profile']:
            pg.evaluate(f"location.hash='{v}'"); pg.wait_for_timeout(150)
            ov=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
            out[f'{name}:{v}:hscroll']=ov
        out[name+':errors']=errs
    # behaviours
    pg=b.new_page(viewport={'width':1280,'height':800}); pg.goto(url); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='meetups'"); pg.wait_for_timeout(150)
    pg.click('[data-act="vote"][data-arg="m1:o1"]'); out['focus_after_vote']=pg.evaluate("document.activeElement.tagName+':'+(document.activeElement.dataset.act||'')")
    pg.evaluate("history.back()"); pg.wait_for_timeout(200); out['hash_after_back']=pg.evaluate("location.hash")
    print(json.dumps(out,indent=1))
    b.close()
