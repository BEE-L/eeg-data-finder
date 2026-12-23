import csv,json,pathlib
P=pathlib.Path
rows=list(csv.DictReader(open('datasets.csv',encoding='utf-8-sig')))
assert len(set(r['id'] for r in rows))==len(rows)
html=P('page.html.in').read_text()
for k,f in [('css','style.css'),('app','app.js'),('facets','facets.js')]:
    html=html.replace('@@'+k+'@@',P(f).read_text())
html=html.replace('@@rows@@',json.dumps(rows,ensure_ascii=False).replace('<',r'\u003c'))
assert all(x not in html for x in ['ds008768','ds008875','ds007526'])
P('index.html').write_text(html)
