// Only explicitly documented values enter focused searches.
function facets(r){
 const Population=r.area.split(' + ')
 if(r.id==='CAUEEG')Population.push('Parkinsonism')
 return {Population,Protocol:r.state.slice()}
}
for(const r of rows){
 const controls=r.comparator.some(c=>c.startsWith('Healthy')||c.startsWith('Controls')||c==='No neurological disease')
 r.group_type=controls?[r.diagnosis.length||/patient|disability|disease|mtbi|stroke|schizophrenia|migraine/i.test(r.groups)?'Patients + controls':'Controls only']:[]
 r.medication=/Mixed/.test(r.medication_state)?['Mixed']:['ON','OFF'].filter(x=>new RegExp('\\b'+x+'\\b').test(r.medication_state))
 r.script_route=[r.access==='public'&&Object.hasOwn(routes,r.id)?'Script available':'Manual download or application']
}
const advanced=['group_type','medication','script_route','age_group','study_design','fields','annotations']
function choices(key,r){return r[key].length?r[key]:['Unconfirmed']}
for(const k of advanced){
 const values=new Set(rows.flatMap(r=>r[k]))
 for(const v of (k==='age_group'?['Children / teens','Adults','65+ years']:[...values].sort()).concat('Unconfirmed'))document.getElementById(k).add(new Option(v))
}
for(const v of ['EO rest','EC rest','Stimulation','Sleep / PSG','Ambulatory'])document.getElementById('state').add(new Option(v))

