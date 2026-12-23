const settingById={
 "HEEDB 4.1": "Clinical care",
 "BDSP Neurotech 1.0": "Clinical care",
 "nm000181": "Clinical care",
 "TUEG 2.0.2": "Clinical care",
 "TUAB 3.0.1": "Clinical care",
 "TUAR 3.0.1": "Clinical care",
 "TUSL 2.0.1": "Clinical care",
 "BDSP morgoth1 1.0.0": "Clinical care",
 "TUEV 2.0.1": "Clinical care",
 "TUEP v3.1.0": "Clinical care",
 "Zenodo 4940267 / nm001121": "Clinical care",
 "chbmit 1.0.0": "Clinical care",
 "siena-scalp-eeg": "Clinical care",
 "TUSZ 2.0.6": "Clinical care",
 "ds005398": "Clinical care",
 "ds004100": "Clinical care",
 "nm000276": "Clinical care",
 "ds003876": "Clinical care",
 "ds003029": "Clinical care",
 "nm000402": "Clinical care",
 "ds004944": "Clinical care",
 "Pennsieve 662 / nm000454": "Clinical care",
 "ds003844": "Clinical care",
 "CAUEEG": "Clinical care",
 "BDSP 1.1 SPaRCNet": "Clinical care",
 "I-CARE 2.0": "Clinical care",
 "PhysioNet i-care 2.1": "Clinical care",
 "BDSP saheeg 1.0": "Clinical care",
 "ds004381": "Clinical care",
 "ds004642": "Clinical care",
 "ds004789": "Research study",
 "ds004752": "Research study",
 "ds004194": "Research study",
 "ds004584": "Research study",
 "PRED d014": "Research study",
 "ds007020": "Research study",
 "PRED d013": "Research study",
 "ds003506": "Research study",
 "ds003509": "Research study",
 "PRED d002": "Research study",
 "ds003490": "Research study",
 "ds007864": "Research study",
 "OSF PEHJ9": "Research study",
 "PRED d011": "Research study",
 "ds002778": "Research study",
 "ds007865": "Research study",
 "ds003194": "Research study",
 "ds003195": "Research study",
 "nm000446": "Research study",
 "nm000405": "Research study",
 "10.5061/dryad.8gtht76pw": "Research study",
 "ds005048": "Research study",
 "Mendeley Data sgzbgwjfkr": "Research study",
 "ds003800": "Research study",
 "syn51549340": "Research study",
 "nm000158": "Research study",
 "Bath 1632": "Research study",
 "nm000309": "Research study",
 "nm000306": "Research study",
 "ds005114": "Research study",
 "ds003523": "Research study",
 "PRED d012": "Research study",
 "PRED d009": "Research study",
 "nm000149": "Research study",
 "nm000144": "Research study",
 "nm000231": "Research study",
 "nm000169": "Research study",
 "bigp3bci": "Research study",
 "nm000349": "Research study",
 "ds005385": "Research study",
 "ds005486": "Research study",
 "ds004796": "Research study",
 "ds007427": "Research study"
}
const $=id=>document.getElementById(id),esc=x=>String(x||'Unknown').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const norm=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[-/]/g,' ')
const num=x=>x?Number(x).toLocaleString('en-US'):'Unknown'
const archive='Clinical archives (may include epilepsy)',healthy='Healthy controls & references'
const index=rows.map(r=>{
 const f=facets(r),p=f.Population.slice(),s=f.Protocol.slice()
 if(r.section==='Large clinical EEG archives')p.push(archive)
 if(r.area==='Epilepsy')p.push('Epilepsy cohorts')
 const ref=['ds005385','ds004796','ds005486','nm000179','ds007176','ds005420','nm001711','ds007987'].includes(r.id),hc=design(r)==='Explicit healthy controls'
 if(ref||hc||r.id==='capslpdb')p.push(healthy)
 if(['ds004574','ds004579','ds004580','ds007427'].includes(r.id))p.push(healthy)
 if(r.id==='TDBRAIN syn25671079')p.push(healthy,'Parkinsonism','Other conditions')
 const setting=r.setting||settingById[r.id]||'Unclear'
 if(/stroke|vascular|critical care|neonatal/i.test(r.area))p.push('Stroke & critical care')
 else if(r.area==='Traumatic injury')p.push('Brain injury')
 else if(/neuromuscular|spinal|motor disability/i.test(r.area))p.push('ALS & motor disorders')
 else if(![archive,healthy,'Epilepsy cohorts','Parkinsonism','Dementia / MCI'].some(k=>p.includes(k))||/MS|neuroimmunology/i.test(r.area))p.push('Other conditions')
 if(/ieeg|ecog|seeg/i.test(r.mode))s.push('iEEG')
 if(/DBS-LFP/i.test(r.mode))s.push('DBS-LFP')
 if(['ds004796','nm000349','ds006466'].includes(r.id))s.push('Task')
 if(s.includes('Rest')&&s.includes('Eyes open'))s.push('Eyes-open rest')
 if(/scalp/i.test(r.mode))s.push('Scalp EEG')
 if(/ieeg|ecog|dbs/i.test(r.mode))s.push('Intracranial')
 if(/ambulatory/i.test(r.protocol))s.push('Ambulatory')
 const age=hasAge(r.demographics)
 const scales=[...new Set(r.clinical.match(/MoCA|UPDRS|MMSE|NAART|CDR|ADAS-Cog|BDI|Y-BOCS|DASS-42/gi)||[])]
 const terms=norm([r.name,r.id,r.owner,r.groups,r.mode,r.protocol,r.clinical,r.use,r.area,r.doi,r.access,...s].join(' '))
 return {r,p,s,setting,age,scales,terms,ref,hc}
})
for(const name of ['Stroke & critical care','Brain injury','ALS & motor disorders','Other conditions']){
 $('pop').add(new Option(name))
}
function match(o,word){
 const {p,s,terms,age,scales,r}=o
 switch(word){
 case 'healthy':case 'hc':case 'controls':case 'control':return p.includes(healthy)
 case 'dbs':case 'lfp':return s.includes('DBS-LFP')
 case 'ieeg':return s.includes('iEEG')
 case 'eo':return s.includes('Eyes open')
 case 'ec':return s.includes('Eyes closed')
 case 'msa':return /\bMSA\b/.test(r.groups)
 case 'resting':case 'rest':return s.includes('Rest')
 case 'age':case 'aging':return age
 case 'large':case 'largest':return true
 case 'pd':case 'parkinson':case 'parkinsons':return p.includes('Parkinsonism')
 case 'scores':case 'score':case 'assessments':case 'assessment':case 'scales':return scales.length>0
 case 'cognition':case 'cognitive':return /MoCA|MMSE|NAART|cognitive testing/i.test(r.clinical)
 case 'epilepsy':return p.includes(archive)||r.area==='Epilepsy'
 case 'metadata':return !!r.clinical
 case 'differential':return /differential/i.test(r.use)||r.id==='CAUEEG'
 case 'clinical':return p.includes(archive)||terms.includes('clinical')||scales.length>0
 case 'ad':case 'alzheimers':case 'alzheimer':return /\bAD\b|alzheimer/i.test(r.groups+' '+r.name)
 case 'mci':return /\bMCI\b/.test(r.groups+' '+r.name)
 default:return terms.includes(word)
 }
}
const labels={id:'Release',terms:'Access terms',evidence:'Count basis',notes:'Cautions',benchmark:'Version notes',route_check:'Provider link check',verification:'Review scope',checked:'Last evidence review'}
const link=(url,label)=>'<a target=_blank rel=noreferrer href="'+esc(url)+'">'+esc(label)+' <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H2v11h11V10M8 2h6v6M14 2 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></a>'
function detail(r){
 const urls=[...(r.id==='syn51549340'?[['Table 4 · Published group counts','https://pmc.ncbi.nlm.nih.gov/articles/PMC10710425/#Tab4']]:[]),['Dataset DOI',r.doi&&'https://doi.org/'+r.doi],['Additional source',r.source],['Dataset citation dashboard · live counts',r.citation_url],['Manifest',r.manifest],[r.reference.includes('draft')?'Unpublished draft':'Further evidence',r.reference], ]
 const refs=urls.filter(([l,u],i)=>u&&u!==r.paper&&urls.findIndex(z=>z[1]===u)===i).map(([l,u])=>link(u,l)).join('')
 const paper=r.paper?link(r.paper,r.paper_type||'Article · role unverified'):'No primary article verified here.'
 const reuse=r.reuse.split(' | ').filter(u=>u&&u!==r.paper)
 const studies=reuse.length?'<b>Selected studies using the data</b>'+reuse.map((u,i)=>link(u,'Study '+(i+1))).join('')+'<p>'+esc(r.paper_check)+'</p>':''
 return '<details><summary>Details & sources</summary><div class=full>'+Object.entries(labels).filter(([k])=>r[k]).map(([k,l])=>'<p><b>'+l+'</b>'+esc(r[k])+'</p>').join('')+'<b>Source or related article</b><p>'+paper+'</p>'+studies+(refs?'<b>Dataset & supporting references</b>'+refs:'')+'</div></details>'
}
function hasAge(d){
 if(!d||/\b(?:verify age|age (?:is )?(?:not|unknown|missing|unconfirmed|unavailable)|unknown age)\b/i.test(d))return false
 return /\b(?:ages?|aged|years?|months?|weeks?)\b|\d+\s*[–-]\s*\d+/i.test(d)
}
function demographics(r){
 const d=r.demographics.trim()
 if(!d||d==='Clinical metadata subset')return 'Age unknown · Sex unknown'
 if(d.includes('Age not provided'))return 'Age missing from TSV · Sex in TSV'
 if(/verify age|linked through EHR/i.test(d))return d+' · Age and sex unconfirmed'
 if(d==='sex')return 'Age unknown · Sex reported'
 if(/^(age, sex|age and sex|sex, age)$/i.test(d))return 'Age and sex reported'
 if(!hasAge(d))return 'Age unknown · '+d
 if(!/\b(?:sex|gender|male|female|women|men|M|F)\b/i.test(d))return d+' · Sex unknown'
 return d
}
function clinical(r){
 if(r.id==='TDBRAIN syn25671079')return 'BDI, Y-BOCS, DASS-42 and treatment response · Subsets only'
 const c=r.clinical
 if(r.id==='ds004584')return 'MoCA and UPDRS in TSV · UPDRS for PD'
 if(r.id==='ds002778')return 'MMSE, NAART and disease duration in TSV · Verify UPDRS'
 if(r.id==='ds003490')return 'Medication by visit · Verify UPDRS linkage'
 if(r.id==='OSF PEHJ9')return 'UPDRS and disease duration · Published summaries'
 if(r.id==='syn51549340')return 'MoCA, MMSE and CDR · Verify EEG subset'
 if(r.id==='BDSP Neurotech 1.0')return 'ICD-10, medications and comorbidities in a subset · Seizure and spike markers'
 if(r.id==='ds007020')return 'Vital status in TSV · Variable follow-up'
 if(r.id==='CAUEEG')return 'Diagnostic hierarchy and event markers'
 if(c.includes('MDS-UPDRS'))return 'MDS-UPDRS III and dose · Check supplements'
 if(c.includes('Study reports cognitive'))return 'Cognitive testing and treatment arm · Verify linkage'
 if(c.includes('Reports no longer'))return 'Reports unavailable · Provider keyword search'
 if(c.includes('MMSE and diagnostic'))return 'MMSE and diagnosis reported'
 return c||'Unknown'
}
function protocol(r){
 if(r.id==='ds004584')return 'Rest · Eyes open, 2 min'
 if(r.id==='ds003490')return 'Rest · Eyes open and closed, 1 min each · Three-tone oddball'
 if(r.id==='ds005385')return 'Rest · Eyes closed then open, 3 min each before and after cognitive tasks'
 if(r.id==='ds004796')return 'Rest · Eyes open and closed · MSIT and Sternberg tasks'
 return r.protocol.replace(/\bEO\b/g,'eyes open').replace(/\bEC\b/g,'eyes closed').replace('eyes open/eyes closed','eyes open and closed').replace('N refers to patients described in the study.','').replace(/\. Study L.*/,'')
}
function item({r,setting}){
 const field=(name,v)=>'<div><dt>'+name+'</dt><dd>'+esc(v)+'</dd></div>'
 const counts=[r.people?num(r.people)+' '+(r.person_unit||'people'):'People unknown',r.recordings?num(r.recordings)+' '+(r.unit||'records'):'Record count unknown']
 if(r.id==='BDSP Neurotech 1.0')counts.push('Patient totals differ by source')
 let groups=r.groups.replace(/\bHC\b/g,'Healthy controls')
 if(r.id==='CAUEEG')groups='Overlapping exam labels · AD 230, MCI 417, VaD 79, FTD 14, parkinsonism 94 (PD 63), PDD 1, normal 459 (includes SMI)'
 if(!/\d/.test(groups)&&/controls|comparison| or | and controls/i.test(groups)&&!groups.includes('unknown')&&!groups.includes('unresolved'))groups+=' · Group sizes unknown'
 const author=/^[^/]+ et al\.$|^Singh \/ Narayanan$|^M\. F\. Anjum$|^Rabin \/ Geha$|^J\. F\. Cavanagh$/.test(r.owner)
 const origin=author?'Institution unknown · '+r.owner:r.owner
 return '<article data-id="'+esc(r.id)+'"><div class=line><h3>'+esc(r.name)+'</h3>'+link(r.data,'Provider')+'</div><div class=origin><span>Institution / team</span> '+esc(origin)+'</div><dl>'+
 field('Sample',counts.join(' · '))+field('Groups',groups)+
 field('Setting & signal',setting+' · '+r.mode)+field('Protocol',protocol(r))+
 field('Demographics',demographics(r))+field('Clinical data',clinical(r))+
 '</dl>'+(r.overlap?'<div class=overlap>'+esc(r.overlap)+'</div>':'')+'<div class=bottom><span class="'+(r.access.length>26?'long':'')+'">Access · '+esc(r.access)+'</span>'+detail(r)+'</div></article>'
}

const menus=[]
function closeFilters(except){for(const m of menus)if(m!==except)m.open=false}
for(const select of document.querySelectorAll('.filters select')){
 const m=document.createElement('details')
 m.id=select.id
 m.className='filter'
 m.dataset.title=select.options[0].text
 m.dataset.label=select.getAttribute('aria-label')
 m.innerHTML='<summary></summary><div class=panel><div class=choices role=group aria-label="'+m.dataset.label+'">'+[...select.options].slice(1).map(o=>'<label><input type=checkbox value="'+esc(o.value)+'">'+esc(o.text)+'</label>').join('')+'</div><div class=tools><button type=button>Clear</button><span>Match any</span><button type=button>Done</button></div></div>'
 if(m.id==='setting')m.querySelector('.panel').insertAdjacentHTML('afterbegin','<div class="hint">Original purpose, inferred from the protocol. A hospital can host a research study.</div>')
 select.replaceWith(m)
 menus.push(m)
 m.querySelector('summary').onclick=()=>closeFilters(m)
 m.querySelector('button').onclick=()=>{m.querySelectorAll('input').forEach(i=>i.checked=false);draw()}
 m.querySelector('button:last-child').onclick=()=>{m.open=false;m.querySelector('summary').focus()}
 m.onkeydown=e=>{if(e.key==='Escape'){m.open=false;m.querySelector('summary').focus()}}
}
document.addEventListener('click',e=>closeFilters(e.target.closest('.filter')))
document.addEventListener('focusin',e=>closeFilters(e.target.closest('.filter')))
function picks(id){
 const m=$(id),a=[...m.querySelectorAll(':checked')].map(i=>i.value)
 const s=m.querySelector('summary')
 s.textContent=a.length===0?m.dataset.title:a.length===1?a[0]:m.dataset.label+' ('+a.length+')'
 s.title=a.join(' or ')
 s.setAttribute('aria-label',m.dataset.label+' · '+(s.title||'All'))
 m.classList.toggle('picked',!!a.length)
 return a
}

function draw(){
 const q=norm($('q').value.trim()),words=q.replace(/eyes? open/g,'eo').replace(/eyes? closed/g,'ec').split(/\s+/)
 const pop=picks('pop'),state=picks('state'),setting=picks('setting'),a=picks('access'),exact=index.find(o=>norm(o.r.id)===q)
 const found=index.filter(o=>(!setting.length||setting.includes(o.setting))&&(!pop.length||pop.some(x=>o.p.includes(x)))&&(!state.length||state.some(x=>o.s.includes(x)))&&(!a.length||a.includes(o.r.access==='public'?'Public':'Permission needed'))&&(exact?o===exact:words.every(w=>match(o,w))))
 const sort=$('big').checked||words.some(w=>['large','largest'].includes(w))
 if(!sort&&(pop.includes(healthy)||words.some(w=>['healthy','hc','controls'].includes(w))))found.sort((x,y)=>Number(y.ref)-Number(x.ref))
 if(sort)found.sort((x,y)=>Number(y.r.people||-1)-Number(x.r.people||-1))
 $('count').textContent=found.length+(found.length===1?' dataset':' datasets')+(sort?' · by people':'')
 $('note').textContent=(pop.includes(archive)||words.includes('epilepsy'))&&found.some(o=>o.p.includes(archive))?'Mixed archives may include epilepsy. Counts cover all referrals. Verify diagnoses.':''
 let last=''
 $('list').innerHTML=found.map(o=>{const section=o.p.includes(archive)?archive:o.ref&&(pop.includes(healthy)||words.some(w=>['healthy','hc','controls'].includes(w)))?'Reference cohorts':o.r.section
 const head=!sort&&section!==last?'<h2>'+esc(section)+'</h2>':''
 last=section
 return head+item(o)}).join('')||'<p>No matches. Try one fewer keyword or reset the filters.</p>'
}
document.querySelector('form').oninput=draw
$('big').onchange=draw
$('clear').onclick=()=>{document.querySelector('form').reset();$('big').checked=false;draw();$('q').focus()}
draw()