'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),J=require('./engine.js');
let count=0;function check(name,fn){fn();count++;console.log('PASS '+name);}
function solve(input){const {model,state}=J.scenario(input),solver=new J.Retrograde(model,state),end=Date.now()+10000;
 while(!solver.stats().value&&Date.now()<end)solver.step(25);
 assert.notEqual(solver.stats().value,0,'小规模回归局面应完成求解');return solver;}
check('railway turns are available to engineers, camps are protected, HQ is immobile',()=>{
 const board=Array(60).fill(0);board[J.parseCoordinate('A2')]=1;
 assert(J.movement(J.parseCoordinate('A2'),J.ENGINEER,board,1).includes(J.parseCoordinate('E7')));
 assert(!J.movement(J.parseCoordinate('A2'),J.MARSHAL,board,1).includes(J.parseCoordinate('E7')));
 board[J.parseCoordinate('B3')]=2;
 assert(!J.movement(J.parseCoordinate('A2'),J.MARSHAL,board,1).includes(J.parseCoordinate('B3')));
 assert.deepEqual(J.movement(J.parseCoordinate('B1'),J.ENGINEER,board,1),[]);
 assert.deepEqual(J.movement(J.parseCoordinate('A2'),J.MINE,board,1),[]);
});
check('standard camps are off railway and separated from headquarters by a station',()=>{
 assert.deepEqual([...J.CAMPS].map(J.coordinate),['B3','D3','C4','B5','D5','B8','D8','C9','B10','D10']);
 assert([...J.CAMPS].every(p=>J.rails[p].size===0));
 const board=Array(60).fill(0);board[J.parseCoordinate('B3')]=1;
 const dest=J.movement(J.parseCoordinate('B3'),J.MARSHAL,board,1);
 assert(dest.includes(J.parseCoordinate('B2')));assert(!dest.includes(J.parseCoordinate('B1')));
 assert(!J.roads[J.parseCoordinate('B3')].has(J.parseCoordinate('B1')));
 assert(J.roads[J.parseCoordinate('B2')].has(J.parseCoordinate('B1')));
});
check('old board certificates cannot be reused under corrected rules',()=>{
 const old=JSON.parse(fs.readFileSync(path.join(__dirname,'examples','depth-first-win.proof.json'),'utf8'));
 assert.equal(J.verifyProof(old).valid,false);
});
check('combat preserves mines, allows engineer defusal and bomb mutual destruction',()=>{
 assert.deepEqual(J.combat(J.MARSHAL,J.MINE),{a:true,d:false,flag:false});
 assert.deepEqual(J.combat(J.ENGINEER,J.MINE),{a:false,d:true,flag:false});
 assert.deepEqual(J.combat(J.BOMB,J.MINE),{a:true,d:true,flag:false});
 assert.deepEqual(J.combat(J.BOMB,J.FLAG),{a:true,d:true,flag:true});
});
check('simultaneous immobility convention is explicit and checked in certificates',()=>{
 const {model,state}=J.scenario({own:{B12:'flag'},enemy:[{at:'B1',kind:'flag'}]});
 assert.equal(model.describe({type:'state',state}).terminal,-1);
 assert.equal(model.describe({type:'state',state},true).terminal,2);
 const p={format:'junqi-retrograde-proof',version:1,ruleset:J.RULESET,opponentInformation:'full-knowledge-of-our-pieces',enemyInventory:model.inventory,root:0,result:-1,nodes:[{id:0,descriptor:{type:'state',state},value:-1,rank:0,edges:[]}]};
 assert(J.verifyProof(p).valid);p.terminalConvention='both-immobile-draw';assert(!J.verifyProof(p).valid);
});
check('global inventory matching rejects Hall contradictions',()=>{
 const m=new J.Model({flag:1,engineer:1,platoon:1,company:1,battalion:1,mine:1});
 const a=J.bit(1)|J.bit(2),b=J.bit(3)|J.bit(4)|J.bit(11);
 assert.equal(m.reduce([J.bit(0),a,a,a,b,b]),null);
});
let winning;
check('a hidden-position win yields a complete verifiable observation policy',()=>{
 winning=solve(J.EXAMPLES.hidden);assert.equal(winning.stats().value,1);
 const p=winning.exportProof();assert.equal(J.verifyProof(p).valid,true);
 fs.mkdirSync(path.join(__dirname,'examples'),{recursive:true});
 fs.writeFileSync(path.join(__dirname,'examples','hidden-win.proof.json'),JSON.stringify(p,null,2));
});
check('knowing each hidden assignment separately must not produce a fused hidden-information strategy',()=>{
 assert.equal(solve(J.EXAMPLES.dilemma).stats().value,-1);
 for(const left of ['flag','mine']){
   const input=JSON.parse(JSON.stringify(J.EXAMPLES.dilemma));input.enemy[0].types=[left];input.enemy[1].types=[left==='flag'?'mine':'flag'];
   assert.equal(solve(input).stats().value,1);
 }
});
check('marshal death branches on the actually observed flag location',()=>{
 const {model,state}=J.scenario(J.EXAMPLES.reveal);
 const outcomes=model.outcomes(state,{from:J.parseCoordinate('A3'),to:J.parseCoordinate('A2')});
 assert.equal(outcomes.length,2);
 assert(outcomes.every(o=>o.observation.includes('亮旗')));
 assert(outcomes.every(o=>o.state.enemy.filter(t=>t.p>=0&&(t.d&1)).length===1));
});
check('proof checker rejects an omitted opponent response',()=>{
 const p=JSON.parse(JSON.stringify(winning.exportProof()));
 const node=p.nodes.find(n=>n.edges.length>1);assert(node);node.edges.pop();
 assert.equal(J.verifyProof(p).valid,false);
});
check('proof checker rejects a fabricated terminal flag',()=>{
 const p=JSON.parse(JSON.stringify(winning.exportProof()));const root=p.nodes.find(n=>n.id===p.root);
 root.descriptor.state.winner=0;root.edges=[];root.rank=0;
 assert.equal(J.verifyProof(p).valid,false);
});
check('validated tablebase entries resolve the same root without forward expansion',()=>{
 const {model,state}=J.scenario(J.EXAMPLES.hidden),solver=new J.Retrograde(model,state);
 J.importProof(solver,winning.exportProof());assert.equal(solver.stats().value,1);assert.equal(solver.stats().expanded,0);
 assert(J.verifyProof(solver.exportProof()).valid);
});
check('unreachable forged entries cannot enter the tablebase with a valid proof',()=>{
 const p=JSON.parse(JSON.stringify(winning.exportProof()));
 const {model,state}=J.scenario(J.EXAMPLES.dilemma),solver=new J.Retrograde(model,state);
 p.nodes.push({id:Math.max(...p.nodes.map(n=>n.id))+1,descriptor:{type:'state',state},value:1,rank:0,edges:[]});
 assert.equal(J.verifyProof(p).valid,false);
 assert.throws(()=>J.importProof(solver,p));assert.equal(solver.stats().value,0);
});
check('fully explored nonterminal cycles are draws, unexplored nodes remain unknown',()=>{
 const model={descriptorKey:d=>d.state.name,terminal:()=>0,
   describe:d=>({controller:d.state.turn,terminal:0,edges:[{label:'cycle',descriptor:{type:'state',state:{name:d.state.name==='a'?'b':'a',turn:1-d.state.turn}}}]})};
 const solver=new J.Retrograde(model,{name:'a',turn:0});assert.equal(solver.stats().value,0);solver.step(100);assert.equal(solver.stats().value,2);
});
check('full deployments are legal and enumeration is deterministic without duplicate ranks',()=>{
 const initial=J.initialScenario(),{state}=J.scenario(initial);assert.equal(state.enemy.length,25);assert(J.validDeployment(state.own));
 const iterator=J.deployments(state.own),a=iterator.next().value,b=iterator.next().value;
 assert(J.validDeployment(a));assert(J.validDeployment(b));assert.notDeepEqual(a,b);
 assert.deepEqual(b,J.deployments(state.own).next().done?null:(()=>{const g=J.deployments(state.own);g.next();return g.next().value;})());
});
check('depth-first search proves the same examples with one own choice and full adversarial coverage',()=>{
 for(const input of Object.values(J.EXAMPLES)) {
   const {model,state}=J.scenario(input),solver=new J.WinSearch(model,state),until=Date.now()+1000;
   while(!solver.stats().value&&Date.now()<until)solver.step(10);
   assert.equal(solver.stats().value,solve(input).stats().value);
   assert(J.verifyProof(solver.exportProof()).valid);
 }
 const {model,state}=J.scenario(J.EXAMPLES.hidden),solver=new J.WinSearch(model,state,new J.SearchCache(1));
 while(!solver.stats().value)solver.step(10);
 assert.equal(solver.stats().value,1);assert(J.verifyProof(solver.exportProof()).valid);
});
check('a completed shallow search never labels the unfinished full game a loss',()=>{
 const {model,state}=J.scenario(J.initialScenario()),solver=new J.WinSearch(model,state);
 while(solver.completedHorizon<2)solver.step(5,1);
 assert.equal(solver.stats().value,0);assert.equal(solver.stats().status,'searching');assert.equal(solver.horizon,3);
});
check('depth-first search can use a verified tablebase',()=>{
 const {model,state}=J.scenario(J.EXAMPLES.hidden),solver=new J.WinSearch(model,state);
 J.importProof(solver,winning.exportProof());solver.step(10);
 assert.equal(solver.stats().value,1);assert.equal(solver.expanded,0);assert(J.verifyProof(solver.exportProof()).valid);
});
for(const [name,input] of Object.entries({...J.EXAMPLES,full:J.initialScenario()}))fs.writeFileSync(path.join(__dirname,'examples',name+'.json'),JSON.stringify(input,null,2));
console.log(JSON.stringify({passed:count,hidden:winning.stats(),proof:J.verifyProof(winning.exportProof())},null,2));
