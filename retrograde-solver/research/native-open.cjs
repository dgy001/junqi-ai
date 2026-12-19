'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const J=require('../engine.js'),H=require('../hullqin-open.js');
function board(state){const b=state.own.slice();for(const t of state.enemy){if(J.popcount(t.d)!==1)throw Error('native solver requires known identities');if(t.p>=0)b[t.p]=-(J.kinds(t.d)[0]+1);}return b;}
function writeInput(input,file){const {model,state}=J.scenario(input);H.round(input.round??0);fs.writeFileSync(file,state.turn+'\n'+board(state).join(' ')+'\n');return {model,state};}
function convert(raw,input){
 if(raw.format!=='junqi-native-open-proof'||raw.version!==1||![0,1].includes(raw.target))throw Error('native proof format');
 const {model,state:initial}=J.scenario(input),result=raw.target===0?1:-1;
 const old=new Map(raw.nodes.map(n=>[n.id,n]));if(old.size!==raw.nodes.length||!old.has(raw.root))throw Error('native node IDs');
 const converted=new Map(),nodes=[];
 function stateOf(n){
  if(!Array.isArray(n.board)||n.board.length!==60||![0,1].includes(n.turn)||!Number.isInteger(n.depth)||n.depth<0||n.depth>1023)throw Error('native position format');
  const own=n.board.map(v=>v>0?v:0),enemy=[],remaining=model.inventory.slice();
  n.board.forEach((v,p)=>{if(!Number.isInteger(v)||v< -12||v>12)throw Error('invalid piece');if(v<0){const k=-v-1;remaining[k]--;enemy.push({p,d:J.bit(k)});}});
  remaining.forEach((count,k)=>{if(count<0)throw Error('created an enemy piece');for(let i=0;i<count;i++)enemy.push({p:-1,d:J.bit(k)});});
  const s=model.normalize({own,enemy,turn:n.turn,winner:null});if(!s)throw Error('invalid native state');return s;
 }
 const rootState=stateOf(old.get(raw.root));if(model.key(rootState)!==model.key(initial))throw Error('native certificate root differs from requested position');
 function visit(id){
  if(converted.has(id))return converted.get(id);const oldNode=old.get(id);if(!oldNode)throw Error('missing native child');
  const state=stateOf(oldNode),descriptor={type:'state',state},info=model.describe(descriptor);
  const n={id:nodes.length,descriptor,value:result,rank:info.terminal?0:2*oldNode.depth,edges:[]};nodes.push(n);converted.set(id,n.id);
  if(info.terminal){if(info.terminal!==result||oldNode.edges.length)throw Error('invalid native terminal');return n.id;}
  const seen=new Set(),legal=model.moves(state);
  for(const e of oldNode.edges){
   const signature=e.from+':'+e.to;if(seen.has(signature))throw Error('duplicate native edge');seen.add(signature);
   const move=legal.find(m=>m.from===e.from&&m.to===e.to);if(!move)throw Error('illegal native move');
   const out=model.outcomes(state,move);if(out.length!==1)throw Error('ambiguous native transition');
   const child=old.get(e.child);if(!child||child.depth>=oldNode.depth||model.key(stateOf(child))!==model.key(out[0].state))throw Error('native successor mismatch');
   const next=visit(e.child);
   if(state.turn===0){const action={id:nodes.length,descriptor:{type:'action',state,move},value:result,rank:2*oldNode.depth-1,edges:[{to:next,label:out[0].observation}]};nodes.push(action);n.edges.push({to:action.id,label:J.coordinate(move.from)+' → '+J.coordinate(move.to),move});}
   else n.edges.push({to:next,label:J.coordinate(move.from)+' → '+J.coordinate(move.to)+'｜'+out[0].observation,move});
  }
  return n.id;
 }
 const root=visit(raw.root);if(converted.size!==raw.nodes.length)throw Error('unreachable native proof nodes');
 const proof={format:'junqi-retrograde-proof',version:1,ruleset:J.RULESET,opponentInformation:'full-knowledge-of-our-pieces',enemyInventory:model.inventory,root,result,nodes,site:{id:H.SITE,round:input.round??0,maxPlies:H.MAX_PLIES,rule:1}};
 const verification=H.verify(proof);if(!verification.valid)throw Error(verification.error);return {proof,verification};
}
module.exports={board,writeInput,convert};
if(require.main===module){
 const args=process.argv.slice(2),arg=(k,f)=>{const i=args.indexOf(k);return i<0?f:args[i+1];};
 async function main(){
  const input=args[0]&&!args[0].startsWith('--')?JSON.parse(fs.readFileSync(args[0])):args.includes('--example')?H.example():H.initial();
  const prefix=path.resolve(arg('--prefix','results/native-open'));fs.mkdirSync(path.dirname(prefix),{recursive:true});writeInput(input,prefix+'.input');
  const nativeArgs=[path.join(__dirname,'board.dat'),prefix+'.input','--max-depth',String(Math.min(Number(arg('--depth',1023)),1023-(input.round??0))),'--target',arg('--target','0'),'--proof',prefix+'.native.json','--status',prefix+'.status.json','--cache-pow',arg('--cache-pow','20')];
  if(arg('--seconds'))nativeArgs.push('--seconds',arg('--seconds'));if(args.includes('--checkpoint'))nativeArgs.push('--checkpoint',prefix+'.cache');
  const child=cp.spawn(path.join(__dirname,'fast-open'),nativeArgs,{stdio:['ignore','pipe','inherit']});
  child.stdout.pipe(process.stdout);process.on('SIGINT',()=>child.kill('SIGINT'));process.on('SIGTERM',()=>child.kill('SIGTERM'));
  const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});
  const status=JSON.parse(fs.readFileSync(prefix+'.status.json'));let verification=null;
  if(code===0&&status.proven){const converted=convert(JSON.parse(fs.readFileSync(prefix+'.native.json')),input);verification=converted.verification;fs.writeFileSync(prefix+'.proof.json',JSON.stringify(converted.proof));}
  const report={...status,verification,input,scope:'给定双方布阵的有限步数强制获胜搜索；不是通用阵法证明',checkedAt:new Date().toISOString()};
  fs.writeFileSync(prefix+'.report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({prefix,...status,verification}));process.exitCode=code??1;
 }
 main().catch(e=>{console.error(e.stack);process.exitCode=1;});
}
