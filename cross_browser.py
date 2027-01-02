"""Firefox and WebKit checks with Selenium. Usage: python cross_browser.py firefox|webkit
WebKit means WebKitGTK (Linux), which shares Safari's engine but is not Safari.
The phone width is tested in a 390 px frame, because desktop browsers limit window width.
"""
import functools,http.server,os,sys,threading
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
name=sys.argv[1]
root=Path(__file__).resolve().parent
HOOK='<script>window.__errors=[];addEventListener("error",e=>__errors.push(String(e.message)));addEventListener("unhandledrejection",e=>__errors.push(String(e.reason)));for(const k of ["error","warn"]){const f=console[k];console[k]=(...a)=>{__errors.push(k+": "+a.join(" "));f(...a)}};window.__saved=[];const U=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(x=>__saved.push(x));return U(b)}</script>'
page=(root/'index.html').read_text().replace('<title>',HOOK+'<title>',1)
class H(http.server.BaseHTTPRequestHandler):
 def do_GET(self):
  body=page if self.path.startswith('/index') else '<!doctype html><style>body{margin:0}</style><iframe id=f src="/index.html" style="width:390px;height:844px;border:0"></iframe>' if self.path=='/phone' else ''
  self.send_response(200);self.send_header('Content-Type','text/html;charset=utf-8');self.end_headers();self.wfile.write(body.encode())
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
if name=='firefox':
 o=webdriver.FirefoxOptions();o.add_argument('-headless');o.binary_location=os.environ['FIREFOX']
 d=webdriver.Firefox(options=o,service=webdriver.FirefoxService(os.environ['GECKODRIVER']))
else:
 o=webdriver.WebKitGTKOptions();o.binary_location=os.environ['WEBKIT'];o.add_argument('--automation')
 d=webdriver.WebKitGTK(options=o,service=webdriver.WebKitGTKService('/usr/bin/WebKitWebDriver'))
print(name,d.capabilities.get('browserVersion'))
js=d.execute_script
def el(s):return d.find_element(By.CSS_SELECTOR,s)
def wait(f):return WebDriverWait(d,8).until(lambda _:f())
def text(s):return js('return document.querySelector(arguments[0]).innerText',s)
def click(s):
 e=el(s) if isinstance(s,str) else s
 js('arguments[0].scrollIntoView({block:"center"})',e);e.click()
def query(q):
 # Typed through the keyboard. WebKitGTK refuses WebDriver clear() on an unfocused search field.
 e=el('#q');js('arguments[0].scrollIntoView({block:"center"});arguments[0].value=""',e);e.click();e.send_keys(q)
 js('document.querySelector("#q").dispatchEvent(new Event("input",{bubbles:true}))')
def ids():return js('return [...document.querySelectorAll("#list article")].map(x=>x.dataset.id)')
def active():return js('const a=document.activeElement;return a.id||a.getAttribute("aria-label")||a.textContent.trim()')
def fits():assert js('return document.documentElement.scrollWidth<=innerWidth+1'),'horizontal overflow'
def clean():
 e=js('return window.__errors');assert not e,e
def suite(label):
 wait(lambda:len(ids())==140);fits()
 for q,n in [('parkinsons eyes closed','ds003490'),('frontotemporal dementia','ds004504'),('off medication','nm001511'),('coma','I-CARE 2.0'),('ds002778','ds002778')]:
  query(q);assert n in ids(),(q,ids());fits()
 query('alzhiemer');assert 'Did you mean' in text('#list');click('#list .jump');assert ids()
 query('lewy body');assert 'No listed release documents' in text('#list')
 click('#clear');assert len(ids())==140
 click('#quick [data-pop=Parkinsonism]');n=len(ids());click('#quick [data-menu]');assert 0<len(ids())<n
 click('#filterBtn');click('#modality summary');js('document.querySelector("#modality input[value=\\"Scalp EEG\\"]").click()');assert ids();fits()
 click('#clear');click('#filterBtn')
 card=text('#list article');assert 'Download script' in text('#list')
 click('#selectMode');assert 'Select up to 4' in text('#dock')
 for x in ('ds004584','ds004574','ds002778'):
  query(x);click(el('#list .pick'))
 assert '3 selected' in text('#dock')
 click('#compare');body=text('#body')
 assert '134 metadata keys' in body and 'not been assessed for ds002778' in body and 'pool' not in body.lower()
 fits();click('#shareSet');link=js('return document.querySelector("#url").value');assert 'open=1' in link
 click('#close')
 click('#batch');assert '3 of 3 included' in text('#planCount')
 assert 'metadata only' in text('#packageNote').lower() and 'default command' in text('#body')
 click('#savePlan');wait(lambda:js('return __saved.length'));s=js('return __saved.at(-1)')
 assert s.startswith('#!/usr/bin/env python3') and s.count('"mode": "metadata"')==3
 click('input[value=recordings]');assert 'about' in text('#packageNote') and 'Clinical labels may be' in text('#labelNote');fits()
 click('#close')
 clean();print('PASS',name,label,'workflows');return link
def keyboard(label):
 # Keyboard only: open, move, close, and check that focus returns.
 js('document.querySelector("#clear").click()');query('ds002778')
 e=el('#list .singlePlan');js('arguments[0].focus()',e);e.send_keys(Keys.ENTER)
 wait(lambda:js('return document.querySelector("#dialog").open'));assert active()=='close',active()
 el('#close').send_keys(Keys.ESCAPE);wait(lambda:not js('return document.querySelector("#dialog").open'))
 assert active().startswith('Download script'),active()
 e=el('#list .record summary');js('arguments[0].focus()',e);e.send_keys(Keys.ENTER);assert js('return document.querySelector("#list .record").open')
 e=el('#filterBtn');js('arguments[0].focus()',e);e.send_keys(Keys.SPACE);assert js('return !document.querySelector("#filterBody").hidden')
 e=el('#pop summary');js('arguments[0].focus()',e);e.send_keys(Keys.ENTER);assert js('return document.querySelector("#pop").open')
 el('#pop summary').send_keys(Keys.ESCAPE);assert not js('return document.querySelector("#pop").open') and js('return document.activeElement.closest("#pop")!==null')
 el('#q').click();seen=[]
 for _ in range(14):
  d.switch_to.active_element.send_keys(Keys.TAB);seen.append(active())
 assert len(set(seen))>8,seen
 clean();print('PASS',name,label,'keyboard · tab order',seen[:9])
try:
 d.set_window_size(1280,950);d.get(base+'/index.html');link=suite('desktop');keyboard('desktop')
 d.get('about:blank');d.get(link);wait(lambda:js('return document.querySelector("#dialog").open'));assert text('#heading')=='Compare releases';clean();print('PASS',name,'shared comparison link')
 d.get(base+'/phone');d.switch_to.frame(el('#f'));assert js('return innerWidth')==390;suite('phone width')
 if os.getenv('SHOT'):d.switch_to.default_content();d.save_screenshot(os.environ['SHOT'])
finally:d.quit()
