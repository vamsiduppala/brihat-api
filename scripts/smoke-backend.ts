import assert from 'node:assert/strict';
process.env.AURA_NO_LISTEN='1';
process.env.AURA_DB_PATH=':memory:';
const {buildServer}=await import('../apps/api/src/server.js');
const app=buildServer();
const checks:Array<Record<string,unknown>>=[];
try{
  const address=await app.listen({host:'127.0.0.1',port:0});
  for(const endpoint of ['/health','/book','/book/search?topic=children/adoption_and_upbringing','/bphs/house-indications?house=8&sourceText=true']){
    const response=await fetch(address+endpoint);
    assert.equal(response.status,200,endpoint);
    const body=await response.json();
    if(endpoint.includes('house-indications')){
      assert.deepEqual(body.sourceAccess.chapters.map((x:{chapter:number})=>x.chapter),[11]);
      assert.ok(body.indications.length>0);
      assert.ok(body.sourcePassages.length>0);
    }
    checks.push({endpoint,status:response.status,passages:body.total??body.passageCount??body.sourcePassages?.length});
  }
  const answer=await fetch(address+'/ai/answer',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:'Quote chapter 83 from brihat'})});
  assert.equal(answer.status,200);
  const body=await answer.json();
  assert.equal(body.sourceMode,true);
  assert.equal(body.sources.total,body.sources.returned);
  checks.push({endpoint:'/ai/answer',status:answer.status,passages:body.sources.total,providerRequired:false});
  console.log(JSON.stringify({status:'passed',checks},null,2));
}finally{await app.close();}
