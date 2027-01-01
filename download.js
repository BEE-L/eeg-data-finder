// A generated file contains only validated release keys and inventory proofs.
const routes=@@routes@@
const template=@@template@@
function downloadPlan(){
 const items=[...selected].map(id=>rows.find(r=>r.id===id)).filter(Boolean)
 if(!items.length)return
 const supported=items.filter(r=>r.access==='public'&&Object.hasOwn(routes,r.id))
 const extras=['derivatives','stimuli'].filter(x=>supported.some(r=>routes[r.id].available.includes(x)))
 const tables=supported.filter(r=>routes[r.id].table)
 const recordings=supported.filter(r=>routes[r.id].raw)
 const radio=(id,label,desc,checked)=>'<label class="planOption"><input type="radio" name="package" value="'+id+'" '+(checked?'checked':'')+'><span><strong>'+label+'</strong><small>'+desc+'</small></span></label>'
 modal('Download plan','<div id="plan"><div class="planIntro">Supported public releases only. Check each version and its terms. Catalog counts may cover a different version.</div>'+
 items.map(r=>{
  const route=supported.includes(r)?routes[r.id]:null
  const host=r.id.startsWith('ds')?'OpenNeuro':'NEMAR'
  const provider=route?(host==='OpenNeuro'?'https://openneuro.org/datasets/'+r.id+'/versions/'+route.version:'https://nemar.org/dataset/'+r.id+'?v=v'+route.version):r.data
  return '<div class="planRow"><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.id)+(route?' · v'+route.version:'')+'</small><small id="elig-'+esc(r.id)+'" class="reason">'+(route?'':r.access==='public'?'Excluded · No supported versioned route':'Excluded · Permission required')+'</small></div>'+link(provider,route?host:'Provider')+'</div>'
 }).join('')+(supported.length?
 '<fieldset><legend>What to include</legend>'+
 radio('metadata','Metadata only','Dataset description and participant field dictionary where available. JSON only by default.',true)+
 (recordings.length?radio('recordings','Recordings + metadata','BIDS subject folders and root metadata. May include other modalities. Excludes root code and sourcedata folders.',false):'')+
 '<div id="planExtras" hidden>'+extras.map(x=>'<label><input type=checkbox value="'+x+'"> Include '+x+' where available</label>').join('')+
 '<small>Size unknown. Check space before continuing. Recording files may be processed. OpenNeuro annex files use version and length checks only.</small></div>'+
 (tables.length?'<div id="tableOption"><label><input type="checkbox" id="includeTable"> Include public participant table (participants.tsv)</label><small>May contain pseudonymized clinical data. Check provider terms. <span id="tableCount"></span></small></div>':'')+
 '</fieldset>'+
 '<div id="planCount" role=status></div><div class="commandHead"><strong>Preview on your computer</strong><select id="os" aria-label="Python command"><option value="python3">Mac / Linux</option><option value="py -3">Windows · py</option><option value="python">Windows · python</option></select></div>'+
 '<div class="planCmd"><code id="cmd"></code><button id="copyCmd">Copy command</button></div>'+
 '<small>Save the script, then run the preview in its folder with Python 3.10+. No installs or sign-in. Preview is offline.</small>'+
 '<button id="savePlan">Download script · eeg_plan.py</button>'+
 '<details><summary>Destination and transfer</summary><p>Default folder: <code>./eeg/ID/vVERSION</code>. Use <code>--dest "my folder"</code> to change the parent. To transfer, add <code>--download</code> and type <code>DOWNLOAD</code>. Use a private folder on a filesystem supporting hard links. Existing files are never overwritten. Keep the .eeg-finder receipts for local SHA-256 verification on rerun. Unverified existing files are reported and left untouched. Interrupted files restart from the beginning.</p></details>':
 '<p>No eligible releases. Use the provider links above to review access.</p>')+'</div>')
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
   $('tableCount').textContent='Available for '+eligibleTables.length+' of '+(raw?recordings:supported).length+' included releases.'
  }
  const include=!!$('includeTable')?.checked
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
  $('planCount').textContent=jobs.length+' of '+items.length+' selected releases in script'
  $('cmd').textContent=$('os').value+' eeg_plan.py'
  $('copyCmd').textContent='Copy command'
  return jobs
 }
 $('plan').onchange=update
 $('copyCmd').onclick=async()=>{
  try{await navigator.clipboard.writeText($('cmd').textContent);$('copyCmd').textContent='Copied'}
  catch{const range=document.createRange();range.selectNodeContents($('cmd'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('copyCmd').textContent='Copy selection'}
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
$('batch').onclick=downloadPlan

