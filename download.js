// A generated file contains only validated release keys and inventory proofs.
const template=@@template@@
function downloadPlan(ids=selected){
 const items=[...ids].map(id=>rows.find(r=>r.id===id)).filter(Boolean)
 if(!items.length)return
 const supported=items.filter(r=>r.access==='public'&&Object.hasOwn(routes,r.id))
 const extras=['derivatives','stimuli'].filter(x=>supported.some(r=>routes[r.id].available.includes(x)))
 const tables=supported.filter(r=>routes[r.id].table)
 const recordings=supported.filter(r=>routes[r.id].raw)
 const radio=(id,label,desc,checked)=>'<label class="planOption"><input type="radio" name="package" value="'+id+'" '+(checked?'checked':'')+'><span><strong>'+label+'</strong><small>'+desc+'</small></span></label>'
 modal('Get download script','<div id="plan"><div class="planContent"><p class=planLead>You get a small Python script that fetches the files from the provider. Starts with metadata only. Choose recordings below for the signals.</p>'+
 items.map(r=>{
  const route=supported.includes(r)?routes[r.id]:null
  const host=r.id.startsWith('ds')?'OpenNeuro':'NEMAR'
  const provider=route?(host==='OpenNeuro'?'https://openneuro.org/datasets/'+r.id+'/versions/'+route.version:'https://nemar.org/dataset/'+r.id+'?v=v'+route.version):r.data
  return '<div class="planRow"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.id)+(route?' · v'+route.version:'')+(r.size_note?' · '+esc(r.size_note):'')+'</small><small id="elig-'+esc(r.id)+'" class="reason">'+(route?'':r.access==='public'?'Excluded · No supported versioned route':'Excluded · Permission required')+'</small></div>'+link(provider,route?host:'Provider')+'</div>'
 }).join('')+(supported.length?
 '<fieldset><legend>What to include</legend>'+
 radio('metadata','Metadata only','Description and field definitions.',true)+
 (recordings.length?radio('recordings','Recordings + metadata','BIDS files, possibly processed.',false):'')+
 '<div id="planExtras" hidden>'+extras.map(x=>'<label><input type=checkbox value="'+x+'"> Include '+x+' where available</label>').join('')+
 '<small>The size above covers the full release, so this transfer may be smaller. Check free space first.</small></div>'+
 (tables.length?'<div id="tableOption"><label><input type="checkbox" id="includeTable"> Include participant table</label><small>Says who is a patient or a control, often with age and clinical scores. Pseudonymized. Check provider terms. <span id="tableCount"></span></small></div>':'')+
 '</fieldset>'+
 '<p id=labelWarn class=warn role=status hidden>Without the participant table you will not know who is a patient and who is a control.</p><div class="commandHead"><strong>1. Preview, downloads nothing</strong><select id="os" aria-label="Python command"><option value="python3">Mac/Linux</option><option value="py -3">Windows</option></select></div>'+
 '<div class="planCmd"><code id="cmd"></code><button id="copyCmd" data-copy=cmd>Copy command</button></div><div class="commandHead"><strong>2. Start the download</strong></div><div class="planCmd"><code id="cmd2"></code><button id="copyCmd2" data-copy=cmd2>Copy command</button></div>'+
 '<small>Python 3.10+ · Asks you to type DOWNLOAD before it starts.</small>'+
 '<details><summary>Instructions &amp; transfer details</summary>'+
 '<p>Run the command in the folder where you saved the script. On Windows, if <code>py -3</code> is unavailable, try <code>python eeg_plan.py</code>.</p>'+
 '<p>To start a transfer, add <code>--download</code> and type <code>DOWNLOAD</code> to confirm. Use <code>--dest "my folder"</code> to change the default <code>./eeg/ID/vVERSION</code>. Choose a private folder with hard-link support.</p>'+
 '<p>Only supported public releases are included. Check the provider terms and version. Catalog counts may differ. Metadata includes the dataset description and field dictionary JSON where available. The optional public participant table may contain pseudonymized clinical data.</p>'+
 '<p>Recordings include BIDS subject folders and root metadata, possibly other modalities. Root code and sourcedata folders are excluded. Derivatives and stimuli are optional where offered.</p>'+
 '<p>Files are never overwritten. Keep .eeg-finder receipts for local SHA-256 checks. OpenNeuro annex files are initially checked by version and length only. Unverified files are reported and left untouched. Interrupted files restart from the beginning.</p></details></div>'+
 '<div class="planFoot"><div id="planCount" role=status></div><button id="savePlan">Download script</button></div>':
 '<p>No eligible releases. Use the provider links above to review access.</p></div>')+'</div>')
 $('dialog').scrollTop=0
 if(!supported.length)return
 function update(){
  const mode=$('plan').querySelector('input[type=radio]:checked').value
  const raw=mode==='recordings'
  $('planExtras').hidden=!raw
  const picked=raw?[...$('planExtras').querySelectorAll(':checked')].map(el=>el.value):[]
  const eligibleTables=tables.filter(r=>!raw||routes[r.id].raw)
  if(tables.length){
   $('tableOption').hidden=!eligibleTables.length
   if(!eligibleTables.length)$('includeTable').checked=false
   $('tableCount').textContent=eligibleTables.length===(raw?recordings:supported).length?'':'Available for '+eligibleTables.length+' of '+(raw?recordings:supported).length+'.'
  }
  const include=!!$('includeTable')?.checked
  $('labelWarn').hidden=!(raw&&eligibleTables.length&&!include)
  const jobs=[]
  for(const r of supported){
   const config=routes[r.id]
   const eligible=!raw||config.raw
   const add=picked.filter(x=>config.available.includes(x))
   $('elig-'+r.id).textContent=!eligible?'Excluded · Metadata only':add.length?'Includes '+add.join(' + '):picked.length?'No selected extras available':''
   if(eligible){
    const {table,...base}=config
    if(include&&table)base.table=table
    if(include&&!table)$('elig-'+r.id).textContent+=' · No participant table available'
    jobs.push({id:r.id,...base,mode,extras:add})
   }
  }
  $('planCount').textContent=jobs.length+' of '+items.length+' included'
  $('cmd').textContent=$('os').value+' eeg_plan.py'
  $('cmd2').textContent=$('cmd').textContent+' --download'
  $('copyCmd').textContent=$('copyCmd2').textContent='Copy command'
  return jobs
 }
 $('plan').onchange=update
 for(const b of $('plan').querySelectorAll('[data-copy]'))b.onclick=async()=>{
  const code=$(b.dataset.copy)
  try{await navigator.clipboard.writeText(code.textContent);b.textContent='Copied'}
  catch{const range=document.createRange();range.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);b.textContent='Copy selection'}
 }
 $('savePlan').onclick=()=>{
  const jobs=update()
  if(!jobs.length)return
  const source=template.replace('[]  # FINDER_PLAN',()=> "json.loads('''"+JSON.stringify(jobs,null,2)+"''')")
  const a=document.createElement('a')
  a.download='eeg_plan.py'
  a.href=URL.createObjectURL(new Blob([source],{type:'text/plain;charset=utf-8'}))
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 update()
}
$('batch').onclick=()=>downloadPlan()
for(const container of [$('list'),$('candidates')]){
 container.addEventListener('click',e=>{
  const button=e.target.closest('.singlePlan')
  if(button)downloadPlan([button.closest('article').dataset.id])
 })
}

