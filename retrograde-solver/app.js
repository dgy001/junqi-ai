(() => {
  'use strict';
  const J=globalThis.Junqi,H=globalThis.HullqinOpen,$=id=>document.getElementById(id);
  let current,selected=null,proof=null,proofMap=null,trail=[],worker=null,phase='idle',paused=false;
  let nativeAvailable=false,nativeJob=null,nativeProofShown=null,polling=false;
  const nativeActive=()=>nativeJob&&['running','pausing','paused','stopping'].includes(nativeJob.phase);
  const tablebases=[];
  function workerMain(factory,openFactory) {
    const J=factory(),H=openFactory(J);let solver=null,mode='position',paused=true,epoch=0,last=0;
    function run(id) {
      if(id!==epoch||paused||!solver)return;
      try {
        const stats=solver.step(25);
        if(Date.now()-last>200||stats.status!=='searching'){postMessage({type:'progress',stats});last=Date.now();}
        if(stats.status!=='searching') {
          paused=true;
          const proof=mode==='formations'?solver.result?.proof:[1,-1].includes(stats.value)?solver.exportProof():null;
          const verification=proof?(solver instanceof H.OpenSearch?H.verify(proof):J.verifyProof(proof)):null;
          if(verification&&!verification.valid)throw Error('证明复核失败：'+verification.error);
          postMessage({type:'result',stats,proof,verification});return;
        }
        setTimeout(()=>run(id),0);
      }catch(error){paused=true;postMessage({type:'error',message:error.message});}
    }
    onmessage=({data})=>{
      try {
        if(data.type==='start') {
          epoch++;const {model,state}=J.scenario(data.position);mode=data.mode;
          if(H.isOpen(state)&&mode==='formations')throw Error('明棋当前入口求解给定双方布阵，不能冒充对所有敌阵的通用证明');
          solver=H.isOpen(state)?new H.OpenSearch(model,state,data.position.round??0):mode==='formations'?new J.FormationSearch(model,state):J.validDeployment(state.own)?new J.WinSearch(model,state):new J.Retrograde(model,state);
          if(mode==='position'&&!(solver instanceof H.OpenSearch))for(const proof of data.tablebases||[])
            if(proof.enemyInventory.join(',')===model.inventory.join(','))J.importProof(solver,proof);
          paused=false;last=0;run(epoch);
        } else if(data.type==='pause'){paused=true;epoch++;postMessage({type:'paused',stats:solver?.stats()});}
        else if(data.type==='resume'&&solver&&paused){paused=false;run(++epoch);}
      }catch(error){paused=true;postMessage({type:'error',message:error.message});}
    };
  }
  const workerURL=URL.createObjectURL(new Blob(['('+workerMain.toString()+')('+createJunqi.toString()+','+createHullqinOpen.toString()+');'],{type:'text/javascript'}));
  function positionInput(state=current.state,name=current.name){
    const input=J.toScenario(current.model,state,name);
    if(current.siteRound!==null){input.site=H.SITE;input.round=current.siteRound;}
    return input;
  }
  function syncRuleControls(){
    $('turn').value=String(current.state.turn);$('round').value=current.siteRound??0;
    $('mode').options[1].disabled=current.siteRound!==null||!J.validDeployment(current.state.own)||current.state.turn!==0;
    if($('mode').options[1].disabled)$('mode').value='position';
    $('model-note').textContent=current.siteRound!==null?'布局明棋：双方身份全部公开，按网站规则计算给定双方布阵。已走 '+current.siteRound+' 步，剩余 '+(H.MAX_PLIES-current.siteRound)+' 步。有限获胜策略须覆盖全部反击；未证明不作胜负结论，循环不冒充网站和棋。':'暗棋旧模式：对手知道我方身份，我方按相容暗子身份共同决策；无限循环按数学和局处理，不代表网站已同意和棋。';
    controls();
  }
  function reportError(error){$('error').hidden=false;$('error').textContent=error.message||String(error);}
  function clearError(){$('error').hidden=true;$('error').textContent='';}
  function status(title,detail,kind='idle'){$('status-title').textContent=title;$('status-detail').textContent=detail;$('status').dataset.kind=kind;}
  function controls(){
    const active=phase==='running'||phase==='paused';
    $('start').disabled=active;$('pause').disabled=!active;$('stop').disabled=!active;
    $('pause').textContent=paused?'继续':'暂停';
    for(const id of ['preset','reset','mode','turn','round','apply-json','file'])$(id).disabled=active;
    if(current?.siteRound===null)$('round').disabled=true;
  }
  function stop(){worker?.terminate();worker=null;phase='idle';paused=false;controls();}
  function setPosition(input){
    if(nativeActive())throw Error('持续计算正在使用这个局面，请点击停止后修改。');
    const parsed=J.scenario(input);parsed.siteRound=H.isOpen(parsed.state)?H.round(input.round??0):null;
    stop();nativeJob=null;current=parsed;selected=null;proof=null;proofMap=null;trail=[];
    $('proof-panel').hidden=true;$('candidate-list').hidden=true;$('turn').value=String(current.state.turn);
    $('position-json').value=JSON.stringify(positionInput(),null,2);
    for(const id of ['nodes','expanded'])$(id).textContent='0';$('elapsed').textContent='0.0 s';
    $('selection').textContent='点击两个我方棋子交换位置；对方布阵可在局面 JSON 中修改。';
    syncRuleControls();
    status('等待计算',current.name+'。未搜索的局面保持未知。');renderBoard(current.state);clearError();
  }
  const x=p=>45+(p%5)*87.5,y=p=>45+Math.floor(p/5)*51+(p>=30?35:0);
  function renderBoard(state){
    const parts=['<svg viewBox="0 0 440 700" aria-hidden="true">'];
    for(let p=0;p<60;p++)for(const q of J.roads[p])if(q>p)parts.push(`<line x1="${x(p)}" y1="${y(p)}" x2="${x(q)}" y2="${y(q)}" stroke="#c2c3b6" stroke-width="1.2"/>`);
    for(let p=0;p<60;p++)for(const q of J.rails[p])if(q>p)parts.push(`<line x1="${x(p)}" y1="${y(p)}" x2="${x(q)}" y2="${y(q)}" stroke="#777e70" stroke-width="3.3"/><line x1="${x(p)}" y1="${y(p)}" x2="${x(q)}" y2="${y(q)}" stroke="#eae9df" stroke-width="1"/>`);
    for(let p=0;p<60;p++) {
      if(J.CAMPS.has(p))parts.push(`<circle cx="${x(p)}" cy="${y(p)}" r="16" fill="#e2e7d7" stroke="#99a586" stroke-width="1.3"/>`);
      else if(J.HQ.has(p))parts.push(`<rect x="${x(p)-26}" y="${y(p)-16}" width="52" height="32" rx="3" fill="#e7e0cd" stroke="#a99e7d"/><rect x="${x(p)-22}" y="${y(p)-12}" width="44" height="24" rx="1" fill="none" stroke="#b6ab8d"/>`);
      else parts.push(`<rect x="${x(p)-10}" y="${y(p)-7}" width="20" height="14" rx="2" fill="#ecebe3" stroke="#bfc1b4"/>`);
    }
    for(let c=0;c<5;c++)parts.push(`<text x="${45+c*87.5}" y="18" text-anchor="middle" fill="#7f8579" font-size="10">${String.fromCharCode(65+c)}</text>`);
    for(let r=0;r<12;r++)parts.push(`<text x="12" y="${y(r*5)+4}" text-anchor="middle" fill="#7f8579" font-size="10">${r+1}</text>`);
    for(const c of [1,3])parts.push(`<text x="${45+c*87.5}" y="348" text-anchor="middle" fill="#a3a58f" font-size="11" letter-spacing="3">山界</text>`);
    parts.push('<text x="220" y="680" text-anchor="middle" fill="#8e9485" font-size="10" letter-spacing="5">我 方</text></svg>');
    $('board').innerHTML=parts.join('');
    const enemy=new Map(state.enemy.filter(t=>t.p>=0).map(t=>[t.p,t]));
    for(let p=0;p<60;p++) {
      const button=document.createElement('button'),token=enemy.get(p);button.type='button';button.dataset.pos=p;
      button.className='point '+(state.own[p]?'own':token?'enemy'+(J.popcount(token.d)>1?' unknown':''):'empty')+(selected===p?' selected':'');
      button.style.left=(x(p)/440*100)+'%';button.style.top=(y(p)/700*100)+'%';
      button.textContent=state.own[p]?J.LABELS[state.own[p]-1]:token?J.popcount(token.d)===1?J.LABELS[J.kinds(token.d)[0]]:'暗':'';
      button.title=J.coordinate(p)+(state.own[p]?' 我方 '+J.LABELS[state.own[p]-1]:token?' 敌方可能是 '+J.kinds(token.d).map(k=>J.LABELS[k]).join('、'):' 空位');
      button.setAttribute('aria-label',button.title);$('board').append(button);
    }
  }
  function visibleState(){return proof&&trail.length?proofMap.get(trail.at(-1)).descriptor.state:current.state;}
  $('board').onclick=e=>{
    const point=e.target.closest('[data-pos]');if(!point)return;
    const p=+point.dataset.pos,state=visibleState(),enemy=state.enemy.find(t=>t.p===p);
    if(enemy){$('selection').textContent=J.coordinate(p)+(J.popcount(enemy.d)===1?' 敌方：':' 的暗子可能是：')+J.kinds(enemy.d).map(k=>J.LABELS[k]).join('、')+'。';return;}
    if(proof||phase==='running'||phase==='paused')return;
    if(selected===null){if(state.own[p]){selected=p;$('selection').textContent='已选 '+J.coordinate(p)+' '+J.LABELS[state.own[p]-1]+'，再点另一格交换。';renderBoard(state);}return;}
    try {
      const own=state.own.slice();[own[selected],own[p]]=[own[p],own[selected]];
      if(J.validDeployment(state.own)&&!J.validDeployment(own))throw Error('这个交换违反布阵规则：军旗在大本营，地雷在后两排，炸弹不在前排，行营留空。');
      const changed=current.model.normalize({...state,own});if(!changed)throw Error('局面无效');
      setPosition(positionInput(changed));
    }catch(error){selected=null;renderBoard(state);reportError(error);}
  };
  function progress(stats){
    $('nodes').textContent=stats.nodes.toLocaleString();$('expanded').textContent=stats.expanded.toLocaleString();$('elapsed').textContent=stats.seconds.toFixed(1)+' s';
    if(phase==='running'&&stats.horizon)status('正在寻找一套必胜策略','正在计算 '+stats.horizon+' 步内的强制获胜；已完成 '+stats.completedHorizon+' 步范围。找到完整证明即返回，未找到则继续加深。','running');
    if(stats.candidates){
      $('candidate-list').hidden=false;$('candidate-list').replaceChildren();
      for(const c of stats.results){const line=document.createElement('div');line.textContent='阵法 '+(c.index+1)+' · 已访问 '+c.nodes.toLocaleString()+' 节点 · '+(c.horizon?'搜索 '+c.horizon+' 步，已完成 '+c.completedHorizon+' 步 · ':'')+({win:'已证明必胜',loss:'最坏情况失败',draw:'已解为和局',searching:'尚未证明'}[c.status]);$('candidate-list').append(line);}
    }
  }
  async function start(){
    if(nativeActive())return;
    if(current.siteRound!==null&&location.protocol==='http:'){
      try{const discovery=await nativeRequest('/api/status');nativeAvailable=discovery.available;if(discovery.job&&['running','pausing','paused','stopping'].includes(discovery.job.phase)){await updateNative(discovery);return;}}catch{nativeAvailable=false;}
      if(nativeAvailable){try{clearError();await updateNative(await nativeRequest('/api/start',{position:positionInput()}));}catch(error){reportError(error);}return;}
    }
    clearError();stop();proof=null;trail=[];$('proof-panel').hidden=true;renderBoard(current.state);
    phase='running';paused=false;controls();
    status('正在寻找一套必胜策略',$('mode').value==='formations'?'轮流加深合法阵法的搜索，找到一套必胜策略就返回。':J.validDeployment(current.state.own)?'逐步加深搜索；我方找到一个成功走法即可，对手反击须全部覆盖。':'逐步建立可达局面；终局的胜负将沿着应对关系向前传播。','running');
    try {
      worker=new Worker(workerURL);
      worker.onmessage=({data})=>{
        if(data.type==='progress')progress(data.stats);
        else if(data.type==='paused'){phase='paused';paused=true;controls();if(data.stats)progress(data.stats);status('计算已暂停','搜索状态保留在当前页面，点击继续可接着计算。');}
        else if(data.type==='error'){stop();status('计算停止','未完成的搜索不作胜负结论。');reportError(data.message);}
        else if(data.type==='result') {
          phase='done';paused=false;controls();progress(data.stats);
          if(data.proof){showProof(data.proof);}
          else if(data.stats.status==='site-limit')status('步数范围内尚无强制胜负证明','已完成网站剩余 '+data.stats.remainingPlies+' 步范围；这不是自动判和，也不是败局证明。');
          else if(data.stats.status==='draw')status('该信息状态为数学和局','可达图已完全展开；网站上的和棋仍需双方同意。','draw');
          else status('布阵枚举已完成','在当前规则及最不利信息模型下，没有找到可保证获胜的阵法。');
        }
      };
      worker.onerror=e=>{stop();status('计算线程停止','可以保留当前局面并重新开始。');reportError(e.message||'浏览器计算线程不可用');};
      worker.postMessage({type:'start',mode:$('mode').value,position:positionInput(),tablebases});
    }catch(error){stop();reportError(error);}
  }
  function proofPlies(){
    const memo=new Map();function visit(id){if(memo.has(id))return memo.get(id);const n=proofMap.get(id);
      const cost=n.descriptor.type==='action'||n.descriptor.state.turn===1?1:0;
      const value=n.edges.length?Math.max(...n.edges.map(e=>visit(e.to)+cost)):0;memo.set(id,value);return value;}
    return visit(proof.root);
  }
  function showProof(data){
    const fullyOpen=data.nodes?.every(n=>H.isOpen(n.descriptor.state));
    const checked=fullyOpen?H.verify(data):J.verifyProof(data);if(!checked.valid){reportError('证明复核失败：'+checked.error);return;}
    proof=data;proofMap=new Map(data.nodes.map(n=>[n.id,n]));trail=[data.root];selected=null;
    const root=proofMap.get(data.root);current=J.scenario(J.toScenario(new J.Model(data.enemyInventory),root.descriptor.state,'证明起点'));
    current.siteRound=fullyOpen?checked.round:null;syncRuleControls();
    $('position-json').value=JSON.stringify(positionInput(),null,2);
    $('proof-panel').hidden=false;$('proof-title').textContent=data.result===1?'可执行的必胜策略':fullyOpen?'对方的强制获胜策略':'最坏情况的反制证明';
    $('proof-summary').textContent='逐分支复核通过 · '+checked.nodes+' 个证明节点 · 策略最长 '+proofPlies()+' 步（双方合计）';
    status(data.result===1?'当前局面已证明我方必胜':fullyOpen?'已证明对方可强制获胜':'最坏情况下可被击败',fullyOpen?'给定双方局面，策略覆盖全部反击，并通过网站剩余步数校验；不代表完整开局存在通用必胜阵。':data.result===1?'下方策略覆盖所有相容的暗子身份和对手应对。':'这不是实际对局的输率；它说明在当前最不利信息模型下，不能保证避免失败。',data.result===1?'win':'loss');
    renderProof();
  }
  function renderProof(){
    const node=proofMap.get(trail.at(-1));renderBoard(node.descriptor.state);
    $('proof-context').textContent=node.rank===0?'已经到达夺旗或无棋可走的终局。':node.descriptor.type==='action'?'按实际发生的观测结果继续；以下分支均经过证明覆盖。':
      node.descriptor.state.turn===0?'轮到我方。点击走法查看下一步。':'轮到对方。选择一种应对查看后续策略。';
    $('proof-choices').replaceChildren();
    for(const edge of node.edges){const button=document.createElement('button');button.className='proof-choice';button.textContent=edge.label;
      const tail=document.createElement('span');tail.textContent='查看后续 →';button.append(tail);button.onclick=()=>{trail.push(edge.to);renderProof();};$('proof-choices').append(button);}
    if(!node.edges.length){const p=document.createElement('p');p.textContent=node.value===1?'终局：我方获胜。':'终局：对方获胜。';$('proof-choices').append(p);}
    $('proof-back').disabled=trail.length<=1;$('proof-root').disabled=trail.length<=1;
  }
  function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async function nativeRequest(url,body){const r=await fetch(url,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});const data=await r.json();if(!r.ok)throw Error(data.error||'本机服务暂时不可用');return data;}
  async function updateNative(data){
    if(!data.available)return;nativeAvailable=true;const job=data.job;if(!job)return;
    if(!nativeJob&&!['running','pausing','paused','stopping'].includes(job.phase))return;
    if(nativeJob?.id!==job.id){nativeJob=null;setPosition(job.input);proof=null;trail=[];$('proof-panel').hidden=true;nativeProofShown=null;}
    nativeJob=job;paused=job.phase==='paused';phase=['running','pausing','stopping'].includes(job.phase)?'running':paused?'paused':'done';controls();progress(job.stats);
    const branches=job.stats.branches.map(s=>(s.target===0?'我方获胜':'对方反制')+'：完成 '+Math.max(0,s.completedHorizon)+' 步范围，计算 '+s.horizon+' 步').join('；');
    if(job.phase==='running')status('本机持续计算中',branches+'。刷新页面后计算继续，检查点每 30 秒保存。','running');
    else if(job.phase==='paused')status('持续计算已暂停','检查点保存在本机，点击继续可恢复。'+branches);
    else if(job.phase==='pausing'||job.phase==='stopping')status('正在保存计算进度','保存完成后'+(job.phase==='pausing'?'暂停。':'停止。'),'running');
    else if(job.phase==='stopped')status('计算已停止','检查点保留，未完成的范围保持未知。');
    else if(job.phase==='bounded')status('网站步数范围已完成','给定双方布阵，没有任何一方能保证在网站剩余步数内获胜。');
    else if(job.phase==='error'){status('计算遇到错误','已保存的检查点仍可用于恢复。');reportError(job.error);}
    if(job.storageWarning||job.stats.branches.some(s=>s.checkpointError))reportError(job.storageWarning||'检查点暂时无法写入磁盘，搜索仍在内存中继续。');
    if(job.phase==='complete'&&job.hasProof&&nativeProofShown!==job.id){const p=await nativeRequest('/api/proof');showProof(p);nativeProofShown=job.id;}
  }
  async function pollNative(){if(polling||location.protocol!=='http:')return;polling=true;try{await updateNative(await nativeRequest('/api/status'));}catch{if(nativeActive())status('暂时无法读取计算进度','等待本机服务恢复连接；当前页面不会重新启动搜索。');}finally{polling=false;}}
  async function pollCampaign(){
    if(!nativeAvailable)return;
    try{const c=await nativeRequest('/results/open-campaign.json');if(!c)return;$('candidate-list').hidden=false;$('candidate-list').replaceChildren();
      const title=document.createElement('p');title.textContent='另行运行的完整阵法筛选：'+c.candidates.length+' 套候选 × '+c.opponents.length+' 套敌阵。已保存 '+c.completedSlices+' 轮搜索进度。';$('candidate-list').append(title);
      for(const candidate of c.candidates){const pairs=c.pairs.filter(p=>p.candidate===candidate.id),verified=pairs.filter(p=>p.branches[0]?.verification).length,line=document.createElement('div');
        line.textContent=candidate.name+' · '+(candidate.rejected?'发现经复核的强制反例':'待证明，对 '+verified+'/'+pairs.length+' 套敌阵已有获胜证明');$('candidate-list').append(line);}
      const note=document.createElement('p');note.className='hint';note.textContent='有限敌阵检验不代表通用必胜。'+(c.active?'当前：'+c.active.name+'，'+(c.active.target===1?'寻找对方强制反击。':'寻找我方强制获胜策略。'):'');$('candidate-list').append(note);
    }catch{}
  }
  $('start').onclick=start;
  $('pause').onclick=async()=>{if(nativeJob){try{await updateNative(await nativeRequest(paused?'/api/resume':'/api/pause',{}));}catch(e){reportError(e);}return;}if(paused){phase='running';paused=false;controls();status('继续计算','沿用已经建立的局面和反向传播结果。','running');worker?.postMessage({type:'resume'});}else worker?.postMessage({type:'pause'});};
  $('stop').onclick=async()=>{if(nativeJob){try{await updateNative(await nativeRequest('/api/stop',{}));}catch(e){reportError(e);}return;}stop();status('计算已停止','未完成的搜索仍属未知；可以修改局面后重新开始。');};
  $('preset').onchange=()=>{try{const p=$('preset').value;setPosition(p==='open'?H.initial():p==='open-example'?H.example():p==='full'?J.initialScenario():J.EXAMPLES[p]);}catch(error){reportError(error);}};
  $('reset').onclick=()=>$('preset').onchange();
  $('turn').onchange=()=>{try{setPosition({...positionInput(),turn:+$('turn').value});}catch(error){reportError(error);}};
  $('round').onchange=()=>{try{setPosition({...positionInput(),round:Number($('round').value)});}catch(error){reportError(error);}};
  $('apply-json').onclick=()=>{try{setPosition(JSON.parse($('position-json').value));}catch(error){reportError(error);}};
  $('save-position').onclick=()=>download(positionInput(),'junqi-position.json');
  $('save-proof').onclick=()=>{if(proof)download(proof,'junqi-'+(proof.result===1?'win':'counterexample')+'.proof.json');};
  $('proof-back').onclick=()=>{if(trail.length>1){trail.pop();renderProof();}};
  $('proof-root').onclick=()=>{trail=[proof.root];renderProof();};
  $('file').onchange=async e=>{
    try {
      const data=JSON.parse(await e.target.files[0].text());
      if(data.format==='junqi-retrograde-proof') {
        const checked=J.verifyProof(data);if(!checked.valid)throw Error(checked.error);
        stop();tablebases.push(data);showProof(data);$('selection').textContent='证明已导入：相同棋子清单下的后续搜索会复用这些已解局面。';
      }else setPosition(data);
    }catch(error){reportError(error);}finally{e.target.value='';}
  };
  window.addEventListener('pagehide',()=>worker?.terminate());
  setPosition(H.initial());controls();
  pollNative();setInterval(pollNative,2000);
  setTimeout(pollCampaign,1000);setInterval(pollCampaign,10000);
  globalThis.JunqiApp={load:setPosition,showProof,start,status:()=>({phase,paused,proof:proof?.result,name:current.name,native:nativeJob})};
})();
