from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,io,os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('BROWSER') or None,args=['--disable-gpu','--disable-background-networking'])
 for w in (1280,390,320):
  t=b.new_page(viewport={'width':w,'height':880},color_scheme='dark' if w!=1280 else 'light')
  t.context.set_offline(True)
  t.set_default_timeout(3000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.goto(Path('index.html').resolve().as_uri())
  print(w,errors,t.inner_text('#coverage'))
  def check():
   assert not errors,errors
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  def ids():return t.locator('#list article').evaluate_all('xs=>xs.map(x=>x.dataset.id)')
  assert len(ids())==140
  check()
  rect=t.locator('#list article').first.bounding_box()
  print('First card top and height',rect['y'],rect['height'])
  assert t.is_hidden('#filterBody') and t.is_hidden('#list .pick')
  if os.getenv('SCREENSHOTS'):t.screenshot(path=f'shots/home{w}.png')
  assert t.is_hidden('#clear')
  t.click('#about')
  assert '8.5' in t.inner_text('#body')
  t.keyboard.press('Escape')
  for i,n in enumerate([1,3,2,14]):
   t.click('#filterBtn')
   if not t.is_visible('.examples'):t.click('#samples summary')
   if i==2 and w<600:t.click('#advance')
   t.locator('.examples button').nth(i).click()
   assert len(ids())==n
  for q,text in [('alzhiemer','Did you mean'),('lewy body','No listed release documents'),('ds007526','not in this catalog')]:
   t.fill('#q',q)
   assert text in t.inner_text('#list'),q
   check()
  # Verify each newly curated aging dataset has a searchable card, details, and exact provider link.
  for key in ('ds003775','CHBMP','EEGCAP','MINDMAP'):
   t.fill('#q',key)
   card=t.locator(f'#list article[data-id="{key}"]')
   assert card.count()==1 and card.is_visible(),key
   assert card.locator('a[aria-label^="Open dataset"]').get_attribute('href')==t.evaluate('(key)=>rows.find(r=>r.id===key).data',key)
   card.locator('summary').click()
   assert card.locator('details').first.evaluate('(d)=>d.open'),key
   check()
  t.fill('#q','alzhiemer')
  t.click('#list .jump')
  assert ids() and t.input_value('#q')=='alzheimer'
  t.fill('#q','')
  t.click('#quick button')
  assert 0<len(ids())<140 and t.get_attribute('#quick button','aria-pressed')=='true'
  t.click('#clear')
  assert t.get_attribute('#quick button','aria-pressed')=='false'
  t.fill('#q','ds004584')
  card=t.inner_text('#list article')
  assert 'Confirmed overlap' in card and 'medication' not in card.lower() and t.locator('#list .essentials .jump').count()==0
  t.click('#list .record summary')
  t.locator('#list .full .jump').first.click()
  assert ids()==['ds004574']
  assert t.evaluate("rows.filter(r=>Object.hasOwn(routes,r.id)).every(r=>r.size_note)")
  for q,inside in [('frontotemporal dementia','ds004504'),('mild cognitive impairment','CAUEEG'),('off medication','FoG-Xuanwu'),('mixed medication','OSF PEHJ9'),('coma','PhysioNet i-care 2.1'),('seizure onset zone surgical outcome','ds004100'),('parkinson controls','PRED d013')]:
   t.fill('#q',q)
   assert inside in ids(),(q,ids())
   check()
  t.fill('#q','ALS')
  als=ids();assert als and 'ds002778' not in als and 'HEEDB 4.1' not in als,als
  t.fill('#q','amyotrophic lateral sclerosis');assert ids()==als
  t.fill('#q','')
  a=t.evaluate("(()=>{const f=x=>rows.find(r=>r.id===x);return [chain(f('PRED d014'),f('ds004584'))?.id,chain(f('ds002778'),f('ds003490'))?.id]})()")
  assert a==['ds004579',None],a
  t.click('#quick [data-pop=Parkinsonism]')
  n=len(ids())
  t.click('#quick [data-menu]')
  assert 0<len(ids())<n
  t.click('#clear')
  t.click('#options summary')
  t.check('#small')
  sizes=t.evaluate("visible.map(o=>bytes(o.r))")
  assert sizes[:5]==sorted(sizes)[:5] and sizes[0]<1000
  t.click('#clear')
  t.keyboard.press('Escape')
  t.fill('#q','EO')
  assert t.evaluate("leads.some(z=>z.o.r.id==='CAUEEG')") and 'CAUEEG' not in ids()
  t.fill('#q','PD healthy EO')
  assert t.evaluate("leads.some(z=>z.o.r.id==='TDBRAIN syn25671079')")
  t.fill('#q','ds004580')
  t.locator('#list summary').first.focus()
  t.keyboard.press('Enter')
  assert 'Source differences' in t.inner_text('#list')
  t.keyboard.press('Enter')
  for q in ['PD EO UPDRS','healthy EO age','AD vs MCI public','EEG test-retest age','seizure detection','sleep staging','age prediction','EEG 64 channels','BIDS','raw clinical iEEG','PD healthy EO','rest','xxxxzzz']:
   t.fill('#q',q)
   hits=ids()
   if w==1280:print(q,len(hits),hits[:2])
   if q=='age prediction':assert t.is_visible('#more')
   if q=='AD vs MCI public':assert t.evaluate("visible.every(({r})=>r.diagnosis.includes('MCI')&&r.diagnosis.includes('Alzheimer disease')&&r.access==='public')")
   if q=='EEG test-retest age':assert set(hits)=={'ds007176','ds003775'}
   if q=='rest':assert 'nm001476' not in hits and 'CAUEEG' not in hits
   if q=='PD healthy EO':assert 'TDBRAIN syn25671079' not in hits
   if q in ('xxxxzzz','age prediction','sleep staging'):assert not hits
   elif q not in ['PD healthy EO','raw clinical iEEG']:assert hits,q
   check()
  t.click('#clear')
  t.click('#filterBtn')
  t.click('#extra summary')
  if os.getenv('SCREENSHOTS'):t.screenshot(path=f'shots/filters{w}.png')
  def choose(f,v):
   t.click('#'+f+' summary')
   check()
   for x in v:t.check('#'+f+' input[value="'+x+'"]')
   t.keyboard.press('Escape')
  choose('fields',['MoCA','UPDRS'])
  anyn=len(ids())
  t.select_option('#logic','all')
  print('fields',anyn,len(ids()))
  assert anyn>len(ids())>=4
  choose('modality',['Scalp EEG'])
  choose('state',['EO rest'])
  assert 'ds004584' in ids()
  t.click('#extra summary')
  if w<761:t.click('#apply')
  else:t.click('#filterBtn')
  t.evaluate('scrollTo(0,0)')
  t.locator('#filterBtn').blur()
  if os.getenv('SCREENSHOTS'):t.screenshot(path=f'shots/results{w}.png')
  t.click('#list .record summary')
  t.evaluate("document.querySelector('#list article').scrollIntoView()")
  if os.getenv('SCREENSHOTS'):t.screenshot(path=f'shots/details{w}.png')
  assert t.is_visible('#list .pick')
  assert 'Clinical fields' in t.inner_text('#list .full')
  assert t.locator('#list .full a').count()>0
  t.click('#list .record summary')
  t.click('#options summary')
  with t.expect_download() as export:t.click('#export')
  assert len(list(csv.DictReader(io.StringIO(export.value.path().read_text(encoding='utf-8-sig')))))==len(ids())
  t.click('#options summary')
  t.click('#share')
  url=t.input_value('#url')
  t.keyboard.press('Escape')
  old=ids()
  t.goto(url)
  assert t.input_value('#logic')=='all' and ids()==old
  t.click('#clear')
  t.click('#selectMode')
  assert t.is_visible('#list .pick')
  for x in ['ds004584','ds003490','ds004574','ds004504']:
   t.fill('#q',x)
   t.check('#list .pick')
   check()
   if x=='ds003490':
    t.click('#compare')
    note=t.inner_text('.notice')
    assert 'No shared participants are documented' in note and 'does not show that the cohorts are independent' in note
    assert 'pool' not in t.inner_text('#body').lower()
    t.keyboard.press('Escape')
  t.click('#compare')
  assert '134 metadata keys' in t.inner_text('.notice') and 'also in the rest release ds004584' in t.inner_text('.notice')
  assert t.is_hidden('#dock')
  assert t.eval_on_selector('thead th','e=>getComputedStyle(e).position')=='sticky'
  assert t.eval_on_selector('tbody th','e=>getComputedStyle(e).position')=='sticky'
  if os.getenv('SCREENSHOTS'):t.screenshot(path=f'shots/compare{w}.png')
  assert 'ds003490' not in t.inner_text('.notice') and 'ds004584' in t.inner_text('.notice')
  assert t.eval_on_selector('.notice','el=>el.scrollHeight<=el.clientHeight+1')
  if w<600:
   assert t.is_hidden('#dock')
   for step in (2,3,4):
    t.click('#next')
    t.wait_for_function(f"document.querySelector('#position').textContent=='{step} of 4'")
   assert t.is_disabled('#next')
   t.click('#prev')
   t.wait_for_function("document.querySelector('#position').textContent=='3 of 4'")
  with t.expect_download() as event:t.click('#chosen')
  download=event.value
  records=list(csv.DictReader(io.StringIO(download.path().read_text(encoding='utf-8-sig'))))
  assert len(records)==4 and records[0]['data'].startswith('https')
  if w<600:
   t.eval_on_selector('.scroll', '''el=>{
    const make=x=>new Touch({identifier:2,target:el,clientX:x,clientY:440})
    el.dispatchEvent(new TouchEvent('touchstart',{touches:[make(50)]}))
    el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[make(235)]}))
   }''')
   assert t.inner_text('#position')=='2 of 4'
  t.locator('[data-index]:visible').first.click()
  assert t.locator('[data-index]').count()==3
  t.click('#empty')
  assert 'Select up to 4 releases' in t.inner_text('#dock') and t.is_hidden('#batch')
  t.click('#selectMode')
  assert t.is_hidden('#dock')
  t.click('#selectMode')
  check()
  t.fill('#q','ds004584')
  t.check('#list .pick')
  t.fill('#q','age prediction')
  t.click('#compare')
  assert 'age prediction suitability' in t.inner_text('#body')
  def exported_warning():
   with t.expect_download() as event:t.click('#chosen')
   return next(csv.DictReader(io.StringIO(event.value.path().read_text(encoding='utf-8-sig'))))['selection_uncertainty']
  assert exported_warning()=='age prediction suitability'
  t.click('#empty')
  t.fill('#q','PD raw')
  t.click('#toggle')
  t.check('#candidates article[data-id="ds004584"] .pick')
  t.fill('#q','age prediction')
  t.click('#compare')
  merged=exported_warning().split(' | ')
  assert set(merged)=={'Raw documented','age prediction suitability'},merged
  assert t.inner_text('thead .uncertain')=='Unconfirmed · '+', '.join(merged)
  t.click('#empty')
  check()
  t.click('#selectMode')
  assert t.is_hidden('#list .pick')
  t.click('#clear')
  t.click('#options summary')
  t.check('#big')
  t.keyboard.press('Escape')
  assert t.is_visible('#sortnote')
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
  print('PASS',w)
  t.close()
 b.close()
