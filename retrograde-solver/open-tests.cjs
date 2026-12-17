'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const J=require('./engine.js'),H=require('./hullqin-open.js'),O=require('./research/hullqin/oracle.cjs');
let passed=0;
function check(name,fn){fn();passed++;console.log('PASS '+name);}
function solve(input){const {model,state}=J.scenario(input),s=new H.OpenSearch(model,state,input.round??0),deadline=Date.now()+10000;
  while(s.stats().status==='searching'&&Date.now()<deadline)s.step(25);
  assert.notEqual(s.stats().status,'searching','test search exceeded budget');return s;}
check('default layout matches the pinned website and contains 25 known pieces per side',()=>{
  assert.deepEqual(H.initial(),O.initial());const {model,state}=J.scenario(H.initial());
  assert(J.validDeployment(state.own));assert(H.isOpen(state));assert.equal(state.enemy.length,25);
  const mirrored=Array(60).fill(0);for(const t of state.enemy)mirrored[59-t.p]=J.kinds(t.d)[0]+1;
  assert(J.validDeployment(mirrored));
  const {state:dark,model:dm}=J.scenario(J.initialScenario());assert.throws(()=>new H.OpenSearch(dm,dark),/身份确定/);
});
let proof;
check('a nontrivial open endgame has a complete seven-ply certificate',()=>{
  const search=solve(H.example());proof=search.exportProof();const result=H.verify(proof);
  assert.equal(search.stats().status,'win');assert(result.valid);assert.equal(result.plies,7);
});
check('every state and every reply in the certificate matches the website module',()=>{
  const model=new J.Model(proof.enemyInventory);
  const signature=m=>m.from+':'+m.to;
  for(const n of proof.nodes){
    const state=n.descriptor.state,v=O.view(state);
    const moves=model.moves(state);
    assert.deepEqual(moves.map(signature).sort(),O.moves(v).map(signature).sort());
    for(const m of moves){
      const next=model.outcomes(state,m);assert.equal(next.length,1);
      const expected=O.apply(v,m),actual=O.occupied(O.view(next[0].state));
      assert.deepEqual(actual,O.occupied(expected));
      const terminal=model.describe({type:'state',state:next[0].state}).terminal;
      assert.equal(terminal,expected.win===1?1:expected.win===2?-1:0);
    }
  }
});
check('website limit accepts exactly enough time and rejects a too-long strategy',()=>{
  assert(H.verify(proof,1016).valid);assert.equal(H.verify(proof,1017).valid,false);
  const atCap=solve({...H.example(),round:1023});assert.equal(atCap.stats().status,'site-limit');
  assert.equal(atCap.stats().value,0);assert.throws(()=>atCap.exportProof());
  const nearCap=solve({...H.example(),round:1017});assert.equal(nearCap.stats().status,'site-limit');
  assert.equal(nearCap.completedHorizon,6);assert.equal(nearCap.stats().value,0);
});
check('a win on the final permitted move remains a win',()=>{
  const search=solve({round:1022,own:{B12:'flag',A1:'engineer'},enemy:[{at:'B1',kind:'flag'}]});
  const result=H.verify(search.exportProof());assert(result.valid);assert.equal(result.plies,1);
});
check('omitting an opponent reply, using wrong rules, or invalid round cannot certify a win',()=>{
  const bad=JSON.parse(JSON.stringify(proof)),fork=bad.nodes.find(n=>n.descriptor.type==='state'&&n.descriptor.state.turn===1&&n.edges.length>1);
  assert(fork);fork.edges.pop();assert.equal(H.verify(bad).valid,false);
  const wrong=JSON.parse(JSON.stringify(proof));wrong.site.maxPlies=9999;assert.equal(H.verify(wrong).valid,false);
  for(const r of [-1,1024,0.5,NaN])assert.throws(()=>new H.OpenSearch(J.scenario(H.example()).model,J.scenario(H.example()).state,r));
});
const report={passed,proof:H.verify(proof),checkedAt:new Date().toISOString()};
fs.writeFileSync('results/hullqin-open-validation.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
