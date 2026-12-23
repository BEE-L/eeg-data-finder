// Discovery labels only. Clinical mentions may refer to study measures outside the release.
function facets(r) {
  const match = (text, tests) => Object.keys(tests).filter(k => tests[k].test(text || ''));
  const population = r.area.split(' + ').map(x => x === 'MS' ? 'Multiple sclerosis' : x);
  if (r.id === 'CAUEEG') population.push('Parkinsonism');
  
  if (population.includes('Dementia / MCI')) population.push(...match(r.groups, {
    'Alzheimer’s disease': /\bAD\b/, 'MCI': /\bMCI\b/, 'Frontotemporal dementia': /FTD/, 'Vascular dementia': /VaD/
  }));
  const modality = match(r.mode, {
    'Scalp EEG': /scalp/i, 'Intracranial EEG': /iEEG|ECoG/, 'ECoG': /ECoG/,
    'DBS local field potentials': /DBS/, 'Wearable EEG': /wearable/, 'Polysomnography': /PSG/,
    'Derived monitoring data': /derived/
  });
  const protocol = match(r.protocol, {
    'Eyes open': /eyes?[- ]open|\bEO\b/i, 'Eyes closed': /eyes?[- ]closed|\bEC\b/i,
    'Rest': /\brest(ing)?\b/i, 'Sleep': /\bsleep\b/i, 'Intraoperative': /intraoperative/i,
    'Stimulation': /stimulation/i, 'Task': /oddball|\btask\b/i
  });
  if (r.recording_type && r.recording_type !== 'other') protocol.unshift(r.recording_type[0].toUpperCase()+r.recording_type.slice(1));
  const topics = match(r.clinical, {
    'Seizures': /seizure|\bictal\b/i, 'Spikes / IEDs': /spike|SPSW|\bIED/i,
    'Surgery / resection': /surgery|surgical|resect/i, 'Medication': /medication/i,
    'MoCA': /\bMoCA\b/i, 'MMSE': /MMSE/i, 'UPDRS': /UPDRS/i,
    'Mortality': /deceased|mortality/i, 'CPC': /Cerebral Performance Category|\bCPC\b/i,
    'Delayed cerebral ischemia': /\bDCI\b/, 'Disease duration': /disease duration/i
  });
  const evidence = match(r.evidence, {
    'Inventory + TSV': /S3 inventory/, 'Manifest': /NEMAR manifest/, 'OSF listing': /OSF/,
    'Repository description': /repository|access page/, 'Paper / benchmark': /study|paper|benchmark|descriptor/,
    'Pending checks': /pending/, 'Count caveat': /conflict|disputed|inferred/, 'Dated snapshot': /dated repository/
  });
  if (!r.people) evidence.push('People unknown');
  if (!r.recordings) evidence.push('Recording count unknown');
  if (!r.paper) evidence.push('Source paper unverified');
  return {
    Population: population,
    'Cohort design': [design(r)],
    Modality: modality.length ? modality : [r.mode || 'Unknown'],
    Protocol: protocol.length ? [...new Set(protocol)] : ['Other / unspecified'],
    'Clinical mentions': topics.length ? topics : ['Other / unspecified'],
    Access: [r.access === 'public' ? 'Public download' : r.access ? r.access[0].toUpperCase()+r.access.slice(1) : 'Unknown'],
    Evidence: evidence.length ? evidence : ['Unknown']
  };
}

// Require explicit group evidence. A generic comparator is not necessarily healthy.
function design(r){
 if(r.id==='CAUEEG')return 'Mixed or unclear'
 if(/\bHCs?\b|\bhealthy (controls|volunteers)\b/i.test(r.groups))return 'Explicit healthy controls'
 if(/^PD \d+(, including .*)?$/.test(r.groups)&&r.groups.split(/[\s,]/)[1]===r.people ||
    /^((Implanted )?Epilepsy (monitoring |surgery )?patients|Patients (receiving presurgical evaluation|undergoing intracranial monitoring))\b/i.test(r.groups))return 'Patient-only group documented'
 if(/\bcontrols\b/i.test(r.groups))return 'Controls, health unclear'
 if(r.id==='ds004796')return 'Healthy reference'
 return 'Mixed or unclear'
}
