"""Offline tests for the download script. Run: python -m unittest test_eeg_plan -v"""
import contextlib,hashlib,io,tempfile,unittest
from email.message import Message
from pathlib import Path
from unittest import mock
from urllib.error import HTTPError
import eeg_plan as P
KEY,VERSION='nm001001','1.0.3'
PATH='sub-01/eeg/sub-01_task-clinical_eeg.eeg'
BODY=b'synthetic signal bytes '*400
DIGEST=hashlib.sha256(BODY).hexdigest()
SPEC=[len(BODY),'sha256',DIGEST]
SECRET='TOPSECRETSIGNATURE'
QUERY='?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=3600&X-Amz-Signature='+SECRET
OBJECT=f'/{KEY}/objects/SHA256E-s{len(BODY)}--{DIGEST}.eeg'
GOOD='https://'+P.NEMAR_STORE+OBJECT+QUERY
class Reply(io.BytesIO):
 def __init__(self,body,url,kind='application/octet-stream',length=None):
  super().__init__(body);self.status=200;self.url=url;self.headers=Message();self.headers['Content-Type']=kind;self.headers['Content-Length']=str(len(body) if length is None else length)
class Net:
 """Stands in for the network below direct(), so redirects, checks and saving all run."""
 def __init__(self,location=GOOD,body=BODY,second=None,length=None):self.location,self.body,self.second,self.length,self.seen=location,body,second,length,[]
 def open(self,request,timeout=None):
  url=request.full_url;self.seen.append(url)
  def error(code,location=None):
   h=Message()
   if location:h['Location']=location
   raise HTTPError(url,code,'Found' if code==302 else 'Forbidden',h,io.BytesIO())
  if url==P.endpoint(KEY,VERSION,PATH):error(302,self.location)
  if self.second:error(*self.second)
  return Reply(self.body,url,length=self.length)
class NemarRedirect(unittest.TestCase):
 def save(self,net,spec=SPEC):
  with tempfile.TemporaryDirectory() as d,mock.patch.object(P,'build_opener',lambda *a:net):
   root=Path(d).resolve()/'out';message=P.save(KEY,VERSION,root,PATH,spec)
   self.assertEqual((root/PATH).read_bytes(),BODY);return message
 def refuse(self,net,error=ValueError,spec=SPEC):
  with tempfile.TemporaryDirectory() as d,mock.patch.object(P,'build_opener',lambda *a:net):
   root=Path(d).resolve()/'out'
   with self.assertRaises(error) as caught:P.save(KEY,VERSION,root,PATH,spec)
   self.assertEqual([x for x in root.rglob('*') if x.is_file()],[])
  self.assertNotIn(SECRET,str(caught.exception))
 def test_signed_recording_is_saved_and_verified(self):
  net=Net();self.assertEqual(self.save(net),'Saved and verified')
  self.assertEqual(net.seen,[P.endpoint(KEY,VERSION,PATH),GOOD])
 def test_reported_object_name(self):
  digest='bd0d6829ba6bc1f28a4e299c8fe98e1f31257de13ce2c2f61fabc98d8962f299'
  url=f'https://{P.NEMAR_STORE}/{KEY}/objects/SHA256E-s676000--{digest}.eeg{QUERY}'
  self.assertEqual(P.nemar_redirect(url,KEY,PATH,[676000,'sha256',digest]),url)
 def test_other_addresses_are_refused_before_any_request(self):
  h=P.NEMAR_STORE
  for why,url in {
   'http':GOOD.replace('https:','http:'),'other host':GOOD.replace(h,'example.com'),
   'host suffix':GOOD.replace(h,h+'.example.com'),'other bucket':GOOD.replace('nemar.s3','other.s3'),
   'other region':GOOD.replace('us-east-2','us-east-1'),'user info':GOOD.replace(h,'user@'+h),'port':GOOD.replace(h,h+':444'),
   'other dataset':GOOD.replace('/nm001001/','/nm001002/'),'other digest':GOOD.replace(DIGEST,'0'*64),
   'other size':GOOD.replace(f's{len(BODY)}--',f's{len(BODY)+1}--'),'padded size':GOOD.replace(f's{len(BODY)}--',f's0{len(BODY)}--'),
   'other extension':GOOD.replace('.eeg?','.exe?'),'extra path':GOOD.replace('/objects/','/objects/x/'),'traversal':GOOD.replace('/objects/','/../nm001001/objects/'),
   'encoded path':GOOD.replace('/objects/','/%6fbjects/'),'fragment':GOOD+'#x','unsigned':'https://'+h+OBJECT,'missing':None}.items():
   with self.subTest(why):
    net=Net(url);self.refuse(net);self.assertEqual(len(net.seen),1)
 def test_second_redirect_is_refused(self):
  net=Net(second=(302,'https://example.com/file'));self.refuse(net,HTTPError);self.assertEqual(len(net.seen),2)
 def test_expired_signature_fails_without_a_file(self):self.refuse(Net(second=(403,)),HTTPError)
 def test_changed_bytes_are_refused(self):self.refuse(Net(body=b'X'+BODY[1:]))
 def test_wrong_length_is_refused(self):
  self.refuse(Net(length=len(BODY)+1));self.refuse(Net(body=BODY[:-1],length=len(BODY)))
 def test_small_git_files_may_not_redirect(self):self.refuse(Net(),spec=[len(BODY),'git','a'*40])
 def test_metadata_requests_may_not_redirect(self):
  with mock.patch.object(P,'build_opener',lambda *a:Net()),self.assertRaises(ValueError):P.fetch(KEY,VERSION,PATH)
 def test_signature_is_never_printed(self):
  plan=dict(id=KEY,version=VERSION,mode='recordings',extras=[],available=[],raw=True,meta={'dataset_description.json':[2,'git','a'*40]},pin='')
  for location,second in((GOOD,None),(GOOD.replace('/nm001001/','/nm001002/'),None),(GOOD,(403,)),(GOOD,(302,GOOD))):
   out=io.StringIO()
   with tempfile.TemporaryDirectory() as d,mock.patch.object(P,'build_opener',lambda *a:Net(location,second=second)),mock.patch.object(P,'resolve',lambda r:{PATH:SPEC}),mock.patch('builtins.input',lambda *_:'DOWNLOAD'),contextlib.redirect_stdout(out),contextlib.redirect_stderr(out):
    code=P.run([plan],['--download','--dest',str(Path(d).resolve()/'out')])
   self.assertEqual(code,0 if location==GOOD and not second else 1)
   self.assertNotIn(SECRET,out.getvalue());self.assertNotIn('amazonaws',out.getvalue())
class OpenNeuroRedirect(unittest.TestCase):
 path='sub-01/eeg/sub-01_eeg.set'
 def test_versioned_address_still_works(self):
  url='https://s3.amazonaws.com/openneuro.org/ds003195/'+self.path+'?versionId=abc123';self.assertEqual(P.redirect(url,'ds003195',self.path),url)
 def test_nemar_storage_is_refused_for_openneuro(self):
  with self.assertRaises(ValueError):P.redirect(GOOD,'ds003195',self.path)
if __name__=='__main__':unittest.main()
