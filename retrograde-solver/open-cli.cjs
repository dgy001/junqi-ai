'use strict';
const fs=require('node:fs'),path=require('node:path'),J=require('./engine.js'),H=require('./hullqin-open.js');
const args=process.argv.slice(2),arg=(name,fallback)=>{const i=args.indexOf(name);return i<0?fallback:args[i+1];};
function write(file,data){fs.mkdirSync(path.dirname(path.resolve(file)),{recursive:true});fs.writeFileSync(file,JSON.stringify(data,null,2));}
async function main(){
  if(args.includes('--help')){console.log('node open-cli.cjs [position.json | --example] [--seconds 10] [--nodes N] [--out proof.json] [--report status.json]\n默认：网站初始明棋布阵，双方身份全部已知。--example：司令与工兵残局。\n--verify proof.json：检查全部应对和网站 1023 步限制。局面 round 表示双方已走总步数。');return;}
  if(args.includes('--verify')){const result=H.verify(JSON.parse(fs.readFileSync(arg('--verify'))));console.log(JSON.stringify(result,null,2));process.exitCode=result.valid?0:1;return;}
  const file=args[0]&&!args[0].startsWith('--')?args[0]:null;
  const input=file?JSON.parse(fs.readFileSync(file)):args.includes('--example')?H.example():H.initial();
  const {model,state}=J.scenario(input),solver=new H.OpenSearch(model,state,input.round??0);
  const seconds=Number(arg('--seconds',10)),nodes=Number(arg('--nodes',Infinity));
  if(!(seconds>0&&nodes>0))throw Error('计算预算必须大于零');
  let interrupted=false;process.on('SIGINT',()=>{interrupted=true;});process.on('SIGTERM',()=>{interrupted=true;});
  let stats,last=Date.now();
  do{stats=solver.step(25);if(Date.now()-last>5000){console.log(JSON.stringify(stats));last=Date.now();}
    if(stats.status!=='searching'||stats.seconds>=seconds||stats.nodes>=nodes||interrupted)break;
    await new Promise(resolve=>setImmediate(resolve));
  }while(true);
  let verification=null;
  if(solver.certificate){const proof=solver.exportProof();verification=H.verify(proof);if(!verification.valid)throw Error(verification.error);if(arg('--out'))write(arg('--out'),proof);}
  const result={name:input.name,mode:'双人布局明棋',ruleset:J.RULESET,...stats,verification,
    conclusion:verification?(stats.value===1?'当前局面已证明我方必胜':'当前局面已证明对方可强制获胜'):
      stats.status==='site-limit'?'网站剩余步数内未找到强制胜负证明；不是自动和棋判定':'预算内尚未证明，不能据此判胜负',
    scope:'针对给定双方局面；不构成对所有敌方布阵的通用必胜证明',computedAt:new Date().toISOString()};
  if(arg('--report'))write(arg('--report'),result);console.log(JSON.stringify(result,null,2));
  if(!verification)process.exitCode=3;
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
