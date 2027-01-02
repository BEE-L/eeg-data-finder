from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("BROWSER") or None,args=['--disable-gpu'])
 for w in [1280,390,320]:
  for theme in ['light','dark']:
   t=b.new_page(color_scheme=theme,viewport={'width':w,'height':840})
   t.context.set_offline(True)
   t.set_default_timeout(3500)
   errors=[]
   t.on('pageerror',lambda e:errors.append(str(e)))
   t.goto(Path('index.html').resolve().as_uri())
   assert t.locator('.free').count()==119 and t.locator('.restricted').count()==21
   assert set(t.locator('.restricted').all_text_contents())=={'Permission required'}
   assert t.locator('#compare').is_hidden()
   assert t.evaluate("""rows.every(r=>{
    const a=document.querySelector('article[data-id="'+CSS.escape(r.id)+'"]')
    const text=a.querySelector('.full').textContent
    const links=[...a.querySelectorAll('li a')]
    const urls=[r.paper,...r.reuse.split(' | ').filter(x=>x!==r.paper)].filter(Boolean)
    return a.querySelector('a').getAttribute('href')===r.data && !/Targeted review|Provider link check|EEG signal files documented|Count basis|Review scope|HTML returned|methods or results checked|citation dashboard|Manifest/i.test(text)
      && links.length===urls.length&&urls.every((url,i)=>links[i].getAttribute('href')===(papers[url].doi?'https://doi.org/'+papers[url].doi:url)&&!links[i].textContent.includes(papers[url].title))
   })""")
   assert t.evaluate("""(()=>{papers.fake={title:'<img onerror=bad>&',year:'2025',authors:'<unsafe>',journal:'A & B'};const s=citation('fake');delete papers.fake;return !s.includes('<img')&&s.includes('&lt;img')&&s.includes('&amp;')})()""")
   t.fill('#q','ds004584')
   t.locator('article summary').click()
   t.screenshot(path=f'details-{theme}-{w}.png',full_page=True)
   for i,key in enumerate(['ds004584','CAUEEG','ds004100','ds005385'],1):
    t.fill('#q',key)
    t.locator('.pick').first.check()
    t.click('#compare')
    assert t.locator('thead th').count()==i+1
    assert t.evaluate("""()=>{const cs=getComputedStyle(dialog);return cs.colorScheme==='light'&&cs.backgroundColor==='rgb(255, 255, 255)'&&cs.color==='rgb(21, 50, 69)'&&document.documentElement.scrollWidth<=innerWidth&&dialog.scrollWidth<=dialog.clientWidth+1}""")
    t.locator('.scroll').evaluate('e=>{e.scrollTop=150;e.scrollLeft=130}')
    assert t.evaluate("""()=>{const r=s=>document.querySelector(s).getBoundingClientRect(),x=r('.scroll');return Math.abs(r('thead th:last-child').top-x.top)<3&&Math.abs(r('tbody th').left-x.left)<3&&Math.abs(r('thead th').left-x.left)<3}""")
    t.locator('.scroll').evaluate('e=>{e.scrollTop=0;e.scrollLeft=0}')
    if i==4:
     t.screenshot(path=f'comparison-{theme}-{w}.png')
     t.locator('button[data-index]').first.click()
     assert t.locator('thead th').count()==4
     t.click('#empty')
     assert t.locator('#compare').is_hidden()
    else:t.keyboard.press('Escape')
   assert not errors,errors
   print(w,theme,'PASS · 1–4 columns, sticky axes, links, escape, clear, remove')
   t.close()
 b.close()
