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
 modal('Download script','<div id="plan"><div class="planContent"><p class=planLead>This saves a small Python script, not the data. Run it on a computer to fetch files from the provider.</p>'+
 items.map(r=>{
  const route=supported.includes(r)?routes[r.id]:null
  const host=r.id.startsWith('ds')?'OpenNeuro':'NEMAR'
  const provider=route?(host==='OpenNeuro'?'https://openneuro.org/datasets/'+r.id+'/versions/'+route.version:'https://nemar.org/dataset/'+r.id+'?v=v'+route.version):r.data
  return '<div class="planRow"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.id)+(route?' · v'+route.version:'')+(r.size_note?' · '+esc(r.size_note):'')+(r.owner_request?' · '+esc(r.owner_request):'')+'</small><small id="elig-'+esc(r.id)+'" class="reason">'+(route?'':r.access==='public'?'Not available by script. Get it from the provider.':'Not available by script. Ask the provider for access.')+'</small></div>'+link(provider,route?host:'Provider')+'</div>'
 }).join('')+(supported.length?
 '<fieldset><legend>What the script will fetch</legend>'+
 radio('metadata','Metadata only (default)','Dataset description and field definitions.',true)+
 (recordings.length?radio('recordings','Recordings + metadata','BIDS files, possibly processed.',false):'')+
 (recordings.length<supported.length?'<small>Recordings are not available through this script for '+supported.filter(r=>!routes[r.id].raw).map(r=>esc(r.id)).join(', ')+'. Use the provider link.</small>':'')+
 '<div id="planExtras" hidden>'+extras.map(x=>'<label><input type=checkbox value="'+x+'"> Include '+x+' where available</label>').join('')+
 '<small>Check free space first.</small></div>'+
 (tables.length?'<div id="tableOption"><label><input type="checkbox" id="includeTable"> Include participant table</label><small>participants.tsv. Often holds group, age or clinical scores. Check provider terms. <span id="tableCount"></span></small></div>':'')+
 '</fieldset>'+
 '<p id=labelNote class=hint role=status hidden></p>'+
 '<div class="commandHead"><strong>1. Dry run</strong><select id="os" aria-label="Python command"><option value="python3">Mac/Linux</option><option value="py -3">Windows</option></select></div>'+
 '<small>The default command. Shows the plan, without network access or saving files.</small>'+
 '<div class="planCmd"><code id="cmd"></code><button id="copyCmd" data-copy=cmd>Copy command</button></div>'+
 '<div class="commandHead"><strong>2. Download the files</strong></div><small id=packageNote></small>'+
 '<div class="planCmd"><code id="cmd2"></code><button id="copyCmd2" data-copy=cmd2>Copy command</button></div>'+
 '<small>Needs Python 3.10 or later.</small>'+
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
 if(/Windows/.test(navigator.userAgent))$('os').value='py -3'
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
  $('labelNote').hidden=!raw
  $('labelNote').textContent=(include?'':'The participant table is not included. ')+'Clinical labels may be in the participant table, participant or session names, other files, or only with the provider.'
  const jobs=[]
  let total=0
  for(const r of supported){
   const config=routes[r.id]
   const eligible=!raw||config.raw
   const add=picked.filter(x=>config.available.includes(x))
   $('elig-'+r.id).textContent=!eligible?'Excluded · Metadata only':add.length?'Includes '+add.join(' + '):picked.length?'No selected extras available':''
   if(eligible){
    const {table,...base}=config
    if(include&&table)base.table=table
    if(include&&!table)$('elig-'+r.id).textContent+=' · No participant table available'
    const {bytes:b,...plan}=base
    const estimate=raw?b.core+add.reduce((n,x)=>n+b[x],0):0
    total+=estimate
    jobs.push({id:r.id,...plan,mode,extras:add,estimate})
   }
  }
  $('planCount').textContent=jobs.length+' of '+items.length+' included'
  $('cmd').textContent=$('os').value+' eeg_plan.py'
  $('savePlan').textContent='Download script'
  $('packageNote').textContent='Fetches '+(raw?'recordings and metadata'+(include?' with participants.tsv':'')+', about '+fileSize(total)+' in total.':'metadata only'+(include?' and participants.tsv':'')+', usually under 1 MB per release.')+' Asks you to type DOWNLOAD first.'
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
  $('savePlan').textContent='Script saved'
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

