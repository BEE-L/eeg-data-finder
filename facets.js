// Only explicitly documented values enter focused searches.
function facets(r){
 const Population=r.area.split(' + ')
 if(r.id==='CAUEEG')Population.push('Parkinsonism')
 return {Population,Protocol:r.state.slice()}
}
const advanced=['age_group','study_design','fields','annotations']
function choices(key,r){return r[key].length?r[key]:['Unconfirmed']}
for(const k of advanced){
 const values=new Set(rows.flatMap(r=>r[k]))
 for(const v of (k==='age_group'?['Children / teens','Adults','65+ years']:[...values].sort()).concat('Unconfirmed'))document.getElementById(k).add(new Option(v))
}
for(const v of ['Scalp EEG','EO rest','EC rest','Stimulation','Sleep / PSG','Ambulatory'])document.getElementById('state').add(new Option(v))

