#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),J=require('./engine.js');
const args=process.argv.slice(2);
function arg(name,fallback){const i=args.indexOf(name);return i<0?fallback:args[i+1];}
function write(file,data){fs.mkdirSync(path.dirname(path.resolve(file)),{recursive:true});const temp=file+'.tmp-'+process.pid;fs.writeFileSync(temp,JSON.stringify(data,null,2));fs.renameSync(temp,file);}
if(args.includes('--help')||!args.length){
  console.log(`军棋逆向求解器（确定性搜索，无训练）
  node cli.cjs --example hidden --out result.proof.json
  node cli.cjs --example dilemma
  node cli.cjs position.json --tablebase result.proof.json
  node cli.cjs --example full --formations
  node cli.cjs --verify result.proof.json
  node cli.cjs --example full --save-position initial.json
可选 --seconds N / --nodes N：到达资源预算后报告“尚未证明”；默认没有搜索上限。
--win：逐步加深，找到一套必胜策略就返回（完整开局默认采用）。
--status 文件：持续写入真实进度；--breadth：使用原来的广度展开算法。
--checkpoint 文件：每 30 秒保存深度进度与缓存，再次运行同一命令可续算。
两人暗棋，按对手知道我方身份的最不利信息模型求保证获胜策略。`);process.exit(0);
}
try {
  if(args.includes('--verify')){
    const result=J.verifyProof(JSON.parse(fs.readFileSync(arg('--verify'),'utf8')));console.log(JSON.stringify(result,null,2));process.exit(result.valid?0:1);
  }
  const example=arg('--example'),input=example?(example==='full'?J.initialScenario():J.EXAMPLES[example]):JSON.parse(fs.readFileSync(args[0],'utf8'));
  if(!input)throw Error('未知示例');
  if(args.includes('--save-position')){write(arg('--save-position'),input);console.log(arg('--save-position'));process.exit(0);}
  const {model,state}=J.scenario(input),formations=args.includes('--formations');
  const solver=formations?new J.FormationSearch(model,state):
    args.includes('--win')||(!args.includes('--breadth')&&J.validDeployment(state.own))?new J.WinSearch(model,state):new J.Retrograde(model,state);
  if(args.includes('--tablebase')){
    if(formations)throw Error('请先对单个阵法使用残局证明库');
    J.importProof(solver,JSON.parse(fs.readFileSync(arg('--tablebase'),'utf8')));
  }
  const checkpointPath=arg('--checkpoint'),checkpointKey=model.key(state);
  if(checkpointPath&&!(formations||solver instanceof J.WinSearch))throw Error('续算文件适用于逐步加深搜索');
  function saveCheckpoint(){
    if(!checkpointPath)return;
    const candidates=formations?solver.candidates.map(c=>c.solver):[solver];
    const cache=formations?solver.cache:solver.cache;
    write(checkpointPath,{version:1,ruleset:J.RULESET,formations,key:checkpointKey,inventory:model.inventory,
      iteration:formations?solver.iteration:0,seconds:solver.stats().seconds,
      candidates:candidates.map(s=>({horizon:s.horizon,completedHorizon:s.completedHorizon,visited:s.visited,expanded:s.expanded,hits:s.hits,edgeCount:s.edgeCount,proof:s.certificate?s.exportProof():undefined})),
      // Complete finite-depth refutations are safe to reuse. An interrupted
      // recursion is restarted at its current horizon, never recorded as done.
      failures:[...cache.entries].filter(([,v])=>Number.isFinite(v.failedThrough)).map(([k,v])=>[k,v.failedThrough])});
  }
  if(checkpointPath&&fs.existsSync(checkpointPath)){
    const saved=JSON.parse(fs.readFileSync(checkpointPath,'utf8'));
    if(saved.version!==1||saved.ruleset!==J.RULESET||saved.formations!==formations||saved.key!==checkpointKey||saved.inventory.join(',')!==model.inventory.join(','))throw Error('续算文件与当前局面或规则不一致');
    if(formations){solver.addUntil(saved.candidates.length-1);solver.iteration=saved.iteration;}
    const candidates=formations?solver.candidates.map(c=>c.solver):[solver];
    for(let i=0;i<candidates.length;i++){
      const s=candidates[i],data=saved.candidates[i];
      if(!Number.isInteger(data.horizon)||data.horizon<1||data.completedHorizon!==data.horizon-1)throw Error('续算深度无效');
      for(const field of ['horizon','completedHorizon','visited','expanded','hits','edgeCount'])s[field]=data[field];
      if(data.proof)J.importProof(s,data.proof);
    }
    const cache=solver.cache;
    for(const [key,depth] of saved.failures)if(Number.isInteger(depth)&&depth>=0)cache.set(key,{failedThrough:depth});
    solver.started-=saved.seconds*1000;
    console.log('已恢复续算文件：'+checkpointPath+'；未完成的深度从根继续搜索。');
  }
  const maxSeconds=Number(arg('--seconds',Infinity)),maxNodes=Number(arg('--nodes',Infinity));
  if(!(maxSeconds>0&&maxNodes>0))throw Error('资源预算必须大于零');
  let last=0,lastCheckpoint=Date.now(),interrupted=false;
  process.on('SIGINT',()=>{interrupted=true;});
  process.on('SIGTERM',()=>{interrupted=true;});
  async function run(){
    let stats;
    while(true){
      stats=solver.step(25);
      if(Date.now()-last>5000||stats.status!=='searching'){
        const progress={...stats,pid:process.pid,updatedAt:new Date().toISOString(),heapMB:Math.round(process.memoryUsage().heapUsed/1048576)};
        console.log(JSON.stringify(progress));if(arg('--status'))write(arg('--status'),progress);last=Date.now();
      }
      if(stats.status!=='searching'||stats.seconds>=maxSeconds||stats.nodes>=maxNodes||interrupted)break;
      if(checkpointPath&&Date.now()-lastCheckpoint>=30000){saveCheckpoint();lastCheckpoint=Date.now();}
      await new Promise(resolve=>setImmediate(resolve));
    }
    const proof=formations?solver.result?.proof:[1,-1].includes(stats.value)?solver.exportProof():null;
    saveCheckpoint();
    if(proof){
      const verification=J.verifyProof(proof);if(!verification.valid)throw Error(verification.error);
      if(arg('--out'))write(arg('--out'),proof);
      console.log(JSON.stringify({proof:verification,file:arg('--out',null),formation:formations?J.toScenario(model,solver.result.state):undefined}));
    }
    if(arg('--status'))write(arg('--status'),{...stats,pid:process.pid,running:false,updatedAt:new Date().toISOString(),proofFile:proof?arg('--out',null):null});
    if(stats.status==='searching'){console.log('尚未证明。停止计算不等于无解。');process.exitCode=3;}
  }
  run().catch(error=>{console.error(error.message);process.exitCode=1;});
}catch(error){console.error(error.message);process.exitCode=1;}
