'use strict';
const $=id=>document.getElementById(id), names=['炸弹','军旗','工兵','排长','连长','营长','团长','旅长','师长','军长','司令','地雷'];
const camps=new Set([11,13,17,21,23,36,38,42,46,48]),hq=new Set([1,3,56,58]);
let game=null, selected=-1,busy=false,geometry=[],records=[],freshLayout='',cells=new Map();
function coord(s){return 'ABCDE'[s%5]+(Math.floor(s/5)+1)}
function localStorageSave(){try{sessionStorage.setItem('open-junqi',JSON.stringify({id:game.id,own:freshLayout,records,version:$('version').value,side:$('side').value,ownStyle:$('own').value,style:$('style').value,ms:$('time').value}));}catch{}}
async function api(data,onProgress){
 const headers={'Content-Type':'application/json'};
 if(onProgress)headers.Accept='application/x-ndjson';
 const r=await fetch('/api/game',{method:'POST',headers,body:JSON.stringify(data)});
 if(!r.headers.get('Content-Type')?.includes('application/x-ndjson')){
   const v=await r.json();if(!r.ok)throw Error(v.error||'连接失败');return v;
 }
 const reader=r.body.pipeThrough(new TextDecoderStream()).getReader();let pending='',doneState;
 while(true){
   const {value,done}=await reader.read();if(done)break;
   pending+=value;let at;
   while((at=pending.indexOf('\n'))>=0){
     const event=JSON.parse(pending.slice(0,at));pending=pending.slice(at+1);
     if(event.error)throw Error(event.error);
     if(event.update)onProgress(event.update);
     if(event.final)doneState=event.final;
   }
 }
 if(!doneState)throw Error('本机分析连接中断，请刷新恢复棋局。');
 return doneState;
}
function showError(e){$('error').textContent=e.message}
function setupCode(s){const i=game.human?59-s:s;if(i>=30)return camps.has(s)?0:99;const c=freshLayout[i];return c==='.'?0:(game.human?-1:1)*(c.charCodeAt(0)-64)}
function locOK(c,i){return (c!=='B'||[1,3].includes(i))&&(c!=='L'||i<10)&&(c!=='A'||i<25)}
function field(){
 const panel=$('board');panel.replaceChildren();cells=new Map();
 for(let row=0;row<12;row++)for(let col=0;col<5;col++){
   const sq=game.human?row*5+4-col:(11-row)*5+col;
   const v=game.phase==='setup'?setupCode(sq):game.board[sq];
   const b=document.createElement('button');b.type='button';b.className='cell';
   b.style.gridRow=String(row+1+(row>=6?1:0));b.style.gridColumn=String(col+1);b.dataset.square=sq;
   const span=document.createElement('span');let label='';
   if(v===99){span.className='tile back';span.textContent='暗置';label='未亮棋'}
   else if(v){span.className='tile '+(v>0?'r':'b');span.textContent=names[Math.abs(v)-1];label=(v>0?'红':'蓝')+span.textContent}
   else if(camps.has(sq)||hq.has(sq)){span.className='special'+(hq.has(sq)?' hq':'');span.textContent=hq.has(sq)?'大本营':'行营';label=span.textContent}
   else{span.className='station';label='空站'}
   b.setAttribute('aria-label',coord(sq)+' '+label);
   if(sq===selected)b.classList.add('sel');
   if(game.phase==='play'&&selected>=0&&game.legal.includes(selected*60+sq))b.classList.add('legal');
   if(game.last?.includes(sq))b.classList.add('last');
   b.append(span);b.onclick=()=>clickSquare(sq);panel.append(b);cells.set(sq,b);
 }
 drawLines();
}
function drawLines(){
 if(!cells.size)return;
 const canvas=document.querySelector('canvas'), rect=canvas.getBoundingClientRect(),dpr=devicePixelRatio||1;
 canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const xy=s=>{const r=cells.get(s).getBoundingClientRect();return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top]};
 for(const [a,b,rail] of geometry){const [x,y]=xy(a),[u,v]=xy(b);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=rail?3:1;ctx.strokeStyle=rail?'#718270':'#98a18b';ctx.setLineDash([]);ctx.stroke();
   if(rail){ctx.lineWidth=1;ctx.strokeStyle='#eaecdb';ctx.setLineDash([3,4]);ctx.stroke();}
 }
}
function meter(a,thinking){
 $('analysis-heading').textContent=thinking?'AI 正在分析':'AI 上一手';
 $('depth').textContent=a?a.depth+' 层':'—';$('speed').textContent=a?(a.nps/10000).toFixed(1)+' 万':'—';
 $('score').textContent=a?(Math.abs(a.score)>29800?(a.score>0?'可强制胜':'对手可强制胜'):(a.score>=0?'+':'')+a.score):'—';
 const line=(a?.pv||[]).map(m=>coord(Math.floor(m/60))+' → '+coord(m%60));
 $('pv').textContent=line.join('　·　')||'—';
}
function render(){
 const setup=game.phase==='setup',over=!setup&&game.result!==-2;
 for(const id of ['own','style']){
   for(const opt of $(id).options){
     const generation=game.formation_generation||'Gen 3';
     if(opt.value==='champ')opt.textContent=generation==='P9'?'P9 推荐单阵':generation+' 单阵冠军';
     if(opt.value==='mix')opt.textContent=generation==='P9'?'P9 阵库随机抽阵':generation+' 混合池抽阵';
   }
 }
 $('engine').textContent=game.engine+' · 本机';$('home').textContent='我方 · '+(game.human?'蓝':'红');$('away').textContent='AI · '+(game.human?'红':'蓝');
 $('ply').textContent=setup?'双方盲摆':('第 '+game.ply+' 手');
 $('status').textContent=setup?'摆好你的阵':over?(game.result===-1?'满手和棋':game.result===game.human?'你赢了':'AI 获胜'):game.turn===game.human?'轮到你走':'AI 正在思考';
 $('tip').textContent=setup?'点两枚己子交换位置，确认后双方同时亮棋。':over?'本局已由规则裁判判定终局。':game.turn===game.human?'点选己子，再点高亮的落点。':'棋子落定后，可查看这一手的搜索数据。';
 $('setup').hidden=!setup;$('start').hidden=!setup;$('new').hidden=setup;$('new').disabled=busy;$('start').disabled=busy;$('meter').hidden=setup;$('logbox').hidden=setup;
 for(const id of ['own','side','style','version'])$(id).disabled=busy;
 meter(game.analysis,false);
 $('log').replaceChildren(...records.slice(-32).reverse().map(s=>{let li=document.createElement('li');li.textContent=s;return li}));
 field();localStorageSave();
}
async function newGame(){
 if(busy)return;busy=true;$('error').textContent='';
 try{game=await api({op:'new',previous:game?.id,human:Number($('side').value),version:$('version').value,own:$('own').value,style:$('style').value});
   freshLayout=game.own;records=[];selected=-1;
 }catch(e){showError(e)}finally{busy=false;if(game)render()}
}
async function execute(op,extra={}){
 if(busy)return;busy=true;selected=-1;$('error').textContent='';render();
 try{const next=await api({op,id:game.id,revision:game.revision,...extra},op==='go'?a=>meter(a,true):null);
   game=next;records=game.history||[];
 }catch(e){showError(e);busy=false;render();return}
 busy=false;render();
 if(game.phase==='play'&&game.result===-2&&game.turn!==game.human&&op!=='go')await execute('go',{ms:Number($('time').value)});
}
function clickSquare(s){
 if(busy)return;
 if(game.phase==='setup'){
   const i=game.human?59-s:s;if(i>=30||freshLayout[i]==='.')return;
   if(selected<0){selected=s;field();return}
   const j=game.human?59-selected:selected;
   if(!locOK(freshLayout[i],j)||!locOK(freshLayout[j],i)){$('error').textContent='该交换不符合军旗、地雷或炸弹的摆放规则。';selected=-1;field();return}
   let a=Array.from(freshLayout);[a[i],a[j]]=[a[j],a[i]];freshLayout=a.join('');selected=-1;$('error').textContent='';render();return;
 }
 if(game.result!==-2||game.turn!==game.human)return;
 if(selected>=0&&game.legal.includes(selected*60+s)){execute('move',{from:selected,to:s});return}
 selected=selected===s?-1:game.legal.some(m=>Math.floor(m/60)===s)?s:-1;field();
}
$('start').onclick=()=>execute('reveal',{layout:freshLayout});$('new').onclick=()=>{if(game.result!==-2||confirm('结束当前对局并重新布阵？'))newGame()};
for(const id of ['side','own','style','version'])$(id).onchange=newGame;
new ResizeObserver(drawLines).observe($('field'));
(async()=>{try{
 const info=await (await fetch('/api/geometry')).json();geometry=info.edges;
 if(info.p9_available||info.p7_available||info.p6_available){
   const selector=$('version');
   selector.options[0].textContent='Gen 7 · 旧版';
   if((info.p7_available||info.p9_available)&&info.p6_available)selector.add(new Option('明棋 P6','p6'),0);
   if(info.p9_available&&info.p7_available)selector.add(new Option('明棋 P7','p7'),0);
   const latest=info.p9_available?info.p9_label:info.p7_available?'明棋 P7':'明棋 P6';
   selector.add(new Option(latest+' · 默认','latest'),0);
   selector.value='latest';
   if(!info.gen8_available)selector.querySelector('[value="gen8"]').remove();
 }
 $('version-label').hidden=!info.gen8_available&&!info.p6_available&&!info.p7_available&&!info.p9_available;
 let s;try{s=JSON.parse(sessionStorage.getItem('open-junqi'))}catch{}
 if(s){try{game=await api({op:'state',id:s.id});freshLayout=s.own||game.own;records=game.history||[];$('side').value=s.side;
   $('version').value=game.version||(game.engine.startsWith('明棋 P7')?'latest':game.engine.startsWith('明棋 P6')?(info.p7_available?'p6':'latest'):game.engine.startsWith('Gen 8')?'gen8':'gen7');
   $('own').value=s.ownStyle;$('style').value=s.style;$('time').value=s.ms;render();
   if(game.phase==='play'&&game.result===-2&&game.turn!==game.human)await execute('go',{ms:Number($('time').value)});return}catch{game=null}}
 await newGame();
}catch(e){showError(e)}})();
