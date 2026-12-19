'use strict';
// Local native search service. Jobs survive page reloads; only explicit controls
// stop their processes. Every accepted result passes the original JS checker.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const J=require('./engine.js'),H=require('./hullqin-open.js'),N=require('./research/native-open.cjs');
const ROOT=__dirname,manifest=path.join(ROOT,'results/live-search.json'),port=Number(process.env.JUNQI_PORT||8769);
function hasNative() {
 try {
  fs.accessSync(path.join(ROOT,'research/fast-open'), fs.constants.X_OK);
  fs.accessSync(path.join(ROOT,'research/board.dat'), fs.constants.R_OK);
  return true;
 } catch { return false; }
}
let job=null,children=new Map(),closing=false,proofMemory=null;
function save(){if(!job)return;try{fs.writeFileSync(manifest+'.tmp',JSON.stringify(job,null,2));fs.renameSync(manifest+'.tmp',manifest);job.storageWarning=null;}catch(e){job.storageWarning='进度保存失败，计算继续：'+e.message;try{fs.unlinkSync(manifest+'.tmp');}catch{}}}
function snapshot(){if(!hasNative())return {available:false,job:null};if(!job)return {available:true,job:null};const stats=Object.values(job.branches);
 return {available:true,job:{id:job.id,input:job.input,phase:job.phase,error:job.error,storageWarning:job.storageWarning,hasProof:!!job.proofFile||!!proofMemory,verification:job.verification,
  stats:{status:'searching',nodes:stats.reduce((n,s)=>n+(s.nodes||0),0),expanded:stats.reduce((n,s)=>n+(s.expanded||0),0),seconds:Math.max(0,...stats.map(s=>s.seconds||0)),
   horizon:Math.min(...stats.map(s=>s.horizon||0)),completedHorizon:Math.min(...stats.map(s=>s.completedHorizon??-1)),branches:stats}}};}
function launch(){
 job.phase='running';job.error=null;save();
 for(const target of [0,1]){
  const prefix=path.join(ROOT,'results/live',job.id+'-'+target);N.writeInput(job.input,prefix+'.input');
  const args=[path.join(ROOT,'research/board.dat'),prefix+'.input','--target',String(target),'--max-depth',String(1023-(job.input.round??0)),
   '--cache-pow','20','--checkpoint',prefix+'.cache','--status',prefix+'.status.json','--proof',prefix+'.native.json'];
  const child=cp.spawn(path.join(ROOT,'research/fast-open'),args,{stdio:['ignore','pipe','pipe']});children.set(target,child);
  const thisJob=job.id;let buffer='',errors='';
  child.stdout.on('data',chunk=>{buffer+=chunk;let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end);buffer=buffer.slice(end+1);try{const stats=JSON.parse(line);if(job.id===thisJob){job.branches[target]=stats;save();}}catch(e){job.error='进度读取失败：'+e.message;}}});
  child.stderr.on('data',chunk=>{errors=(errors+chunk).slice(-10000);});
  child.on('error',e=>{job.phase='error';job.error=e.message;save();});
  child.on('close',code=>{
   children.delete(target);if(job.id!==thisJob)return;
   try{
    if(code===0&&fs.existsSync(prefix+'.native.json')){
     const checked=N.convert(JSON.parse(fs.readFileSync(prefix+'.native.json')),job.input);
     proofMemory=checked.proof;job.verification=checked.verification;job.phase='complete';
     try{job.proofFile=prefix+'.proof.json';fs.writeFileSync(job.proofFile,JSON.stringify(proofMemory));}catch(e){job.proofFile=null;job.storageWarning='证明已复核，文件保存失败：'+e.message;}
     for(const other of children.values())other.kill('SIGTERM');
    }else if(code!==3&&job.phase!=='complete'){job.phase='error';job.error=errors||'搜索进程异常退出：'+code;for(const other of children.values())other.kill('SIGTERM');}
    else if(!children.size&&job.phase==='pausing')job.phase='paused';
    else if(!children.size&&job.phase==='stopping')job.phase='stopped';
    else if(!children.size&&job.phase==='running')job.phase='bounded';
    save();
   }catch(e){job.phase='error';job.error=e.message;for(const other of children.values())other.kill('SIGTERM');save();}
  });
 }
}
function begin(input){
 if(!hasNative())throw Error('先运行 sh build-native.sh 编译本机求解器');
 if(children.size)throw Error('已有计算在运行，请暂停或停止后再切换局面');
 const {state}=J.scenario(input);if(!H.isOpen(state))throw Error('本机持续搜索仅用于双方身份公开的布局明棋');H.round(input.round??0);
 const id=crypto.createHash('sha256').update(JSON.stringify({b:N.board(state),turn:state.turn,round:input.round??0})).digest('hex').slice(0,20);
 fs.mkdirSync(path.join(ROOT,'results/live'),{recursive:true});
 proofMemory=null;job={id,input,phase:'running',branches:{0:{target:0,nodes:0,expanded:0,horizon:0,completedHorizon:-1},1:{target:1,nodes:0,expanded:0,horizon:0,completedHorizon:-1}},startedAt:new Date().toISOString()};launch();
}
function halt(pause){if(job&&children.size){job.phase=pause?'pausing':'stopping';save();for(const child of children.values())child.kill('SIGTERM');}else if(job&&job.phase==='paused'&&!pause){job.phase='stopped';save();}}
function json(res,data,code=200){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  if(url.pathname==='/results/open-campaign.json'&&!fs.existsSync(path.join(ROOT,'results/open-campaign.json')))return json(res,null);
  if(url.pathname.startsWith('/api/')){
   if(req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))return json(res,{error:'Origin not allowed'},403);
   if(req.method==='GET'&&url.pathname==='/api/status')return json(res,snapshot());
   if(req.method==='GET'&&url.pathname==='/api/proof'){if(proofMemory)return json(res,proofMemory);if(!job?.proofFile)return json(res,{error:'尚无已验证证明'},404);return json(res,JSON.parse(fs.readFileSync(job.proofFile)));}
   if(req.method!=='POST')return json(res,{error:'Unknown endpoint'},404);
   let body='';for await(const chunk of req){body+=chunk;if(body.length>100000)throw Error('局面输入过大');}
   const data=body?JSON.parse(body):{};
   if(url.pathname==='/api/start')begin(data.position);
   else if(url.pathname==='/api/pause')halt(true);
   else if(url.pathname==='/api/stop')halt(false);
   else if(url.pathname==='/api/resume'){if(!job||children.size)throw Error('没有可恢复的已暂停任务');launch();}
   else return json(res,{error:'Unknown endpoint'},404);
   return json(res,snapshot());
  }
  if(!['GET','HEAD'].includes(req.method))return json(res,{error:'Method not allowed'},405);
  const file=path.resolve(ROOT,'.'+decodeURIComponent(url.pathname==='/'?'/军棋逆向求解.html':url.pathname));
  if(!file.startsWith(ROOT+path.sep))return json(res,{error:'Not found'},404);
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png'};
  if(!fs.existsSync(file)||!fs.statSync(file).isFile())return json(res,{error:'Not found'},404);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
 }catch(e){json(res,{error:e.message},400);}
});
server.listen(port,'127.0.0.1',()=>{
 console.log('Junqi native service: http://127.0.0.1:'+port);
 if(fs.existsSync(manifest)){job=JSON.parse(fs.readFileSync(manifest));if(['running','pausing','stopping'].includes(job.phase))job.phase='paused';if(hasNative()&&process.argv.includes('--resume')&&job.phase==='paused')launch();}
});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{if(closing)return;closing=true;halt(true);server.close();const timer=setInterval(()=>{if(!children.size){clearInterval(timer);process.exit(0);}},100);});
