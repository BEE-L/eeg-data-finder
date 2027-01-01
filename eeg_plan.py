#!/usr/bin/env python3
"""EEG Data Finder. Python 3.10+ standard library. Review the plan before --download.
No network or writes on preview. Files are data only. Never execute downloaded content.
OpenNeuro: official tagged GitHub tree and OpenNeuro snapshot file routes.
NEMAR: versioned manifest and HTTPS URLs (docs.nemar.org/cli/guides/downloading/).
NEMAR recordings redirect once to signed storage. The address must name the expected file.
"""
import shutil
import time
import argparse, hashlib, json, os, re, sys, tempfile
from pathlib import Path
from urllib.parse import quote, urlsplit, parse_qs, unquote
from urllib.request import build_opener, HTTPRedirectHandler, Request
from urllib.error import HTTPError, URLError

PLAN = []  # FINDER_PLAN
BLOCK = 1024 * 512
LIMIT = 4000000
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def require(ok, why):
    if not ok:
        raise ValueError(why)

def release(key, version):
    require(re.fullmatch(r'(?:ds|nm)[0-9]{6}', key) and re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version), 'Invalid release')
    return key.startswith('ds')

def safe(path):
    require(isinstance(path,str) and 0 < len(path) < 1024, 'Invalid length')
    for bit in path.split('/'):
        require(re.fullmatch(r'[A-Za-z0-9_][-A-Za-z0-9_.+ ()]{0,199}',bit)
                and not bit.endswith((' ','.')) and not re.fullmatch(r'CON|PRN|AUX|NUL|COM\d|LPT\d',bit.split('.')[0].rstrip().upper()), 'Unsafe file path')
    return path

def endpoint(key,v,path=None):
    on=release(key,v)
    if path is None:
        return (f'https://api.github.com/repos/OpenNeuroDatasets/{key}/git/trees/{v}?recursive=1'
                if on else f'https://data.nemar.org/{key}/v{v}/manifest.json')
    p=quote(safe(path))
    return (f'https://openneuro.org/crn/datasets/{key}/snapshots/{v}/files/'+p.replace('/',':')
            if on else f'https://data.nemar.org/{key}/v{v}/'+p)

def redirect(url,key,path):
    u=urlsplit(url)
    require(u.scheme=='https' and u.netloc=='s3.amazonaws.com' and not u.fragment
            and unquote(u.path)=='/openneuro.org/'+key+'/'+safe(path)
            and re.fullmatch(r'versionId=[A-Za-z0-9_.~%+-]+',u.query)
            and parse_qs(u.query).get('versionId')!=['null'], 'Unexpected snapshot redirect')
    return url

NEMAR_STORE='nemar.s3.us-east-2.amazonaws.com'

def nemar_redirect(url,key,path,spec):
    # Accept only the object that the verified manifest describes: this dataset, size and SHA-256.
    # Messages never include the address, because its query is a temporary signature.
    require(spec is not None and spec[1]=='sha256','Unexpected NEMAR redirect')
    size,_,digest=spec
    u=urlsplit(url or '')
    name=re.fullmatch(r'/'+re.escape(key)+r'/objects/SHA256E-s([0-9]+)--([a-f0-9]{64})((?:\.[A-Za-z0-9]+)*)',u.path)
    require(u.scheme=='https' and u.netloc==NEMAR_STORE and not u.fragment and name
            and name[1]==str(size) and name[2]==digest and safe(path).endswith(name[3])
            and {'x-amz-signature','signature'} & {q.lower() for q in parse_qs(u.query)}, 'Unexpected NEMAR redirect')
    return url

def direct(key,v,path=None,method='GET',spec=None):
    def request(url):
        return build_opener(NoRedirect()).open(Request(url,method=method,headers={'User-Agent':'EEG-Finder/1.0','Accept-Encoding':'identity'}),timeout=25)
    try:
        response=request(endpoint(key,v,path))
    except HTTPError as e:
        if not path or e.code not in (301,302,303,307,308):
            raise
        target=e.headers.get('Location')
        # One validated hop. A second redirect raises an error.
        response=request(redirect(target,key,path) if release(key,v) else nemar_redirect(target,key,path,spec))
    if response.status!=200 or response.headers.get_content_type()=='text/html':
        response.close()
        raise ValueError('Unexpected response')
    return response

def fetch(key,v,path=None,method='GET',spec=None):
    # Retry a transient connection once. Never follow arbitrary redirects.
    for attempt in range(2):
        try:
            return direct(key,v,path,method,spec)
        except (URLError,TimeoutError) as exc:
            if isinstance(exc,HTTPError) and exc.code not in (408,500,502,503,504):
                raise
            if method=='GET' and release(key,v) and path in ('dataset_description.json','participants.json'):
                # Same public snapshot, same expected Git blob hash.
                print('Retrying metadata via the official tagged OpenNeuro mirror.')
                response=build_opener(NoRedirect()).open(
                    f'https://raw.githubusercontent.com/OpenNeuroDatasets/{key}/{v}/{path}',timeout=25)
                if response.status!=200:
                    response.close()
                    raise ValueError('Mirror unavailable')
                return response
            if attempt:
                raise
            time.sleep(1)

def entries(key,v,data):
    on=release(key,v)
    if on:
        require(data.get('truncated') is False,'Incomplete tree')
        data=data['tree']
    files={}
    seen=set()
    for f in data:
        path=f['path']
        if on and f['type']=='tree':
            continue
        if path.startswith('.') or '/.' in path or path.split('/')[0] in ('sourcedata','code','sourcedata_raw'):
            continue
        safe(path)
        require(path.lower() not in seen,'Duplicate path')
        seen.add(path.lower())
        size=f['size']
        require(type(size)==int and size>=0,'Invalid size')
        if on:
            require(f['type']=='blob' and f['mode'] in ('100644','100755','120000'),'Unexpected object')
            alg,digest='git',f['sha']
            if f['mode']=='120000':
                size,alg=None,'annex'
        else:
            for field in ('bytes_url','url'):
                require(f[field]==endpoint(key,v,path),'Unexpected manifest URL')
            alg,digest=f['checksum_algorithm'],f['checksum']
            require(alg in ('git','sha256'),'Unknown checksum')
        require(re.fullmatch('[a-f0-9]{64}' if alg=='sha256' else '[a-f0-9]{40}',digest),'Bad digest')
        files[path]=[size,alg,digest]
    return files

def fingerprint(files):
    return hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':')).encode()).hexdigest()

def classify(path):
    root=path.split('/')[0]
    if root in ('derivatives','stimuli'):
        return root
    if root.startswith('sub-') or ('/' not in path and (path.endswith(('.json','.tsv','.tsv.gz')) or root in ('README','README.md','CHANGES','LICENSE'))):
        return 'core'
    return 'other'

def meta(files):
    return {p:d for p,d in files.items() if p in ('dataset_description.json','participants.json') and d[0] is not None and d[0]<=1000000}

TABLE='participants.tsv'

def table(r):
    if 'table' not in r:
        return {}
    size,alg,digest=r['table']
    require(type(size)==int and 0<size<=1000000 and alg in ('git','sha256')
            and re.fullmatch('[a-f0-9]{40}' if alg=='git' else '[a-f0-9]{64}',digest),
            'Invalid participant table proof')
    return {TABLE:r['table']}

def resolve(r):
    if r['mode']=='metadata':
        return {**r['meta'],**table(r)}
    k,v=r['id'],r['version']
    with fetch(k,v) as response:
        raw=response.read(LIMIT+1)
    require(len(raw)<=LIMIT,'Manifest too large')
    files=entries(k,v,json.loads(raw))
    require(fingerprint(files)==r['pin'],'Release inventory changed. Recheck the provider.')
    opt=table(r)
    if opt:
        require(files.get(TABLE)==opt[TABLE],'Participant table inventory changed')
    result={p:d for p,d in files.items() if classify(p) in ['core']+r['extras']
            and p.lower() not in (TABLE,TABLE+'.gz')}
    return {**result,**opt}

def folder(path):
    # Refuse symlinks and Windows junctions in the destination chain.
    for part in [*reversed(path.parents),path]:
        if not os.path.lexists(part):
            part.mkdir()
        require(part.is_dir() and not part.is_symlink() and not getattr(part.lstat(),'st_file_attributes',0)&1024,'Unsafe destination')

def hasher(size,alg):
    return hashlib.sha1(f'blob {size}\0'.encode()) if alg=='git' else hashlib.sha256()

def receipt_path(root,path):
    return root/'.eeg-finder'/ (hashlib.sha256(safe(path).encode()).hexdigest()+'.json')

def receipt_data(key,v,path,blob,size,digest):
    return dict(dataset=key,version=v,path=path,annex_blob=blob,bytes=size,local_sha256=digest)

def read_receipt(mark):
    require(mark.is_file() and not mark.is_symlink() and not getattr(mark.lstat(),'st_file_attributes',0)&1024
            and mark.stat().st_size<=4096,'Missing or unsafe local receipt')
    with mark.open('rb') as f:
        return json.loads(f.read(4097))

def commit_receipt(mark,data):
    # Publish the receipt first. After a crash an orphan can only be reused
    # if a fresh, complete transfer matches it exactly.
    if os.path.lexists(mark):
        require(read_receipt(mark)==data,'Local receipt conflict')
        return
    tmp=None
    try:
        with tempfile.NamedTemporaryFile(dir=mark.parent,delete=False) as f:
            tmp=Path(f.name)
            f.write(json.dumps(data,sort_keys=True).encode())
            f.flush()
            os.fsync(f.fileno())
        os.link(tmp,mark)
    finally:
        if tmp is not None:
            tmp.unlink(missing_ok=True)

def save(key,v,root,path,spec):
    target=root/safe(path)
    size,alg,digest=spec
    folder(target.parent)
    if alg=='annex':
        mark=receipt_path(root,path)
        folder(mark.parent)
    if os.path.lexists(target):
        require(not target.is_symlink() and target.is_file() and not getattr(target.lstat(),'st_file_attributes',0)&1024,'Unsafe file')
        if alg=='annex':
            receipt=read_receipt(mark)
            size=target.stat().st_size
            require(size>0 and isinstance(receipt,dict) and type(receipt.get('bytes'))==int
                    and receipt==receipt_data(key,v,path,digest,size,receipt.get('local_sha256')),
                    'Local receipt does not match this release and file')
            digest=receipt['local_sha256']
        require(target.stat().st_size==size,'Existing size differs. Use a new destination.')
        check=hasher(size,alg)
        with target.open('rb') as f:
            for block in iter(lambda:f.read(BLOCK),b''):
                check.update(block)
        require(check.hexdigest()==digest,'Existing file differs. Use a new destination.')
        return 'Verified existing against local receipt' if alg=='annex' else 'Verified existing'
    tmp=None
    try:
        with fetch(key,v,path,spec=spec) as response:
            length=response.headers.get('Content-Length')
            if alg=='annex':
                require(length and int(length)>0 and response.url.startswith('https://s3.amazonaws.com/'),'No versioned file length')
                size=int(length)
            require(not length or int(length)==size,'Size mismatch')
            if shutil.disk_usage(target.parent).free<size+16*1024*1024:
                raise OSError('Insufficient space for next file plus 16 MiB reserve')
            check=hasher(size,alg)
            with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as f:
                tmp=Path(f.name)
                total=0
                while True:
                    chunk=response.read(min(BLOCK,size-total+1))
                    if not chunk: break
                    total+=len(chunk)
                    require(total<=size,'Oversized response')
                    check.update(chunk)
                    f.write(chunk)
                require(total==size,'Incomplete file')
                if alg!='annex':
                    require(check.hexdigest()==digest,'Checksum mismatch')
                f.flush()
                os.fsync(f.fileno())
        if alg=='annex':
            commit_receipt(mark,receipt_data(key,v,path,digest,size,check.hexdigest()))
        os.link(tmp,target)  # atomic, exclusive creation, never replace an existing target
        return 'Saved (version and length checked; local SHA-256 recorded)' if alg=='annex' else 'Saved and verified'
    finally:
        if tmp is not None:
            tmp.unlink(missing_ok=True)

def run(plan,args=None):
    parser=argparse.ArgumentParser(description='Preview by default. --download requires interactive confirmation.')
    parser.add_argument('--download',action='store_true')
    parser.add_argument('--dest',type=Path,default=Path('eeg'))
    a=parser.parse_args(args)
    require(1<=len(plan)<=4 and len({r['id'] for r in plan})==len(plan),'Empty or duplicate plan')
    base=a.dest.expanduser().absolute()
    require('..' not in base.parts,'Use a destination without ..')
    print('DOWNLOAD PLAN' if a.download else 'DRY RUN. Nothing will be downloaded.')
    for r in plan:
        k,v=r['id'],r['version']
        release(k,v)
        require(r['mode'] in ('metadata','recordings') and set(r['extras'])<=set(r['available'])<=set(('derivatives','stimuli')),'Invalid options')
        require(not r['extras'] if r['mode']=='metadata' else r['raw'],'Unavailable mode')
        require('dataset_description.json' in r['meta'] and meta(r['meta'])==r['meta'],'Invalid metadata selection')
        print(k,'v'+v,r['mode'],*r['extras'],'->',base/k/('v'+v))
        print('  ', ', '.join(r['meta']) if r['mode']=='metadata' else 'BIDS subject folders + root metadata. May be large.')
        if table(r):
            print('   Includes public participants.tsv. May contain pseudonymized clinical data. Check provider terms.')
        if r['mode']=='recordings':
            size=r.get('estimate')
            print(f'   About {size/1e9:.1f} GB (catalog estimate). Check free space first.' if type(size)==int and size>=1e9 else f'   About {size/1e6:.0f} MB (catalog estimate). Check free space first.' if type(size)==int and size>0 else '   Size unknown. Check free space first.')
        if r['mode']=='recordings' and k.startswith('ds'):
            print('   Annex files: snapshot version and byte count only. Resume checks local SHA-256 receipts, not provider digests.')
    print('Use a private local directory. Existing files will never be overwritten.')
    if not a.download:
        print('No network or writes. Add --download to confirm.')
        return 0
    if input('Type DOWNLOAD to start: ').strip()!='DOWNLOAD':
        print('Cancelled.')
        return 2
    failures=0
    for r in plan:
        k,v=r['id'],r['version']
        try:
            files=resolve(r)
            conflicts=0
            for n,(path,spec) in enumerate(files.items(),1):
                print(f'{k} [{n}/{len(files)}] {path}',flush=True)
                root=base/k/('v'+v)
                existing=os.path.lexists(root/safe(path))
                try:
                    print(save(k,v,root,path,spec))
                except (ValueError,OSError) as error:
                    if not existing:
                        raise
                    conflicts+=1
                    print(k,path,'left untouched:',error,file=sys.stderr)
            if conflicts:
                failures+=1
                print(k,conflicts,'unresolved existing files',file=sys.stderr)
        except Exception as e:
            failures+=1
            print(k,'stopped:',e,file=sys.stderr)
    print(len(plan)-failures,'completed;',failures,'failed.')
    return int(bool(failures))

if __name__=='__main__':
    try:
        sys.exit(run(PLAN))
    except (EOFError,KeyboardInterrupt):
        sys.exit('Cancelled.')
    except Exception as error:
        sys.exit(str(error))

