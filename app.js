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
 if(r.diagnosis.includes("Epilepsy"))p.push('Epilepsy cohorts')
 const ref=r.comparator.includes('Healthy reference'),hc=r.comparator.includes('Healthy controls')
 if(ref||hc||r.comparator.some(c=>c.startsWith('Aging reference')))p.push(healthy)
 if(r.id==='TDBRAIN syn25671079')p.push('Parkinsonism','Other conditions')
 const setting=r.setting||settingById[r.id]||'Unclear'
 if(/stroke|vascular|critical care|neonatal/i.test(r.area))p.push('Stroke & critical care')
 else if(r.area==='Traumatic injury')p.push('Brain injury')
 else if(/neuromuscular|spinal|motor disability/i.test(r.area))p.push('ALS & motor disorders')
 else if(![archive,healthy,'Epilepsy cohorts','Parkinsonism','Dementia / MCI'].some(k=>p.includes(k))||/MS|neuroimmunology/i.test(r.area))p.push('Other conditions')
 if(/ieeg|ecog|seeg/i.test(r.mode))s.push('iEEG')
 if(/DBS-LFP/i.test(r.mode))s.push('DBS-LFP')
 if(/scalp/i.test(r.mode))s.push('Scalp EEG')
 if(/ieeg|ecog|dbs/i.test(r.mode))s.push('Intracranial')
 if(/ambulatory/i.test(r.protocol))s.push('Ambulatory')
 const age=hasAge(r.demographics)&&!['Pennsieve 662 / nm000454','Zenodo 4940267 / nm001121'].includes(r.id)
 const scales=r.fields.filter(x=>['UPDRS','MoCA','MMSE','NAART','CRS-R','WHIM','ALSFRS-R'].includes(x))
 const terms=norm([r.name,r.id,r.owner,r.groups,r.mode,r.protocol,r.clinical,r.area,r.use,r.tags,r.channels,r.sampling_rate,r.data_format,r.standard,r.study_design.join(' '),r.doi,r.access,...r.fields,...r.field_dictionary,...r.diagnosis,...s].join(' '))
 return {r,p,s,setting,age,scales,terms,ref,hc}
})
for(const name of ['Stroke & critical care','Brain injury','ALS & motor disorders','Other conditions']){
 $('pop').add(new Option(name))
}
const signal='EEG signal files documented'
const formWords={raw:'Raw documented',continuous:'Continuous recordings',signals:signal,signal,processed:'Processed signals',preprocessed:'Processed signals',epochs:'Clips / epochs',clips:'Clips / epochs',features:'Derived features'}
const fieldWords=Object.fromEntries([...new Set(rows.flatMap(r=>[...r.fields,...r.field_mentions]))].map(x=>[x.toLowerCase(),x]))
function possible(r,key,value){
 if(key==='fields')return r.field_mentions.includes(value)
 if(key!=='form'||value==='Unconfirmed')return false
 if(value===signal)return /eeg|ecog/i.test(r.mode)
 if(value==='Raw documented'&&r.form.includes('Processed signals'))return false
 if(value==='Continuous recordings'&&r.form.includes('Clips / epochs'))return false
 return r.form.includes(signal)||!r.form.length
}
// Require every other facet to match. Only explicitly supported uncertainty can relax a criterion.
function classify(o,filters,words,picksForLink){
 const missing=new Set()
 function relax(k,v){
  if(!possible(o.r,k,v))return false
  missing.add(v)
  return true
 }
 for(const [k,v] of filters){
  if(k==='fields'&&$('logic').value==='all'){
   for(const x of v)if(!choices(k,o.r).includes(x)&&!relax(k,x))return null
   continue
  }
  if(v.length&&!v.some(x=>choices(k,o.r).includes(x))&&!v.some(x=>relax(k,x)))return null
 }
 for(const word of words){
  if(word==='ageprediction'){
   if(!o.r.fields.includes('Age'))return null
   missing.add('age prediction suitability')
   continue
  }
  if(match(o,word))continue
  if(['eo','ec','rest'].includes(word)&&o.r.id==='CAUEEG'){missing.add('spontaneous rest');continue}
  if(['eo','ec','rest'].includes(word)&&o.r.id==='nm001476'){missing.add('standalone rest');continue}
  if(['ied','ieds','spike','spikes','epileptiform'].includes(word)&&o.r.field_mentions.includes('IED expert ratings')){missing.add('IED ratings held outside the release');continue}
  if(['ischemic','ischaemic'].includes(word)&&match(o,'stroke')){missing.add('stroke type');continue}
  if(word==='soz'&&(o.r.field_mentions.includes('Seizure onset zone')||/soz|onset zone/.test(o.terms))){missing.add('Seizure onset zone');continue}
  if(['ad','alzheimer','alzheimers'].includes(word)&&o.r.id==='ds007427'){missing.add('at-risk carriers, not diagnosed AD');continue}
  if(Object.hasOwn(formWords,word)&&relax('form',formWords[word]))continue
  if(Object.hasOwn(fieldWords,word)&&relax('fields',fieldWords[word]))continue
  return null
 }
 if(o.r.id==='TDBRAIN syn25671079'&&(filters.some(([k,v])=>v.length)||picksForLink||words.some(x=>['pd','healthy','hc','control','controls','eo','ec','age','ageprediction','rest'].includes(x))))missing.add('EEG linkage')
 return [...missing]
}
let leads=[]
function toggleCandidates(show){
 const btn=$('toggle')
 btn.setAttribute('aria-expanded',String(show))
 btn.textContent=show?'Hide candidates':'Show candidates'
 $('candidates').innerHTML=show?'<p>Outside the exact result count and CSV. Check each provider before use.</p>'+leads.map(({o,missing})=>'<div class=uncertain>Unconfirmed · '+esc(missing.join(', ').replace('Raw documented','raw status'))+'</div>'+item(o)).join(''):''
 sync()
}
$('toggle').onclick=()=>toggleCandidates($('toggle').getAttribute('aria-expanded')!=='true')


function match(o,word){
 const {p,s,terms,age,scales,r}=o
 if(/^\d+ch$/.test(word))return new RegExp('^'+word.slice(0,-2)+'(?![0-9])').test(r.channels)
 if(/^\d+hz$/.test(word))return new RegExp('(?:^|[^0-9.])'+word.slice(0,-2)+' *hz','i').test(r.sampling_rate.replaceAll(',',''))
 if(word==='bids')return r.standard==='BIDS'
 if(word==='staging')return r.annotations.includes('Sleep stages')
 
 if(word==='retest')return r.study_design.includes('Test–retest')
 if(word==='public')return r.access==='public'
 if(word==='vs'||word==='')return true
 if(Object.hasOwn(formWords,word))return r.form.includes(formWords[word])
 if(word==='age')return age
 if(word==='sex'||word==='gender')return r.fields.includes('Sex / gender')
 if(Object.hasOwn(fieldWords,word))return r.fields.includes(fieldWords[word])
 switch(word){
 case 'medon':case 'medoff':return r.medication.includes(word.slice(3).toUpperCase())
 case 'medmixed':return r.medication.includes('Mixed')
 case 'soz':return r.fields.includes('Seizure onset zone')||r.annotations.includes('Seizure onset zone')
 case 'surgoutcome':case 'engel':return r.fields.some(x=>/^(Surgical outcome|Engel outcome|ILAE outcome|Outcome)$/.test(x))&&/epilep|surg/i.test(terms)
 case 'cardiacarrest':return /cardiac arrest/.test(terms)
 case 'coma':return /\bcoma\b|cardiac arrest|\buws\b|\bmcs\b/.test(norm(r.name+' '+r.groups))
 case 'doc':case 'uws':case 'vegetative':return /\bdoc\b|\buws\b|\bmcs\b|consciousness/.test(norm(r.name+' '+r.groups))
 case 'ischemic':case 'ischaemic':return /ischa?emic/.test(terms)
 case 'stroke':return r.diagnosis.includes('Stroke')||/stroke/.test(norm(r.name+' '+r.groups))
 case 'casecontrol':return r.group_type.includes('Patients + controls')
 case 'small':case 'smallest':return true
 case 'free':return r.access==='public'
 case 'epileptiform':return r.annotations.includes('Spikes / IEDs')
 case 'vad':return r.diagnosis.includes('Vascular dementia (VaD)')
 case 'pdd':return r.diagnosis.includes('Parkinson disease dementia (PDD)')
 case 'healthy':case 'hc':return o.ref||o.hc
 case 'controls':case 'control':return o.ref||o.hc||r.group_type.length>0
 case 'dbs':case 'lfp':return s.includes('DBS-LFP')
 case 'ieeg':return s.includes('iEEG')
 case 'eo':return s.includes('EO rest')
 case 'ec':return s.includes('EC rest')
 case 'task':return s.includes('Task')
 case 'photic':return r.id==='CAUEEG'||r.id==='ds006036'
 
 case 'processed':case 'preprocessed':return r.form.includes('Processed signals')
 case 'continuous':return r.form.includes('Continuous recordings')
 case 'epochs':case 'clips':return r.form.includes('Clips / epochs')
 case 'features':return r.form.includes('Derived features')
 case 'artifact':case 'artifacts':return r.annotations.includes('Artifact labels')
 case 'seizure':case 'seizures':return r.annotations.includes('Seizure labels')
 case 'updrs':case 'mmse':case 'moca':case 'naart':return r.fields.includes(word.toUpperCase()==='MOCA'?'MoCA':word.toUpperCase())
 case 'msa':return r.diagnosis.includes('Multiple system atrophy')
 case 'resting':case 'rest':return s.includes('Rest')
 case 'age':case 'aging':return age
 case 'large':case 'largest':return true
 case 'pd':case 'parkinson':case 'parkinsons':return r.diagnosis.includes('Parkinson disease')
 case 'scores':case 'score':case 'assessments':case 'assessment':case 'scales':return scales.length>0
 case 'cognition':case 'cognitive':return scales.some(x=>['MoCA','MMSE','NAART'].includes(x))
 case 'epilepsy':return r.diagnosis.includes('Epilepsy')
 case 'metadata':return r.fields.length>0||r.annotations.length>0
 case 'differential':return /differential/i.test(r.use)||r.id==='CAUEEG'
 case 'research':return o.setting==='Research study'
 case 'clinical':return o.setting==='Clinical care'
 case 'ied':case 'ieds':case 'spikes':case 'spike':return r.annotations.includes('Spikes / IEDs')
 case 'eeg':return /eeg|ecog/i.test(r.mode)
 case 'scalp':return s.includes('Scalp EEG')
 case 'cdr':case 'bdi':case 'crs-r':case 'alsfrs-r':case 'whim':return r.fields.includes(word.toUpperCase())
 case 'ad':case 'alzheimers':case 'alzheimer':return r.diagnosis.includes('Alzheimer disease')
 case 'mci':return r.diagnosis.includes('MCI')
 case 'ftd':return r.diagnosis.includes('FTD')
 default:return terms.includes(word)
 }
}
const link=(url,label)=>'<a target=_blank rel=noreferrer href="'+esc(url)+'">'+esc(label)+' <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H2v11h11V10M8 2h6v6M14 2 7 9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></a>'
function paperName(u){
 const p=papers[u]
 return p?[p.authors,p.title,p.journal,p.year,p.doi].filter(Boolean).join(' · '):'Article'
}
function citation(u){
 const p=papers[u]||{}
 const title=p.title||'Article'
 const tail=[p.journal,p.year].filter(Boolean).join('. ')+(p.volume?';'+p.volume+(p.issue?'('+p.issue+')':''):'')+(p.pages?':'+p.pages:'')
 const target=p.doi?'https://doi.org/'+p.doi:u
 const caption=p.doi?'doi:'+p.doi:'Article'
 return '<li>'+(p.authors?esc(p.authors.replace(/\.$/,''))+'. ':'')+esc(title.replace(/\.$/,''))+'. '+(tail?'<i>'+esc(tail)+'</i>. ':'')+(!p.authors||!p.journal||!p.year?'<small>Partial reference</small> ':'')+link(target,caption).replace('<a ','<a aria-label="'+esc(caption+' · '+title)+'" ')+'</li>'
}
function overlap(r){
 return [r.overlap_status,r.related_releases].filter(Boolean).join(' · ')
}
function articleRole(r){
 const type=r.paper_type.toLowerCase()
 if(/related|probable|pending|unresolved|uncertain|subset mapping/.test(type))return 'Related article'
 if(/descriptor/.test(type))return 'Data descriptor'
 if(/source|original/.test(type))return 'Source article'
 return 'Related article'
}
const sourceDifferences={
 'Cyclops 2.0':'The abstract and training table use different patient totals.',
 'ds006065':'The README and metadata specify different licenses. Check reuse terms.',
 'Bern-Barcelona':'Use the terms for the original source or mirror you download.',
 'ds007020':'The mortality paper analyzes 94 PD participants. Do not infer a control arm from the general study description.',
 'ds004580':'147 metadata rows versus 146 participants in the README.',
 'nm000446':'17 in the study versus 16 indexed IDs.',
 'OSF 2V5MD':'Reported group counts differ across the paper. Excerpts are not unique participants.',
 'OSF JBYSN':'Paper group totals may differ from released recordings.',
 'BDSP saheeg 1.0':'58 with DCI and 49 without account for 107 of 113 patients.',
 '6wx4n25h4v':'43 PSGs in the overview versus 42 in the reproduction instructions.',
 'ds007801':'40 recordings described versus 80 indexed IDs.',
 'ds003523':'The title says acute injury. The protocol describes subacute mild injury.',
 'ds007605':'98 recruited versus 97 indexed IDs.',
 'ds007176':'43 in the paper versus 45 indexed IDs.'
}
function detail(r,setting){
 const line=(k,v)=>v?'<p><b>'+k+'</b>'+esc(v)+'</p>':''
 const reuse=r.reuse.split(' | ').filter(u=>u&&u!==r.paper)
 const refs=(r.paper?'<b>'+articleRole(r)+'</b><ul>'+citation(r.paper)+'</ul>'+(r.paper_check==='verification pending'?'<p class=hint>Catalog details not yet checked against the full paper.</p>':''):'')+
 (reuse.length?'<b>Selected studies using the data</b><ul>'+reuse.map(citation).join('')+'</ul>':'')
 const route=r.source&&['CAUEEG','EPILEPSIAE'].includes(r.id)?link(r.source,'Access application'):''
 const tech=[['Channels',r.channels],['Sampling rate',r.sampling_rate],['Data format',r.data_format],['Standard',r.standard],['Size',r.size_note]]
 const clinicalFields=r.fields.length?r.fields.join(', ')+' · '+r.clinical_status:''
 return '<details class=record><summary>Details</summary><div class=full>'+
 line('Research team',credit(r))+line('Medication state',r.medication_state)+line('Before you use it',r.owner_request)+line('On the provider page',lookFor(r))+line('Cohort',r.groups.length>85||['CAUEEG','HEEDB 4.1','syn51549340','TDBRAIN syn25671079','BDSP Neurotech 1.0'].includes(r.id)?r.groups:'')+line('Demographics',briefDemo(r))+
 line('Recordings',[r.recordings&&num(r.recordings)+' '+r.unit,setting==='Unclear'?'':setting,protocol(r)].filter(Boolean).join(' · '))+
 line('Release',[r.id,r.release_version&&!r.id.includes(r.release_version)?'v'+r.release_version:'',r.checked?'Evidence date '+r.checked:''].filter(Boolean).join(' · '))+
 line('Source differences',sourceDifferences[r.id])+line('Comparator',r.comparator.join(', '))+line('Age group',r.age_group.length?r.age_group.join(', ')+(/^Demographics/i.test(r.age_basis)?'':' · '+r.age_basis):'')+
 line('Study design',r.study_design.length?r.study_design.join(', ')+' · '+r.design_basis:'')+
 line('Clinical fields',clinicalFields||briefFields(r))+line('Clinical context',r.clinical&&r.clinical.length>52&&!/audit|repository|unverified|unconfirmed/i.test(r.clinical)?r.clinical:'')+line('Individual linkage unconfirmed',r.field_mentions.join(', '))+
 line('Annotations',r.annotations.join(', '))+line('Signal form',r.form.filter(v=>v!==signal).join(', '))+
 '<div class=technical>'+tech.filter(([,v],i)=>i<3||v).map(([k,v])=>line(k,v||'Unknown')).join('')+'</div>'+
 line('Overlap with other datasets',overlap(r))+
 line('Before analysis',r.caution)+line('Access',r.access+(r.terms?' · '+r.terms:''))+(r.access!=='public'&&r.route_check!=='Page returned'?'<p>Confirm access with the provider before planning a study.</p>':'')+route+
 (refs?'<h4>References</h4>'+refs:'')+'</div></details>'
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
function clinicalText(r){
 if(r.id==='TDBRAIN syn25671079')return 'BDI, Y-BOCS, DASS-42 and treatment response · Subsets only'
 const c=r.clinical
 if(r.id==='ds003490')return 'Medication by visit and task triggers'
 if(r.id==='ds002778')return 'Handedness and side of deficits in TSV'
 if(['ds004584','ds004574','ds004579','ds004580'].includes(r.id))return 'MoCA and UPDRS in TSV · UPDRS for PD'

 if(r.id==='OSF PEHJ9')return 'UPDRS and disease duration · Published summaries'
 if(r.id==='syn51549340')return 'MoCA, MMSE and CDR · Verify EEG subset'
 if(r.id==='BDSP Neurotech 1.0')return 'ICD-10, medications and comorbidities in a subset · Seizure and spike markers'
 if(r.id==='ds007020')return 'Vital status in TSV · Variable follow-up'
 if(r.id==='CAUEEG')return 'Exam diagnosis and event markers'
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
const selected=new Set(),warnings=new Map()
function credit(r){
 const parts=r.owner.split(' / ')
 const author=parts.findIndex(x=>/et al\./i.test(x))
 if(author>0)parts.unshift(parts.splice(author,1)[0])
 return parts.join(' · ')
}
function briefFields(r){
 const named=r.fields.filter(x=>!['Age','Sex / gender','Diagnosis','Group','Exam diagnosis'].includes(x))
 const values=[...new Set([...named,...r.annotations])]
 if(r.id==='nm001279')return 'MoCA, UE-Fugl-Meyer, stroke type, lesion volume + more'
 if(r.id==='nm001511')return 'UPDRS III (7/11), UMSARS II (4/11), LEDD, duration'
 if(r.id==='nm000405')return 'UPDRS (15/16), duration, implant and contacts'
 if(r.id==='nm000441')return 'UPDRS III OFF, LEDD, duration, handedness'
 if(r.id==='HEEDB 4.1')return 'ICD codes, medications and reports · review diagnoses'
 if(r.id==='TDBRAIN syn25671079')return 'Participant table · BDI, Y-BOCS, DASS-42, education and response'
 if(['ds004584','ds004574','ds004579','ds004580'].includes(r.id))return 'MoCA and UPDRS in TSV · UPDRS for PD'
 if(values.length)return values.slice(0,4).join(', ')+(values.length>4?' +'+(values.length-4):'')+(r.clinical_status==='Linked only in subset'?' · subset':'')
 if(r.id==='CAUEEG')return 'Exam diagnosis and EO / EC / photic markers'
 if(r.field_mentions.length)return r.field_mentions.slice(0,3).join(', ')+' · linkage unconfirmed'
 if(!r.clinical||/Reports no longer|README|repository description/.test(r.clinical))return 'Not reported'
 return clinicalText(r).split('. ')[0]
}
function briefDemo(r){
 const d=r.demographics
 if(r.id==='nm000149')return '20–78 years'
 if(r.id==='nm000405')return '3 F, 13 M'
 if(r.id==='nm000434')return '2 F, 2 M, 8 missing'
 if(r.id==='ds007176')return '21–62 years · 28 F, 17 M (45 metadata IDs)'
 if(r.id==='nm000402')return '4.3–58 years (28/29) · 17 F, 12 M'
 if(r.id==='Zenodo 4940267 / nm001121')return 'Term neonates · 35 F, 42 M, 2 missing'
 if(r.id==='Pennsieve 662 / nm000454')return '18 F, 12 M · full study, not iEEG subset'
 if(!d||/verify age|clinical metadata subset/i.test(d))return 'Not reported'
 if(r.id==='nm001711')return 'Study age bands only · no linked ages'
 if(r.id==='nm001279')return '51–85 years · 12 F, 15 M'
 if(r.id==='nm000376')return '24–49 years · 4 F, 5 M'
 if(r.id==='TDBRAIN syn25671079')return 'Age 5.04–87.89 · gender recorded'
 if(r.id==='ds002778')return '47–82 years · gender recorded'
 if(/Age not provided/.test(d))return 'Sex recorded'
 if(/^(age, sex|age and sex|sex, age)$/i.test(d))return 'Age and sex recorded'
 return d==='sex'?'Sex recorded':d
}
const bytes=r=>{const m=(r.size_note||'').match(/([\d.]+) (MB|GB|TB)/);return m?m[1]*{MB:1,GB:1e3,TB:1e6}[m[2]]:Infinity}
function lookFor(r){
 if(/^TU[A-Z]{2} /.test(r.id))return 'Look for '+r.id.split(' ')[0]+(r.release_version?' v'+r.release_version:'')
 if(r.id.startsWith('PRED '))return 'Look for '+r.id.slice(5)
 return ''
}
// Listed releases named in the overlap note, split by how certain the note is.
function relatives(r){
 const out={confirmed:[],possible:[]}
 for(const sentence of r.related_releases.replace(/v?\b(\d)\.(\d)/g,'$1_$2').split(/\. ?/)){
  const only=sentence.match(/^Also check (d\d+) against/)
  if(only&&r.id!=='PRED '+only[1])continue
  const unsure=r.overlap_status!=='Confirmed overlap'||/possible|may|check|unknown/i.test(sentence)
  for(const x of rows){
   if(x===r)continue
   const key=/^(TU[A-Z]{2}|PRED d\d+) ?/.test(x.id)?x.id.replace(/^(TU[A-Z]{2}) .*/,'$1').replace('PRED ',''):/morgoth/.test(x.id)?'morgoth1':/^Cyclops/.test(x.id)?'Cyclops':/^HEEDB/.test(x.id)?'HEEDB':x.id==='I-CARE 2.0'?'I-CARE 2_0':/i-care/.test(x.id)?'I-CARE 2_1':(x.id.match(/(ds|nm)\d{6}/)||[x.id])[0]
   if(new RegExp('(^|[^A-Za-z0-9])'+key+'($|[^A-Za-z0-9])').test(sentence)&&!out.confirmed.includes(x)&&!out.possible.includes(x))out[unsure?'possible':'confirmed'].push(x)
  }
 }
 return out
}
// Follow documented links through a third release, such as A with B and B with C.
function chain(a,b){
 const near=x=>{const y=relatives(x);return [...y.confirmed,...y.possible]}
 const linked=(x,y)=>near(x).includes(y)||near(y).includes(x)
 return rows.find(x=>x!==a&&x!==b&&linked(a,x)&&linked(x,b))
}
const shortId=x=>/^TU[A-Z]{2} /.test(x.id)?x.id.slice(0,4):/morgoth/.test(x.id)?'MORGOTH':/^HEEDB|^Cyclops/.test(x.id)?x.id.split(' ')[0]:(x.id.match(/(ds|nm)\d{6}/)||[x.id])[0]
function overlapCard(r){
 const {confirmed,possible}=relatives(r)
 const go=list=>list.map(x=>'<button type=button class=jump data-go="'+esc(x.id)+'" title="'+esc(x.name)+'">'+esc(shortId(x))+'</button>').join(' ')
 const bits=[]
 if(r.overlap_status==='Confirmed overlap')bits.push(confirmed.length?'Overlaps with '+go(confirmed):'Overlap confirmed with a release outside this catalog')
 if(possible.length)bits.push('May overlap with '+go(possible))
 return bits.join(' · ')||esc(r.overlap_status)
}
// Typo suggestions use single words already present in the catalog.
const vocabulary=[...new Set([...index.flatMap(o=>o.terms.split(/[^a-z]+/)),'parkinson','alzheimer','epilepsy','dementia','seizure','resting'])].filter(w=>w.length>4)
function distance(a,b){
 const d=[...Array(a.length+1)].map((_,i)=>[i])
 for(let j=0;j<=b.length;j++)d[0][j]=j
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]))
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)
 }
 return d[a.length][b.length]
}
function noMatch(q,words){
 const id=q.match(/^(ds|on|nm)\d{6}$/)
 if(id)return '<p><b>'+esc(q)+' is not in this catalog.</b> It may still exist. '+link((id[1]==='ds'?'https://openneuro.org/datasets/':'https://nemar.org/dataset/')+q,'Check '+(id[1]==='ds'?'OpenNeuro':'NEMAR'))+'</p>'
 const absent=words.filter(w=>w&&!index.some(o=>match(o,w))&&!Object.hasOwn(formWords,w)&&!Object.hasOwn(fieldWords,w))
 for(const [test,name] of [[/\blewy|\bdlb\b/,'dementia with Lewy bodies'],[/\bpsp\b|supranuclear/,'progressive supranuclear palsy'],[/\bcbd\b|\bcbs\b|corticobasal/,'corticobasal syndrome'],[/\brbd\b/,'REM sleep behavior disorder']])
  if(test.test(q)&&absent.length)return '<p><b>No listed release documents '+name+'.</b> That reflects this catalog, not every dataset that exists.</p>'
 const fixes=absent.map(w=>[w,w.length<5||/\d/.test(w)?'':vocabulary.map(v=>[distance(w,v),v]).filter(x=>x[0]<=(w.length>7?2:1)).sort((a,b)=>a[0]-b[0])[0]?.[1]]).filter(x=>x[1])
 if(fixes.length){
  let better=q
  for(const [a,b] of fixes)better=better.replace(a,b)
  return '<p><b>No matches.</b> Did you mean <button type=button class=jump data-go="'+esc(better)+'">'+esc(better)+'</button>?</p>'
 }
 return '<p><b>'+(absent.length?'Nothing in the catalog matches “'+esc(absent.join(' '))+'”.':'No release matches all of these together.')+'</b>'+(words.length>1&&!absent.length?' On their own: '+words.filter(Boolean).map(w=>({soz:'seizure onset zone',surgoutcome:'surgical outcome',medoff:'off medication',medon:'on medication',cardiacarrest:'cardiac arrest'}[w]||w)+' '+index.filter(o=>match(o,w)).length).join(', ')+'.':'')+'</p>'
}
// State what the catalog can and cannot say about combining the selected releases.
function poolCheck(data){
 if(data.length<2)return ''
 const rs=data.map(o=>o.r),out=[]
 const pairs=[]
 let sure=false
 rs.forEach((a,i)=>rs.slice(i+1).forEach(b=>{
  const x=relatives(a),y=relatives(b)
  const c=x.confirmed.includes(b)||y.confirmed.includes(a)
  const corpus=/^TU[A-Z]{2} /.test(a.id)&&/^TU[A-Z]{2} /.test(b.id)
  if(c||corpus||x.possible.includes(b)||y.possible.includes(a)){pairs.push(shortId(a)+' + '+shortId(b)+(c?' (confirmed)':' (possible)'));sure||=c}
  else{const via=chain(a,b);if(via)pairs.push(shortId(a)+' + '+shortId(b)+' (possible, both linked to '+shortId(via)+')')}
 }))
 const unassessed=rs.filter(r=>!['Confirmed overlap','Possible overlap'].includes(r.overlap_status)).map(shortId)
 out.push([pairs.length?'bad':'ask','Shared participants',pairs.length?pairs.join(', '):'None documented between these releases.'+(unassessed.length?' Not assessed for '+unassessed.join(', ')+'.':'')])
 const first=x=>(String(x||'').match(/\d[\d,.]*/)||[''])[0]
 const plain=r=>r.state.filter(s=>s!=='Rest'||!r.state.some(y=>y.endsWith(' rest'))).map(x=>({'EO rest':'eyes-open rest','EC rest':'eyes-closed rest'}[x]||x))
 const same=(label,get)=>{
  const v=rs.map(get),blank=rs.filter((r,i)=>!v[i]).map(shortId)
  out.push(blank.length?['ask',label,'Not recorded for '+blank.join(', ')]:new Set(v).size===1?['ok',label,'Same: '+v[0]]:['bad',label,'Descriptions differ. See the table.'])
 }
 const conditions=rs.map(plain),common=conditions[0].filter(x=>conditions.every(c=>c.includes(x)))
 const extra=rs.map((r,i)=>[shortId(r),conditions[i].filter(x=>!common.includes(x))]).filter(x=>x[1].length)
 out.push([!conditions.every(c=>c.length)?'ask':common.length?'ok':'bad','Recording condition',(common.length?'Shared: '+common.join(', ')+'.':conditions.every(c=>c.length)?'No condition in common.':'Not recorded for every release.')+(extra.length?' Also '+extra.map(([a,b])=>a+' '+b.join(', ')).join(' and ')+'.':'')])
 same('Channels',r=>first(r.channels))
 same('Sampling rate',r=>/hz/i.test(r.sampling_rate)&&first(r.sampling_rate)?first(r.sampling_rate)+' Hz':'')
 if(rs.some(r=>r.diagnosis.includes('Parkinson disease')))same('Medication state',r=>r.medication_state)
 out.push(['ask','EEG reference','Not recorded in this catalog. Check the file headers.'])
 const mark={ok:'Same',bad:'Check',ask:'Unknown'}
 return '<details class=pool><summary>Can I pool these? '+(pairs.length?'<span class="tag bad">'+(sure?'Shared participants':'Possible shared participants')+'</span>':'<span class="tag ask">No overlap documented'+(unassessed.length?', not fully assessed':'')+'</span>')+' <span class=more>See '+out.length+' checks</span></summary><ul>'+out.map(([k,a,b])=>'<li><span class="tag '+k+'">'+mark[k]+'</span><b>'+a+'</b> '+esc(b)+'</li>').join('')+'</ul></details>'
}
function item({r,setting}){
 const count=r.people?num(r.people)+' '+r.person_unit:r.recordings?num(r.recordings)+' '+r.unit:'Sample size not reported'
 const access=r.access==='public'?'Public':'Permission required'
 const shared=['Confirmed overlap','Possible overlap'].includes(r.overlap_status)
 const warning=shared?overlapCard(r):'<span class=quiet>Overlap not assessed</span>'
 const population={
  'CAUEEG':'Exam labels: MCI 417, AD 230, VaD 79, FTD 14, PD 63, normal 459',
  'syn51549340':'Files: AD 35, bvFTD 19, PD 29, MS 33, controls 46',
  'TDBRAIN syn25671079':'Mixed indications and controls · EEG linkage uncertain',
  'BDSP Neurotech 1.0':'Clinical referrals',
  '10.5061/dryad.8gtht76pw':'Paper reports 230 · AD 40, MCI 25, referred controls 95, others 70',
  'HEEDB 4.1':'Mixed clinical referrals',
 }[r.id] || (r.groups.length<=85?r.groups:r.diagnosis.length?r.diagnosis.join(', '):r.area)
 let state=r.state.filter(x=>!(x==='Rest'&&r.state.some(y=>y.endsWith(' rest'))))
 const condition=state.map(x=>({'EO rest':'eyes open','EC rest':'eyes closed'}[x]||x)).join(', ')
 const recording=[r.mode.replace(/^scalp/,'Scalp'), r.id==='CAUEEG'?'Routine with photic stimulation':r.id==='nm001476'?'Neurofeedback task':r.id==='BDSP Neurotech 1.0'?'Routine and ambulatory':condition?(state.some(x=>x.endsWith(' rest'))?'Rest, ':'')+condition:setting==='Unclear'?'':setting].filter(Boolean).join(' · ')
 const pick='<label class=choice><input type=checkbox class=pick '+(selected.has(r.id)?'checked ':'')+'aria-label="Select '+esc(r.name)+'"> Select</label>'
 const caution=[sourceDifferences[r.id]?'Sources differ':'',r.id==='CAUEEG'?'Labels count exams':'',r.owner_request].filter(Boolean).join(' · ')
 const title=r.name.replace(' (HEEDB, 2025 snapshot)',' (HEEDB)')
 const sample=count+(r.id==='HEEDB 4.1'?' in 2025':'')
 return '<article data-id="'+esc(r.id)+'"><div class=essentials><h3>'+esc(title)+'</h3><p class=population>'+esc([sample,population].filter(Boolean).join(' · '))+'</p><p class=recording>'+esc(recording)+(r.medication_state?' · '+esc(r.medication_state):'')+'</p><p class=facts><span class="tag '+(r.access==='public'?'open':'locked')+'">'+access+'</span>'+(r.size_note?'<span>'+esc(r.size_note.replace(' full release',''))+'</span>':'<span class=quiet>Size not recorded</span>')+(lookFor(r)?'<span>'+esc(lookFor(r))+'</span>':'')+'</p></div>'+
 '<div class=visit>'+
 (r.access==='public'&&Object.hasOwn(routes,r.id)?'<button class="singlePlan" type="button" aria-haspopup="dialog" aria-label="Get download script · '+esc(r.name)+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>Get script</button>':'')+
 link(r.data,'Open dataset').replace('<a ','<a aria-label="Open dataset · '+esc(r.name)+'" ')+
 '</div>'+
 '<div class=expand>'+detail(r,setting).replace('<summary>Details</summary>','<summary aria-label="Details for '+esc(title)+'">Details</summary>')+
 (warning||caution?'<span class=footnote>'+[warning,esc(caution||'')].filter((x,i)=>i?caution:x).join(' · ')+'</span>':'')+pick+'</div></article>'
}

const menus=[]
function closeFilters(except){for(const m of menus)if(m!==except)m.open=false}
for(const select of document.querySelectorAll('.filters select')){
 const m=document.createElement('details')
 m.id=select.id
 m.className='filter'
 m.dataset.title=select.options[0].text
 m.dataset.label=select.getAttribute('aria-label')
 m.innerHTML='<summary><span></span></summary><div class=panel><div class=choices role=group aria-label="'+m.dataset.label+'">'+[...select.options].slice(1).map(o=>'<label><input type=checkbox value="'+esc(o.value)+'">'+esc(o.text)+'</label>').join('')+'</div><div class=tools><button type=button>Clear</button><span>Match any</span><button type=button>Done</button></div></div>'
 for(const [n,box] of m.querySelectorAll('.choices input').entries()){
  box.id=m.id+'-choice-'+n
  box.closest('label').htmlFor=box.id
  box.setAttribute('aria-label',box.value)
 }
 const [clearChoices,done]=m.querySelectorAll('.tools button')
 clearChoices.setAttribute('aria-label','Clear '+m.dataset.label)
 done.setAttribute('aria-label','Done with '+m.dataset.label)
 if(m.id==='fields'){
  const choices=m.querySelector('.choices')
  choices.id='fieldChoices'
  choices.insertAdjacentHTML('beforebegin','<input id="fieldSearch" type="search" placeholder="Find a clinical field" aria-label="Find a clinical field" aria-controls="fieldChoices" autocomplete="off"><div class="hint" id="fieldHint" role="status"></div>')
  const search=m.querySelector('#fieldSearch')
  function narrow(){
   const term=norm(search.value.trim())
   let count=0
   for(const label of choices.children){
    label.hidden=!norm(label.textContent).includes(term)
    if(!label.hidden)count++
   }
   choices.scrollTop=0
   m.querySelector('#fieldHint').textContent=!count?'No matching fields. Try a shorter name.':term.includes('updrs')?'UPDRS III requires explicit Part III documentation. UPDRS includes unspecified scores.':''
  }
  search.oninput=e=>{e.stopPropagation();narrow()}
  search.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
  const resetSearch=()=>{search.value='';narrow()}
  m.addEventListener('toggle',()=>{if(!m.open)resetSearch()})
  clearChoices.addEventListener('click',resetSearch)
  document.querySelector('form').addEventListener('reset',resetSearch)
 }
 const help={age_group:'Includes some participants in the group, not necessarily the whole cohort. Numeric cutoffs: under 18, 18+, and 65+. When exact ages are unavailable, pediatric/adult labels follow the source. The groups can overlap.',study_design:'Repeated visits require distinct time points. Outcome follow-up may have only one EEG. Check subsets in Details.'}
 if(help[m.id])m.querySelector('.panel').insertAdjacentHTML('afterbegin','<div class=hint>'+help[m.id]+'</div>')
 if(m.id==='setting')m.querySelector('.panel').insertAdjacentHTML('afterbegin','<div class="hint">Original purpose, inferred from the protocol. A hospital can host a research study.</div>')
 select.replaceWith(m)
 menus.push(m)
 m.querySelector('summary').onclick=()=>closeFilters(m)
 clearChoices.onclick=()=>{m.querySelectorAll('.choices input').forEach(i=>i.checked=false);draw()}
 done.onclick=()=>{m.open=false;m.querySelector('summary').focus()}
 m.onkeydown=e=>{if(e.key==='Escape'){m.open=false;m.querySelector('summary').focus()}}
}
document.addEventListener('click',e=>closeFilters(e.target.closest('.filter')))
document.addEventListener('focusin',e=>closeFilters(e.target.closest('.filter')))
function picks(id){
 const m=$(id),a=[...m.querySelectorAll(':checked')].map(i=>i.value)
 const s=m.querySelector('summary')
 s.querySelector('span').textContent=a.length===0?m.dataset.title:a.length===1?a[0]:m.dataset.label+' ('+a.length+')'
 s.title=a.join(id==='fields'&&$('logic').value==='all'?' and ':' or ')
 s.setAttribute('aria-label',m.dataset.label+' · '+(s.title||'All'))
 m.classList.toggle('picked',!!a.length)
 return a
}

function renderChips(){
 const chips=$('chips')
 const checked=menus.flatMap(m=>[...m.querySelectorAll(':checked')].map(el=>[m,el]))
 chips.replaceChildren()
 if($('logic').value==='all'&&checked.filter(([m])=>m.id==='fields').length>1){
  const hint=document.createElement('span')
  hint.textContent='Match all selected clinical fields'
  chips.append(hint)
 }
 checked.filter(([m,box])=>![...document.querySelectorAll('#quick button')].some(b=>(b.dataset.menu||'pop')===m.id&&b.dataset.pop===box.value)).forEach(([m,box],i)=>{
  const chip=document.createElement('button')
  chip.type='button'
  const label=box.value==='Unconfirmed'?m.dataset.label+' unknown':box.value
  chip.textContent=label+' ×'
  chip.setAttribute('aria-label','Remove '+m.dataset.label+' filter: '+box.value)
  chip.onclick=()=>{
   box.checked=false
   draw()
   ;(chips.children[i]||chips.lastElementChild||$('q')).focus()
  }
  chips.append(chip)
 })
}

let visible=[]
function draw(){
 const q=norm($('q').value.trim()),words=q.replace(/\b(?:patients?|cases?) (?:vs|versus|and|with|or) (?:healthy|controls?)(?: (?:controls?|people|subjects?|volunteers?))?\b/g,'casecontrol').replace(/\bfrontotemporal dementia\b/g,'ftd').replace(/\bmild cognitive impairment\b/g,'mci').replace(/\b(?:alzheimers? disease|alzheimers? dementia)\b/g,'ad').replace(/\bparkinsons? disease(?! dementia)\b/g,'pd').replace(/\bdeep brain stimulation\b/g,'dbs').replace(/\bhealthy (?:controls?|people|volunteers?|subjects?)\b/g,'healthy').replace(/\b(?:patients?|people|datasets?|data|with|and|versus|compared|to|for|the|of|in)\b/g,' ').trim().replace(/\bseizure detection\b/g,'seizure').replace(/\bsleep staging\b/g,'staging').replace(/\bage prediction\b/g,'ageprediction').replace(/\btest +retest\b/g,'retest').replace(/\b(\d+) *(?:channels?|ch)\b/g,'$1ch').replace(/\b(\d+) +hz\b/g,'$1hz').replace(/\b(?:eeg )?signal files?(?: documented)?\b/g,'signal').replace(/\bvascular dementia\b/g,'vad').replace(/\bparkinsons? (?:disease )?dementia\b/g,'pdd').replace(/\b(y bocs|dass 42|fog q)\b/g,x=>x.replace(' ','-')).replace(/\b(crs|alsfrs) r\b/g,'$1-r').replace(/\bclinical (scores?|assessments?|scales?)\b/g,'$1').replace(/\b(seizure|artifact|ied|spike)s? (labels?|annotations?)\b/g,'$1').replace(/\b(?:resting|rest) state\b/g,'rest').replace(/eyes? open/g,'eo').replace(/eyes? closed/g,'ec').replace(/\b(on|off|mixed) (?:medications?|meds)\b/g,(x,y)=>'med'+y).replace(/\bseizure onset zones?\b/g,'soz').replace(/\bsurgical outcomes?\b/g,'surgoutcome').replace(/\b(?:cardiac arrest|post anoxic|postanoxic|anoxic)\b/g,'cardiacarrest').replace(/\b(?:disorders? of consciousness|vegetative state|unresponsive wakefulness|minimally conscious)\b/g,'doc').split(/\s+/)
 const mod=picks('modality'),pop=picks('pop'),state=picks('state'),setting=picks('setting'),a=picks('access'),exact=index.find(o=>norm(o.r.id)===q)
 $('fields').querySelector('.tools span').textContent='Match '+$('logic').value
 const filters=advanced.map(k=>[k,picks(k)]),n=filters.flatMap(x=>x[1]).length
 $('extra').querySelector('summary').textContent='Advanced filters'+(n?' ('+n+')':'')
 renderChips()
 for(const b of document.querySelectorAll('#quick button'))b.setAttribute('aria-pressed',String(picks(b.dataset.menu||'pop').includes(b.dataset.pop)))
 const found=[]
 leads=[]
 for(const o of index){
  if(!((!mod.length||mod.some(x=>o.s.includes(x)))&&(!setting.length||setting.includes(o.setting))&&(!pop.length||pop.some(x=>o.p.includes(x)))&&(!state.length||state.some(x=>o.s.includes(x)||(['EO rest','EC rest','Rest'].includes(x)&&['CAUEEG','nm001476'].includes(o.r.id))))&&(!a.length||a.includes(o.r.access==='public'?'Public':'Permission needed')))||(exact&&o!==exact))continue
  const missing=classify(o,filters,exact?[]:words,pop.length||state.length||mod.length)
  if(missing&&state.length&&!state.some(x=>o.s.includes(x)))missing.push('standalone rest')
  if(!missing)continue
  if(missing.length)leads.push({o,missing})
  else found.push(o)
 }
 const small=$('small').checked||words.some(w=>['small','smallest'].includes(w))
 const sort=!small&&$('big').checked||words.some(w=>['large','largest'].includes(w))
 if(!sort&&(pop.includes(healthy)||words.some(w=>['healthy','hc','controls'].includes(w))))found.sort((x,y)=>Number(y.ref)-Number(x.ref))
 if(sort)leads.sort((x,y)=>Number(y.o.r.people||-1)-Number(x.o.r.people||-1))
 if(sort)found.sort((x,y)=>Number(y.r.people||-1)-Number(x.r.people||-1))
 if(small)found.sort((x,y)=>bytes(x.r)-bytes(y.r))
 $('sortnote').hidden=!sort
 $('more').hidden=!leads.length
 const requested=[...new Set(leads.flatMap(l=>l.missing))].join(', ').replace('Raw documented','raw status')
 $('leadcount').textContent=leads.length+' additional '+(leads.length===1?'candidate':'candidates')+' · Unconfirmed: '+requested
 toggleCandidates(false)
 visible=found
 $('export').disabled=!found.length
 $('count').textContent=found.length===rows.length?rows.length+' releases':found.length+' of '+rows.length+' releases'
 $('clear').hidden=!q&&!document.querySelector('.filter input:checked')&&!$('big').checked&&!$('small').checked
 $('apply').textContent='Show '+found.length+(found.length===1?' result':' results')
 $('note').textContent=leads.length?'':words.includes('epilepsy')?'Epilepsy cohorts only. For mixed referrals, clear the keyword and choose Clinical archives.':words.some(x=>['updrs','mmse','moca','naart','raw','seizure','artifacts'].includes(x))?'Focused search uses documented release fields only. Unconfirmed matches are excluded.':(pop.includes(archive)||words.includes('epilepsy'))&&found.some(o=>o.p.includes(archive))?'Mixed archives may include epilepsy. Counts cover all referrals. Verify diagnoses.':''
 if(!found.length&&picks('fields').includes('UPDRS III'))$('note').textContent='No matching release explicitly lists UPDRS III. Try UPDRS instead to include reports that do not specify the part.'
 let last=''
 $('list').innerHTML=found.map(o=>{const section=o.p.includes(archive)?archive:o.ref&&(pop.includes(healthy)||words.some(w=>['healthy','hc','controls'].includes(w)))?'Reference cohorts':o.r.section
 const head=!sort&&!small&&section!==last&&found.length>1?'<h2>'+esc(section)+'</h2>':''
 last=section
 return head+item(o)}).join('')||noMatch(q,words)+'<p>'+(/matched|matching/.test(q)?'Try “healthy EO age” and compare ages manually. Individual matching needs participant data.':/external|validation/.test(q)?'Try a diagnosis and recording state such as “AD EC”. Compare overlap before external validation.':words.includes('raw')?'Raw requires explicit evidence. Remove “raw” and check processing with the provider.':'Try fewer words, such as “Parkinson healthy” or “seizure detection”, or reset filters.')+'</p>'
 sync()
}
document.querySelector('form').oninput=draw
$('big').onchange=()=>{$('small').checked=false;draw()}
$('small').onchange=()=>{$('big').checked=false;draw()}
$('clear').onclick=()=>{document.querySelector('form').reset();$('big').checked=$('small').checked=false;draw();$('q').focus()}
function sync(){
 document.body.classList.toggle('comparing',$('selectMode').getAttribute('aria-pressed')==='true')
 $('dock').hidden=!selected.size
 $('picks').textContent=selected.size+' selected'
 $('compare').hidden=!selected.size
 $('compare').textContent='Compare ('+selected.size+(selected.size===4?'/4':'')+')'
 $('compare').disabled=!selected.size
 for(const el of document.querySelectorAll('.pick')){
  el.checked=selected.has(el.closest('article').dataset.id)
  el.disabled=!el.checked&&selected.size>=4
 }
 $('compare').title='Compare up to four releases across searches'
}
$('candidates').onchange=$('list').onchange=e=>{
 if(!e.target.matches('.pick'))return
 const id=e.target.closest('article').dataset.id
 if(e.target.checked){
  selected.add(id)
  const lead=leads.find(l=>l.o.r.id===id)
  if(lead)warnings.set(id,lead.missing)
  else warnings.delete(id)
 }
 else selected.delete(id)
 sync()
 if(e.target.checked)e.target.closest('article').scrollIntoView({block:'nearest'})
}
function modal(title,body){
 $('heading').textContent=title
 $('body').innerHTML=body
 if(!$('dialog').open)$('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close()
$('dialog').onclose=()=>{if(!$('dialog').open&&!selected.size&&$('compare').disabled&&document.activeElement===document.body)$('q').focus()}
function pairNote(data){
 if(data.length<2)return ''
 const ids=data.map(o=>o.r.id)
 const notes=[]
 const iowa=ids.filter(x=>['ds004584','ds004574','ds004579','ds004580'].includes(x))
 if(iowa.length&&ids.includes('ds007020'))notes.push('Possible overlap between Iowa mortality (ds007020) and '+iowa.join(', ')+'. Check participant independence before validation.')
 if(iowa.length>1)notes.push(iowa.join(' + ')+' · Iowa overlap. All four Iowa releases share 134 metadata keys (91 PD, 43 controls).')
 for(const [x,y,msg] of [['ds004504','ds006036','Same 88 participants, different protocols.'],['nm000444','nm000463','One participant in common.'],['HEEDB 4.1','BDSP morgoth1 1.0.0','HEEDB contributed pretraining data.'],['I-CARE 2.0','PhysioNet i-care 2.1','Shared training cohort.']]){
  if(ids.includes(x)&&ids.includes(y))notes.push(x+' + '+y+' · '+msg)
 }
 if(ids.filter(x=>/^TU[A-Z]{2} /.test(x)).length>1)notes.push(ids.filter(x=>/^TU[A-Z]{2} /.test(x)).join(' + ')+' · may share recordings.')
 if(!notes.length)return ''
 return '<div class="notice '+(notes.length?'':'neutral')+'">'+esc(notes.join(' ')||'Check independence before pooling. Family notes can refer to releases outside this selection.')+'</div>'
}
function selectionWarnings(id){
 const current=leads.find(l=>l.o.r.id===id)?.missing||[]
 return [...new Set([...(warnings.get(id)||[]),...current])]
}
function compare(){
 const data=[...selected].map(id=>index.find(o=>o.r.id===id))
 const caution=r=>{
  const missing=selectionWarnings(r.id)
  return missing.length?'<br><span class=uncertain>Unconfirmed · '+esc(missing.join(', '))+'</span>':''
 }
 const lines=[
 ['Participants',r=>r.people&&num(r.people)+' '+r.person_unit],
 ['Recordings',r=>r.recordings&&num(r.recordings)+' '+r.unit],
 ['Cohort',r=>r.groups],
 ['Design',r=>r.study_design.join(', ')],
 ['Age range',r=>r.age_range],['Age groups',r=>r.age_group.join(', ')],['Sex / gender',r=>r.sex_summary],
 ['Modality',r=>r.mode],['Setting',(r,o)=>o.setting==='Unclear'?'':o.setting],
 ['State / task',protocol],['Medication',r=>r.medication_state],['Signal form',r=>r.form.filter(v=>v!==signal).join(', ')],
 ['Channels',r=>r.channels],['Sampling rate',r=>r.sampling_rate],['Format',r=>r.data_format],['Standard',r=>r.standard],['Size',r=>r.size_note],
 ['Clinical fields',r=>r.fields.filter(v=>!['Age','Sex / gender','Diagnosis'].includes(v)).join(', ')],
 ['Annotations',r=>r.annotations.join(', ')],
 ['Access',r=>r.access+(r.terms&&!/^Check/.test(r.terms)?' · '+r.terms:'')],['Family overlap',r=>r.overlap_status],
 ['Related releases',r=>r.related_releases],
 ['Caveats',r=>[r.caution,r.field_mentions.length?'Linkage unknown: '+r.field_mentions.join(', '):'',/subset|linkage|unresolved/i.test(r.clinical_status)?r.clinical_status:''].filter(Boolean).join(' · ')]
 ]
 function cellText(value){
  if(!value)return '—'
  if(value.length<=125)return esc(value)
  const cut=value.lastIndexOf(' ',105)
  return '<details><summary>'+esc(value.slice(0,cut))+'…</summary>'+esc(value)+'</details>'
 }
 const head=data.map(({r},i)=>'<th scope=col>'+link(r.data,r.name)+'<div class=compareID>'+esc(r.id)+'</div>'+caution(r)+'<button data-index="'+i+'" aria-label="Remove '+esc(r.name)+'">Remove</button></th>').join('')
 const cells=lines.map(([k,fn])=>{
  const values=data.map(o=>fn(o.r,o))
  if(!values.some(Boolean)&&k!=='Participants')return ''
  const section=['Modality','Channels','Clinical fields','Access'].includes(k)
  return '<tr'+(section?' class=section':'')+'><th scope=row>'+k+'</th>'+values.map(v=>'<td'+(v?'':' class=missing')+'>'+cellText(v)+'</td>').join('')+'</tr>'
 }).join('')
 modal('Compare releases',pairNote(data)+poolCheck(data)+'<div class=pager><span>— Not reported</span>'+(data.length>1?'<span class=swipeHint>Swipe</span><button id=prev aria-label="Previous release">←</button><span id=position aria-live=polite></span><button id=next aria-label="Next release">→</button>':'')+'</div><div class=scroll style="--table-width:calc(var(--rowwidth) + '+data.length+' * var(--colwidth))" tabindex=0 role=region aria-label="Scrollable comparison"><table><thead><tr><th scope=col>Release</th>'+head+'</tr></thead><tbody>'+cells+'</tbody></table></div><div class=compareFoot><button id=empty>Clear comparison</button><button id=shareSet>Share comparison</button><button id=chosen>Export selection</button></div>')

 const sc=$('body').querySelector('.scroll')
 if(data.length>1){
  const mobile=matchMedia('(max-width:760px)')
  let page=0, startTouch
  const showColumn=i=>{
   page=Math.min(data.length-1,Math.max(i,0))
   for(const tr of sc.querySelectorAll('tr')){
    Array.from(tr.cells).forEach((cell,n)=>cell.classList.toggle('away',n>0&&n!==page+1))
   }
   $('position').textContent=(page+1)+' of '+data.length
   $('prev').disabled=page===0
   $('next').disabled=page===data.length-1
  }
  sc.addEventListener('touchstart',e=>{startTouch=e.touches.length===1?e.touches[0]:null},{passive:true})
  sc.addEventListener('touchend',e=>{
   if(!startTouch||!mobile.matches)return
   const dx=e.changedTouches[0].clientX-startTouch.clientX,dy=e.changedTouches[0].clientY-startTouch.clientY
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6)showColumn(page-Math.sign(dx))
   startTouch=null
  },{passive:true})
  const step=()=>sc.querySelector('th:nth-child(2)').getBoundingClientRect().width
  const move=delta=>mobile.matches?showColumn(page+delta):sc.scrollLeft=(Math.round(sc.scrollLeft/step())+delta)*step()
  $('prev').onclick=()=>move(-1)
  $('next').onclick=()=>move(1)
  sc.onscroll=()=>{
   if(mobile.matches)return showColumn(page)
   const start=Math.round(sc.scrollLeft/step())+1
   $('position').textContent=start+' of '+data.length
   $('prev').disabled=sc.scrollLeft<2
   $('next').disabled=sc.scrollLeft+sc.clientWidth>=sc.scrollWidth-2
  }
  new ResizeObserver(()=>{if(sc.isConnected&&sc.clientWidth)sc.onscroll()}).observe(sc)
  sc.onscroll()
 }
 $('shareSet').onclick=()=>shareLink('Share comparison','Opens directly on these '+data.length+' releases.',address()+'&open=1')
 $('chosen').onclick=()=>download(data,true)
 $('empty').onclick=()=>{selected.clear();sync();$('dialog').close();$('q').focus()}
 for(const b of $('body').querySelectorAll('[data-index]'))b.onclick=()=>{
  selected.delete(data[b.dataset.index].r.id);sync()
  if(!selected.size){$('dialog').close();$('q').focus();return}
  compare();$('body').querySelector('[data-index]').focus()
 }
}
$('compare').onclick=compare
function address(){
 const v=new URLSearchParams()
 if($('q').value)v.set('q',$('q').value)
 for(const m of menus)for(const x of picks(m.id))v.append(m.id,x)
 if($('toggle').getAttribute('aria-expanded')==='true')v.set('candidates','1')
 if($('logic').value==='all')v.set('logic','all')
 if($('big').checked)v.set('largest','1')
 if($('small').checked)v.set('smallest','1')
 for(const id of selected){
  v.append('compare',id)
  for(const label of warnings.get(id)||[])v.append('check.'+id,label)
 }
 return location.href.split('#')[0]+'#'+v.toString()
}
function restore(){
 const v=new URLSearchParams(location.hash.slice(1))
 $('q').value=v.get('q')||''
 for(const m of menus)for(const x of m.querySelectorAll('.choices input'))x.checked=v.getAll(m.id).includes(x.value)
 $('logic').value=v.get('logic')==='all'?'all':'any'
 for(const el of $('modality').querySelectorAll('input'))if(v.getAll('state').includes(el.value))el.checked=true
 $('big').checked=v.has('largest')
 $('small').checked=v.has('smallest')
 $('extra').open=advanced.some(k=>picks(k).length)
 selected.clear()
 warnings.clear()
 for(const id of v.getAll('compare')){
  const r=rows.find(r=>r.id===id)
  if(!r||selected.size>=4)continue
  selected.add(id)
  const missing=[...new Set(v.getAll('check.'+id))].filter(x=>['age prediction suitability','spontaneous rest','standalone rest','EEG linkage'].includes(x)||r.field_mentions.includes(x)||Object.values(formWords).includes(x)&&!r.form.includes(x)&&possible(r,'form',x))
  if(missing.length)warnings.set(id,missing)
 }
 draw()
 if(leads.length&&v.has('candidates'))toggleCandidates(true)
 if(v.has('open')&&selected.size)compare()
}
window.addEventListener('hashchange',restore)
$('share').onclick=()=>shareLink('Share search','Includes keywords, filters, sort and comparison choices. Avoid entering sensitive information.',address())
function shareLink(title,text,url){
 modal(title,'<p>'+text+'</p>'+(location.protocol==='file:'?'<p>Offline preview. This link only works at the same local path.</p>':'')+'<input readonly id=url aria-label="Search link"><button id=copy>Copy link</button><span id=copied role=status></span>')
 $('url').value=url
 $('url').select()
 $('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('url').value);$('copied').textContent=' Link copied'}
  catch{$('url').focus();$('url').select();$('copied').textContent=' Copy the selected link manually'}
 }
}
function cell(v){
 let s=Array.isArray(v)?v.join(' | '):String(v??'')
 if(/^[\s\uFEFF]*[=+@-]/.test(s))s="'"+s
 return '"'+s.replaceAll('"','""')+'"'
}
$('export').onclick=()=>download(visible,false)
function download(items,chosen){
 const ds=items.map(({r:{group_type,medication,script_route,...r},setting,p,s})=>({...r,comparison_group:group_type.join(' | '),download_script:script_route[0],selection_uncertainty:chosen?selectionWarnings(r.id).join(' | '):'',setting,population_filters:p,recording_filters:s,publication:r.paper?paperName(r.paper):'',reuse_titles:r.reuse.split(' | ').filter(Boolean).map(paperName),publication_doi:papers[r.paper]?.doi||'',reuse_dois:r.reuse.split(' | ').map(u=>papers[u]?.doi).filter(Boolean)}))
 if(!ds.length)return
 const csv=[Object.keys(ds[0]),...ds.map(Object.values)].map(row=>row.map(cell).join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
 a.download='EEG-datasets-'+ds.length+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
const openCount=rows.filter(r=>r.access==='public').length
$('coverage').innerHTML=[[rows.length,'releases'],[openCount,'public'],[rows.length-openCount,'controlled']].map(([n,t])=>'<span><b>'+n+'</b> '+t+'</span>').join('')
for(const btn of document.querySelectorAll('.examples button'))btn.onclick=()=>{setFilters(false);$('clear').click();$('q').value=btn.textContent;draw()}
restore()


const examples=document.querySelector('.examples')
$('advance').onclick=()=>{
 examples.scrollLeft=examples.scrollLeft+examples.clientWidth>=examples.scrollWidth-2?0:examples.scrollLeft+examples.clientWidth*.8
}
examples.onscroll=()=>{
 const end=examples.scrollLeft+examples.clientWidth>=examples.scrollWidth-2
 $('advance').textContent=end?'‹':'›'
 $('advance').setAttribute('aria-label',end?'First example searches':'More example searches')
}

function setFilters(on){
 $('filterBody').hidden=!on
 $('filterBtn').setAttribute('aria-expanded',String(on))
 if(!on)closeFilters()
}
$('filterBtn').onclick=()=>setFilters($('filterBody').hidden)
for(const b of document.querySelectorAll('#quick button'))b.onclick=()=>{
 const box=[...$(b.dataset.menu||'pop').querySelectorAll('.choices input')].find(i=>i.value===b.dataset.pop)
 box.checked=!box.checked
 draw()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(!b)return
 document.querySelector('form').reset()
 $('q').value=b.dataset.go
 draw()
 scrollTo(0,0)
 $('q').focus()
})
$('apply').onclick=()=>{setFilters(false);$('filterBtn').focus()}
$('about').onclick=()=>modal('About EEG Data Finder',$('info').innerHTML.replace('id="coverage"','class="totals"'))
$('selectMode').onclick=()=>{
 const active=$('selectMode').getAttribute('aria-pressed')!=='true'
 $('selectMode').setAttribute('aria-pressed',String(active))
 $('selectMode').textContent=active?'Done':'Compare'
 sync()
}
document.addEventListener('click',e=>{
 if(!e.target.closest('#options')||e.target.closest('#options button'))$('options').open=false
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('dialog').open)return
 if($('options').open){$('options').open=false;$('options').querySelector('summary').focus()}
})

// Keep the trigger and its choices together when a menu opens near the fold.
document.addEventListener('toggle',e=>{
 const menu=e.target
 if(!menu.open||!menu.matches('.filter,#options'))return
 requestAnimationFrame(()=>{
  if(!menu.open)return
  const trigger=menu.querySelector('summary').getBoundingClientRect()
  const panel=menu.querySelector('.panel,.commands').getBoundingClientRect()
  const view=window.visualViewport
  const top=view?view.offsetTop:0
  const bottom=top+(view?view.height:innerHeight)
  const shift=Math.min(trigger.top-top-8,panel.bottom-bottom+8)
  if(trigger.top<top&&menu.matches('.filter')){window.scrollBy(0,trigger.top-top-8);return}
  if(shift>0)window.scrollBy(0,Math.ceil(shift))
 })
},true)
