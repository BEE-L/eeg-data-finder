import csv, json, pathlib, datetime
from urllib.parse import urlsplit
P=pathlib.Path
def read(name):
    with open(name,encoding='utf-8-sig') as f:
        data=list(csv.DictReader(f))
    assert len({r['id'] for r in data})==len(data)
    return {r['id']:r for r in data}
registry=read('datasets.csv')
rows=[r for r in registry.values() if r['status']=='listed']
tags=read('annotations.csv')
assert set(tags)=={r['id'] for r in rows}
papers=json.loads(P('papers.json').read_text())
dois=[r['doi'].lower() for r in rows if r['doi']]
assert len(dois)==len(set(dois))
for url,paper in papers.items():
    assert url.startswith('https://') and paper['title'] and paper['year']
    if paper.get('doi'):
        assert paper['doi'].startswith('10.') and '/' in paper['doi'] and not any(c.isspace() for c in paper['doi'])
for r in rows:
    assert all(r[k] for k in ['id','data','access','verification','name','checked'])
    datetime.date.fromisoformat(r['checked'])
    assert not r['recordings'] or r['unit'],r['id']
    assert not r['people'] or r['person_unit'],r['id']
    for key in ['data','source','manifest','reference','citation_url','supplement_url','audit_source','paper','reuse']:
        for u in filter(None,r[key].split(' | ')):
            parsed=urlsplit(u)
            if key in ('paper','reuse'):assert u in papers or 'pending' in r['paper_check'].lower(),u
            assert parsed.scheme in ('http','https') and parsed.hostname and not parsed.username and not any(c.isspace() for c in u),u
    r.update({k:v if k in ('signal_basis','clinical_status','sex_summary','age_range','age_basis','design_basis','channels','sampling_rate','data_format','field_source','field_basis','dictionary_url','overlap_status','related_releases','caution','medication_state','owner_request') else (v.split(' | ') if v else []) for k,v in tags[r['id']].items() if k!='id'})
    for key,basis in [('age_group','age_basis'),('study_design','design_basis')]:
        assert bool(r[key])==bool(r[basis]),r['id']
html=P('page.html.in').read_text()
for k,f in [('css','style.css'),('app','app.js'),('facets','facets.js')]:
    html=html.replace('@@'+k+'@@',P(f).read_text())
for k,obj in [('rows',rows),('papers',papers)]:
    html=html.replace('@@'+k+'@@',json.dumps(obj,ensure_ascii=False).replace('<',r'\u003c'))
routes=json.loads(P('routes.json').read_text())
for key,r in routes.items():
    import re
    assert re.fullmatch(r'(ds|nm)[0-9]{6}',key) and re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',r['version'])
    source=registry[key]
    assert key in tags and source['access']=='public' and key in source['data']
    assert not source['release_version'] or source['release_version']==r['version']
    assert all(c.isalnum() or c in '.,:_{}[] "/-' for c in json.dumps(r))
html=html.replace('@@download@@',P('download.js').read_text())
for name,obj in [('template',P('eeg_plan.py').read_text()),('routes',routes)]:
    html=html.replace('@@'+name+'@@',json.dumps(obj,ensure_ascii=True).replace('<',r'\u003c'))
assert all(x not in html for x in ['ds008768','ds008875','ds007526','@@'])
P('index.html').write_text(html)
print(len(rows),'listed releases,',len(papers),'paper titles')

