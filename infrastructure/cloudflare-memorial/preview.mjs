import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const account='9799451d69b1b9eed3cd14e31d858f51',project='garhy-princess-amira-wedding';
const token=process.env.CLOUDFLARE_API_TOKEN;
assert.ok(token,'Existing Cloudflare deployment secret is unavailable');
const snapshot=join(process.env.RUNNER_TEMP,'garhy-princess-migration-canonical.json');
async function api(path,method='GET',body,allowMissing=false){
  const r=await fetch('https://api.cloudflare.com/client/v4'+path,{
    method,headers:{authorization:'Bearer '+token,...(body?{'content-type':'application/json'}:{})},
    ...(body?{body:JSON.stringify(body)}:{}),redirect:'error',signal:AbortSignal.timeout(20000)
  });
  const data=await r.json();
  if(allowMissing&&r.status===404)return null;
  if(!r.ok||data.success!==true)throw new Error('Cloudflare API failed: status='+r.status+' codes='+JSON.stringify(data.errors?.map(x=>x.code)||[]));
  return data.result;
}
const path='/accounts/'+account+'/pages/projects/'+project;
if(process.argv[2]==='preflight'){
  let verified;try{verified=await api('/user/tokens/verify')}catch{verified=await api('/accounts/'+account+'/tokens/verify')}
  assert.equal(verified.status,'active');
  if(verified.expires_on)assert.ok(Date.parse(verified.expires_on)>Date.now(),'Expired deployment credential');
  let resource=await api(path,'GET',undefined,true);
  if(!resource)resource=await api('/accounts/'+account+'/pages/projects','POST',{name:project,production_branch:'main'});
  assert.equal(resource.name,project);assert.equal(resource.production_branch,'main');
  await writeFile(snapshot,JSON.stringify({canonical:resource.canonical_deployment?.id||null}));
  console.log('Existing deployment credential active; exact target ready; no canonical production replacement.');
}else if(process.argv[2]==='verify'){
  const before=JSON.parse(await readFile(snapshot,'utf8'));
  const resource=await api(path);
  assert.equal(resource.canonical_deployment?.id||null,before.canonical,'Unexpected canonical production change');
  let deployment;
  for(let attempt=0;attempt<5;attempt++){
    const list=await api(path+'/deployments?env=preview&per_page=25');
    deployment=list.find(x=>x.environment==='preview'&&x.deployment_trigger?.metadata?.commit_hash===process.env.GITHUB_SHA);
    if(deployment)break;await new Promise(resolve=>setTimeout(resolve,5000));
  }
  assert.ok(deployment,'Exact candidate preview missing');assert.equal(deployment.latest_stage?.status,'success');
  const url=new URL(deployment.url);assert.ok(url.hostname.endsWith('.garhy-princess-amira-wedding.pages.dev'));
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,302);
  assert.ok((response.headers.get('location')||'').startsWith('https://garhy-tech.cloudflareaccess.com/cdn-cgi/access/login/'));
  console.log('Protected memorial preview: '+url.href);
  console.log('Source/build/anonymous Access checks passed; AI integration and positive cloud functionality remain unverified.');
}else throw new Error('Unknown phase');
