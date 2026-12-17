/* Deterministic two-player Junqi: belief-state expansion and retrograde proofs. */
function createJunqi() {
  'use strict';
  const VERSION='2.0.0',RULESET='two-player-belief-v2-standard-camps';
  const NAMES=['flag','engineer','platoon','company','battalion','regiment','brigade','division','general','marshal','bomb','mine'];
  const LABELS=['军旗','工兵','排长','连长','营长','团长','旅长','师长','军长','司令','炸弹','地雷'];
  const COUNTS=[1,3,3,3,2,2,2,2,1,1,2,3];
  const FLAG=0,ENGINEER=1,MARSHAL=9,BOMB=10,MINE=11;
  const bit=k=>1<<k,ALL=(1<<12)-1,MOBILE=ALL^bit(FLAG)^bit(MINE);
  const pos=(r,c)=>r*5+c,row=p=>Math.floor(p/5),col=p=>p%5;
  const CAMPS=new Set([[2,1],[2,3],[3,2],[4,1],[4,3],[7,1],[7,3],[8,2],[9,1],[9,3]].map(([r,c])=>pos(r,c)));
  const HQ=new Set([1,3,56,58]);
  const roads=Array.from({length:60},()=>new Set()),rails=Array.from({length:60},()=>new Set());
  function link(graph,a,b){graph[a].add(b);graph[b].add(a);}
  for(let r=0;r<12;r++)for(let c=0;c<5;c++) {
    const p=pos(r,c);
    if(c<4)link(roads,p,p+1);
    if(r<11&&(r!==5||[0,2,4].includes(c)))link(roads,p,p+5);
    if(CAMPS.has(p))for(const dr of [-1,1])for(const dc of [-1,1]) {
      const rr=r+dr,cc=c+dc;if(rr>=0&&rr<12&&cc>=0&&cc<5)link(roads,p,pos(rr,cc));
    }
  }
  for(const r of [1,5,6,10])for(let c=0;c<4;c++)link(rails,pos(r,c),pos(r,c+1));
  for(const c of [0,4])for(let r=1;r<10;r++)link(rails,pos(r,c),pos(r+1,c));
  link(rails,pos(5,2),pos(6,2));
  function coordinate(p){return p<0?'已移除':String.fromCharCode(65+col(p))+(row(p)+1);}
  function parseCoordinate(s){
    if(s===null||s===-1||s==='captured')return -1;
    if(Number.isInteger(s)&&s>=0&&s<60)return s;
    const m=/^([A-E])(1[0-2]|[1-9])$/i.exec(String(s));
    if(!m)throw Error('无效坐标：'+s);return pos(+m[2]-1,m[1].toUpperCase().charCodeAt(0)-65);
  }
  function kind(s){
    if(Number.isInteger(s)&&s>=0&&s<12)return s;
    let n=NAMES.indexOf(s);if(n<0)n=LABELS.indexOf(s);
    if(n<0)throw Error('无效棋子：'+s);return n;
  }
  function popcount(n){let v=0;for(;n;n&=n-1)v++;return v;}
  const kinds=mask=>NAMES.map((_,i)=>i).filter(i=>mask&bit(i));
  function initialMask(p,side){
    let mask=ALL;
    const base=side===0?11:0,front=side===0?6:5;
    if(!(row(p)===base&&[1,3].includes(col(p))))mask&=~bit(FLAG);
    if(!(side===0?row(p)>=10:row(p)<=1))mask&=~bit(MINE);
    if(row(p)===front)mask&=~bit(BOMB);
    return mask;
  }
  function movement(p,k,occupied,owner) {
    if(k===FLAG||k===MINE||HQ.has(p))return [];
    const destinations=new Set();
    const accepts=q=>occupied[q]!==owner&&!(occupied[q]&&CAMPS.has(q));
    for(const q of roads[p])if(accepts(q))destinations.add(q);
    if(k===ENGINEER) {
      const seen=new Set([p]),queue=[p];
      for(let i=0;i<queue.length;i++)for(const q of rails[queue[i]]) {
        if(seen.has(q))continue;seen.add(q);
        if(accepts(q))destinations.add(q);
        if(!occupied[q])queue.push(q);
      }
    } else {
      for(const first of rails[p]) {
        const dr=row(first)-row(p),dc=col(first)-col(p);let at=p,q=first;
        while(rails[at].has(q)) {
          if(accepts(q))destinations.add(q);
          if(occupied[q])break;
          const rr=row(q)+dr,cc=col(q)+dc;if(rr<0||rr>=12||cc<0||cc>=5)break;
          at=q;q=pos(rr,cc);
        }
      }
    }
    return [...destinations].sort((a,b)=>a-b);
  }
  function combat(attacker,defender){
    if(defender===FLAG)return {a:attacker===BOMB,d:true,flag:true};
    if(attacker===BOMB||defender===BOMB)return {a:true,d:true,flag:false};
    if(defender===MINE)return {a:attacker!==ENGINEER,d:attacker===ENGINEER,flag:false};
    return {a:attacker<=defender,d:attacker>=defender,flag:false};
  }
  class Model {
    constructor(inventory) {
      this.inventory=Array.isArray(inventory)?inventory.slice():NAMES.map(n=>inventory[n]||0);
      if(this.inventory.length!==12||this.inventory.some((n,i)=>!Number.isInteger(n)||n<0||n>COUNTS[i]))throw Error('敌方总棋子数量无效');
      this.total=this.inventory.reduce((a,b)=>a+b,0);
      if(this.inventory[FLAG]!==1)throw Error('敌方清单必须含一面军旗（被移除的棋子也计入清单）');
      this.available=this.inventory.reduce((m,n,i)=>m|(n?bit(i):0),0);
      this.domainCache=new Map();
    }
    reduce(input) {
      const key=input.join(',');if(this.domainCache.has(key))return this.domainCache.get(key);
      if(this.domainCache.size>=30000)this.domainCache.clear();
      const fail=()=>{this.domainCache.set(key,null);return null;};
      if(input.length!==this.total)return fail();
      const ds=input.map(m=>m&this.available);let changed=true;
      while(changed) {
        changed=false;if(ds.some(m=>!m))return fail();
        for(let k=0;k<12;k++) {
          const flag=bit(k),certain=[],possible=[];
          for(let i=0;i<ds.length;i++)if(ds[i]&flag){possible.push(i);if(ds[i]===flag)certain.push(i);}
          if(certain.length>this.inventory[k]||possible.length<this.inventory[k])return fail();
          if(certain.length===this.inventory[k]) {
            for(const i of possible)if(ds[i]!==flag){ds[i]&=~flag;changed=true;}
          } else if(possible.length===this.inventory[k]) {
            for(const i of possible)if(ds[i]!==flag){ds[i]=flag;changed=true;}
          }
        }
      }
      // Capacitated bipartite matching checks the joint inventory constraint.
      // Unary domain checks alone would admit impossible hidden arrangements.
      const slots=this.inventory.flatMap((n,k)=>Array(n).fill(k));
      const assigned=Array(slots.length).fill(-1),seen=Array(slots.length).fill(0);
      let stamp=0;
      function augment(token) {
        for(let j=0;j<slots.length;j++)if((ds[token]&bit(slots[j]))&&seen[j]!==stamp) {
          seen[j]=stamp;
          if(assigned[j]<0||augment(assigned[j])){assigned[j]=token;return true;}
        }
        return false;
      }
      const order=ds.map((_,i)=>i).sort((a,b)=>popcount(ds[a])-popcount(ds[b]));
      for(const i of order){stamp++;if(!augment(i))return fail();}
      this.domainCache.set(key,ds);return ds;
    }
    normalize(s) {
      const own=Array.from(s.own),enemy=s.enemy.map(t=>({p:t.p,d:t.d}));
      if(own.length!==60||own.some(v=>!Number.isInteger(v)||v<0||v>12))throw Error('棋盘数据无效');
      const used=new Set();
      const ownCounts=Array(12).fill(0);
      for(let p=0;p<60;p++)if(own[p]) {
        const k=own[p]-1;ownCounts[k]++;used.add(p);
        if(k===FLAG&&![56,58].includes(p))throw Error('我方军旗必须在 B12 或 D12');
        if(k===MINE&&row(p)<10)throw Error('我方地雷不能离开最后两排');
      }
      if(ownCounts.some((n,i)=>n>COUNTS[i]))throw Error('我方棋子数量超过标准编制');
      for(const t of enemy) {
        if(!Number.isInteger(t.p)||t.p< -1||t.p>=60||!Number.isInteger(t.d)||t.d<=0||(t.d&~ALL))throw Error('暗子数据无效');
        if(t.p>=0){
          if(used.has(t.p))throw Error('同一格不能放两个棋子');used.add(t.p);
          if(![1,3].includes(t.p))t.d&=~bit(FLAG);
          if(row(t.p)>1)t.d&=~bit(MINE);
        }
      }
      enemy.sort((a,b)=>a.p-b.p||a.d-b.d);
      const ds=this.reduce(enemy.map(t=>t.d));if(!ds)return null;
      enemy.forEach((t,i)=>{t.d=ds[i];});enemy.sort((a,b)=>a.p-b.p||a.d-b.d);
      const ownFlag=ownCounts[FLAG]>0,enemyFlag=enemy.some(t=>t.p>=0&&(t.d&bit(FLAG)));
      if(!ownFlag&&!enemyFlag)throw Error('双方军旗同时消失不是合法终局');
      const winner=!ownFlag?1:!enemyFlag?0:null;
      if(s.winner!==null&&s.winner!==undefined&&s.winner!==winner)throw Error('胜负标记与军旗状态矛盾');
      return {own,enemy,turn:s.turn===1?1:0,winner};
    }
    key(s){return s.turn+'|'+(s.winner??'-')+'|'+s.own.map(v=>v.toString(13)).join('')+'|'+s.enemy.map(t=>t.p+':'+t.d.toString(16)).join(',');}
    occupancy(s){const b=s.own.map(v=>v?1:0);for(const t of s.enemy)if(t.p>=0)b[t.p]=2;return b;}
    terminal(s) {
      if(s.winner!==null)return s.winner===0?1:-1;
      if(!s.own.includes(FLAG+1))return -1;
      if(!s.enemy.some(t=>t.p>=0&&(t.d&bit(FLAG))))return 1;
      return 0;
    }
    moves(s) {
      if(this.terminal(s))return [];
      const occupied=this.occupancy(s),out=[];
      if(s.turn===0) {
        for(let p=0;p<60;p++)if(s.own[p])for(const q of movement(p,s.own[p]-1,occupied,1))out.push({from:p,to:q});
      } else {
        for(const token of s.enemy) {
          const p=token.p;if(p<0||!(token.d&MOBILE)||HQ.has(p))continue;
          const normal=new Set(movement(p,2,occupied,2));
          const all=token.d&bit(ENGINEER)?new Set([...normal,...movement(p,ENGINEER,occupied,2)]):normal;
          for(const q of all) {
            const mask=token.d&(normal.has(q)?MOBILE:bit(ENGINEER));if(!mask)continue;
            const ds=s.enemy.map(t=>t===token?mask:t.d);
            if(this.reduce(ds))out.push({from:p,to:q,mask});
          }
        }
      }
      // Ordering only; every legal move remains in the graph.
      const enemyAt=new Map(s.enemy.filter(t=>t.p>=0).map(t=>[t.p,t.d]));
      function score(m){return s.turn===0?((enemyAt.get(m.to)||0)&bit(FLAG)?100:enemyAt.has(m.to)?10:0):s.own[m.to]===FLAG+1?100:s.own[m.to]?10:0;}
      return out.sort((a,b)=>score(b)-score(a)||a.from-b.from||a.to-b.to);
    }
    outcomes(s,m) {
      const ours=s.turn===0,sourceIndex=s.enemy.findIndex(t=>t.p===(ours?m.to:m.from));
      if(ours&&sourceIndex<0) {
        const next={own:s.own.slice(),enemy:s.enemy.map(t=>({...t})),turn:1,winner:null};
        next.own[m.to]=next.own[m.from];next.own[m.from]=0;
        return [{state:this.normalize(next),observation:'移动'}];
      }
      if(sourceIndex<0)return [];
      const source=s.enemy[sourceIndex],allowed=source.d&(ours?ALL:m.mask||MOBILE);
      const ourKind=ours?s.own[m.from]-1:(s.own[m.to]?s.own[m.to]-1:null);
      const groups=new Map();
      for(const k of kinds(allowed)) {
        let hit=null,enemyDead=false,ownDead=false,winner=null;
        if(ourKind!==null) {
          hit=ours?combat(ourKind,k):combat(k,ourKind);
          enemyDead=ours?hit.d:hit.a;ownDead=ours?hit.a:hit.d;
          if(hit.flag)winner=ours?0:1;
        }
        const marshalDead=k===MARSHAL&&enemyDead,ourMarshalDead=ourKind===MARSHAL&&ownDead;
        const id=[enemyDead,ownDead,winner,marshalDead,ourMarshalDead].join('/');
        if(!groups.has(id))groups.set(id,{mask:0,enemyDead,ownDead,winner,marshalDead,ourMarshalDead,hit});
        groups.get(id).mask|=bit(k);
      }
      const result=[];
      for(const group of groups.values()) {
        const next={own:s.own.slice(),enemy:s.enemy.map(t=>({...t})),turn:1-s.turn,winner:group.winner};
        const token=next.enemy[sourceIndex];token.d=group.mask;
        if(ours) {
          const piece=next.own[m.from];next.own[m.from]=0;
          if(!group.ownDead)next.own[m.to]=piece;
          if(group.enemyDead)token.p=-1;
        } else {
          if(group.ownDead)next.own[m.to]=0;
          token.p=group.enemyDead?-1:m.to;
        }
        let observation=group.winner===0?'夺取敌旗':group.winner===1?'我旗被夺':
          !group.hit?'移动':group.enemyDead&&group.ownDead?'同归于尽':group.enemyDead?'敌子阵亡':'我子阵亡';
        if(!ours&&group.mask===bit(ENGINEER)&&m.mask===bit(ENGINEER))observation+='；工兵转弯';
        if(group.ourMarshalDead)observation+='；我方司令阵亡';
        if(group.marshalDead&&group.winner===null) {
          for(let i=0;i<next.enemy.length;i++)if(next.enemy[i].p>=0&&(next.enemy[i].d&bit(FLAG))) {
            const revealed={...next,enemy:next.enemy.map(t=>({...t}))};revealed.enemy[i].d=bit(FLAG);
            const normalized=this.normalize(revealed);
            if(normalized)result.push({state:normalized,observation:observation+'；敌司令阵亡，亮旗 '+coordinate(next.enemy[i].p)});
          }
        } else {
          const normalized=this.normalize(next);if(normalized)result.push({state:normalized,observation});
        }
      }
      const unique=new Map();for(const r of result)unique.set(r.observation+'|'+this.key(r.state),r);
      return [...unique.values()];
    }
    descriptorKey(d){return (d.type==='state'?'S':'A')+this.key(d.state)+(d.type==='action'?'|'+d.move.from+'>'+d.move.to:'');}
    describe(d,bothImmobileDraw=false) {
      const controller=d.type==='action'?1:d.state.turn;
      if(d.type==='state') {
        const terminal=this.terminal(d.state);if(terminal)return {controller,terminal,edges:[]};
        const moves=this.moves(d.state);
        if(!moves.length)return {controller,terminal:bothImmobileDraw&&!this.moves({...d.state,turn:1-d.state.turn}).length?2:d.state.turn===0?-1:1,edges:[]};
        if(d.state.turn===0)return {controller,terminal:0,edges:moves.map(m=>({
          label:coordinate(m.from)+' → '+coordinate(m.to),move:m,
          descriptor:{type:'action',state:d.state,move:m}}))};
        return {controller,terminal:0,edges:moves.flatMap(m=>this.outcomes(d.state,m).map(o=>({
          label:coordinate(m.from)+' → '+coordinate(m.to)+'｜'+o.observation,move:m,
          descriptor:{type:'state',state:o.state}})))};
      }
      return {controller,terminal:0,edges:this.outcomes(d.state,d.move).map(o=>({
        label:o.observation,descriptor:{type:'state',state:o.state}}))};
    }
  }
  function scenario(input) {
    const own=Array(60).fill(0);
    if(Array.isArray(input.own))input.own.forEach((v,p)=>own[p]=v);
    else for(const [where,name] of Object.entries(input.own||{}))own[parseCoordinate(where)]=kind(name)+1;
    const enemy=(input.enemy||[]).map(t=>({p:parseCoordinate(t.at??t.p),d:t.d??(t.types||[t.kind]).reduce((m,n)=>m|bit(kind(n)),0)}));
    let inventory=input.enemyInventory;
    if(!inventory) {
      if(enemy.some(t=>popcount(t.d)!==1))throw Error('有未知身份时需要提供 enemyInventory，总量包含已移除暗子');
      inventory=Array(12).fill(0);for(const t of enemy)inventory[kinds(t.d)[0]]++;
    }
    const model=new Model(inventory),state=model.normalize({own,enemy,turn:input.turn===1?1:0,winner:input.winner??null});
    if(!state)throw Error('暗子身份与总棋子数量矛盾');
    return {model,state,name:input.name||'自定义局面'};
  }
  function toScenario(model,state,name='局面') {
    const own={};state.own.forEach((v,p)=>{if(v)own[coordinate(p)]=NAMES[v-1];});
    return {name,turn:state.turn,winner:state.winner,own,
      enemyInventory:Object.fromEntries(NAMES.map((n,i)=>[n,model.inventory[i]]).filter(([,n])=>n)),
      enemy:state.enemy.map(t=>({at:t.p<0?'captured':coordinate(t.p),types:kinds(t.d).map(k=>NAMES[k])}))};
  }
  class Retrograde {
    constructor(model,state) {
      this.model=model;this.nodes=[];this.memo=new Map();this.frontier=[];this.head=0;this.events=[];
      this.expanded=0;this.edgeCount=0;this.started=Date.now();this.root=this.add({type:'state',state});
    }
    add(descriptor) {
      const key=this.model.descriptorKey(descriptor);if(this.memo.has(key))return this.memo.get(key);
      const id=this.nodes.length,terminal=descriptor.type==='state'?this.model.terminal(descriptor.state):0;
      const node={id,key,descriptor,controller:descriptor.type==='action'?1:descriptor.state.turn,
        expanded:!!terminal,value:terminal,rank:terminal?0:null,edges:[],parents:new Set(),policy:null};
      this.memo.set(key,id);this.nodes.push(node);if(!terminal)this.frontier.push(id);return id;
    }
    mark(n,value,rank,policy=null){if(n.value)return;n.value=value;n.rank=rank;n.policy=policy;this.events.push(n.id);}
    evaluate(n) {
      if(n.value||!n.expanded)return;
      if(!n.edges.length)throw Error('非终局节点缺少后继');
      const desired=n.controller===0?1:-1;
      const good=n.edges.map((e,i)=>({i,n:this.nodes[e.to]})).filter(x=>x.n.value===desired);
      if(good.length) {
        good.sort((a,b)=>a.n.rank-b.n.rank);this.mark(n,desired,good[0].n.rank+1,good[0].i);return;
      }
      if(n.edges.every(e=>this.nodes[e.to].value===-desired))
        this.mark(n,-desired,1+Math.max(...n.edges.map(e=>this.nodes[e.to].rank)));
    }
    propagate(){while(this.events.length){const n=this.nodes[this.events.pop()];for(const id of n.parents)this.evaluate(this.nodes[id]);}}
    expand(id) {
      const n=this.nodes[id];if(n.expanded||n.value)return;
      const info=this.model.describe(n.descriptor);n.expanded=true;this.expanded++;
      if(info.terminal){this.mark(n,info.terminal,0);this.propagate();return;}
      for(const edge of info.edges) {
        const to=this.add(edge.descriptor);n.edges.push({to,label:edge.label,move:edge.move});
        this.nodes[to].parents.add(id);this.edgeCount++;
      }
      this.evaluate(n);this.propagate();
    }
    step(milliseconds=20,maximumExpansions=Infinity) {
      const deadline=Date.now()+milliseconds,start=this.expanded;
      while(!this.nodes[this.root].value&&this.head<this.frontier.length&&Date.now()<deadline&&this.expanded-start<maximumExpansions)
        this.expand(this.frontier[this.head++]);
      const complete=this.head>=this.frontier.length;
      if(complete&&!this.nodes[this.root].value)for(const n of this.nodes)if(!n.value){n.value=2;n.rank=null;}
      return this.stats();
    }
    stats(){const root=this.nodes[this.root];return {value:root.value,status:root.value===1?'win':root.value===-1?'loss':root.value===2?'draw':'searching',
      nodes:this.nodes.length,expanded:this.expanded,edges:this.edgeCount,frontier:this.frontier.length-this.head,
      proofRank:root.rank,seconds:(Date.now()-this.started)/1000};}
    exportProof() {
      const root=this.nodes[this.root];if(![1,-1].includes(root.value))throw Error('尚无有限必胜／失败证明');
      const keep=new Map(),visit=id=>{
        if(keep.has(id))return;const n=this.nodes[id];
        const existential=n.value===(n.controller===0?1:-1);
        const edges=n.rank===0?[]:existential?[n.edges[n.policy]]:n.edges;
        if(edges.some(e=>!e))throw Error('证明策略缺失');
        keep.set(id,{id,descriptor:n.descriptor,value:n.value,rank:n.rank,edges:edges.map(e=>({...e}))});
        edges.forEach(e=>visit(e.to));
      };visit(this.root);
      return {format:'junqi-retrograde-proof',version:1,ruleset:RULESET,
        opponentInformation:'full-knowledge-of-our-pieces',enemyInventory:this.model.inventory.slice(),
        root:this.root,result:root.value,nodes:[...keep.values()]};
    }
    moves() {
      const n=this.nodes[this.root];return n.edges.map(e=>({label:e.label,move:e.move,value:this.nodes[e.to].value,rank:this.nodes[e.to].rank}));
    }
  }
  // Iterative deepening AND/OR search. A failed depth is not a game-theoretic
  // loss. The cache may evict entries; eviction changes work, never conclusions.
  class SearchCache {
    constructor(capacity=30000){this.capacity=capacity;this.entries=new Map();}
    get(key){return this.entries.get(key);}
    set(key,value){
      this.entries.set(key,value);
      while(this.entries.size>this.capacity)this.entries.delete(this.entries.keys().next().value);
    }
  }
  class WinSearch {
    constructor(model,state,cache=new SearchCache()) {
      this.model=model;this.initial=state;this.cache=cache;this.started=Date.now();
      this.visited=0;this.expanded=0;this.hits=0;this.horizon=1;this.completedHorizon=0;
      this.certificate=null;this.iterator=this.deepen();this.edgeCount=0;
    }
    terminal(descriptor,value){return {descriptor,value,rank:0,edges:[]};}
    *search(descriptor,remaining) {
      this.visited++;yield;
      const key=this.model.descriptorKey(descriptor),memo=this.cache.get(key);
      if(memo?.proof){this.hits++;return memo.proof;}
      if(memo?.failedThrough>=remaining){this.hits++;return null;}
      const state=descriptor.state,isState=descriptor.type==='state';
      let terminal=isState?this.model.terminal(state):0,moves=null;
      if(isState&&!terminal) {
        moves=this.model.moves(state);
        if(!moves.length)terminal=state.turn===0?-1:1;
      }
      if(terminal) {
        const proof=this.terminal(descriptor,terminal);this.cache.set(key,{proof});return proof;
      }
      if(remaining===0){this.cache.set(key,{failedThrough:Math.max(0,memo?.failedThrough??0)});return null;}
      this.expanded++;
      const controller=isState?state.turn:1,edges=[];
      const append=(edge,child)=>{edges.push({label:edge.label,move:edge.move,child});};
      const commit=(value=1)=>{
        const proof={descriptor,value,rank:1+Math.max(...edges.map(e=>e.child.rank)),edges};
        this.cache.set(key,{proof});return proof;
      };
      const failed=()=>{this.cache.set(key,{failedThrough:Math.max(remaining,memo?.failedThrough??0)});return null;};
      if(controller===0) {
        let unknown=false;
        for(const move of moves) {
          this.edgeCount++;
          const edge={label:coordinate(move.from)+' → '+coordinate(move.to),move};
          const child=yield* this.search({type:'action',state,move},remaining);
          if(child?.value===1){edges.length=0;append(edge,child);return commit();}
          if(child)append(edge,child);else unknown=true;
        }
        return unknown?failed():commit(-1);
      }
      // Generate each enemy move's observations lazily. One refutation is
      // sufficient to reject this candidate at the current depth.
      for(const move of isState?moves:[descriptor.move]) {
        for(const outcome of this.model.outcomes(state,move)) {
          this.edgeCount++;
          const edge={label:isState?coordinate(move.from)+' → '+coordinate(move.to)+'｜'+outcome.observation:outcome.observation,move:isState?move:undefined};
          const child=yield* this.search({type:'state',state:outcome.state},remaining-1);
          if(!child)return failed();
          if(child.value===-1){edges.length=0;append(edge,child);return commit(-1);}
          append(edge,child);
        }
      }
      if(!edges.length)throw Error('非终局节点缺少合法观测');
      return commit();
    }
    *deepen() {
      while(!this.certificate) {
        const proof=yield* this.search({type:'state',state:this.initial},this.horizon);
        if(proof){this.certificate=proof;return;}
        this.completedHorizon=this.horizon;this.horizon++;
        yield;
      }
    }
    step(milliseconds=25,maximumVisits=Infinity) {
      const deadline=Date.now()+milliseconds,start=this.visited;
      while(!this.certificate&&Date.now()<deadline&&this.visited-start<maximumVisits)this.iterator.next();
      return this.stats();
    }
    stats(){return {status:this.certificate?(this.certificate.value===1?'win':'loss'):'searching',value:this.certificate?.value??0,
      algorithm:'iterative-deepening-and-or',nodes:this.visited,expanded:this.expanded,edges:this.edgeCount,
      horizon:this.horizon,completedHorizon:this.completedHorizon,cacheHits:this.hits,cacheEntries:this.cache.entries.size,
      proofRank:this.certificate?.rank??null,seconds:(Date.now()-this.started)/1000};}
    exportProof() {
      if(!this.certificate)throw Error('尚无必胜证明');
      const nodes=[],ids=new Map();
      function visit(p) {
        if(ids.has(p))return ids.get(p);const id=nodes.length;ids.set(p,id);
        const n={id,descriptor:p.descriptor,value:p.value,rank:p.rank,edges:[]};nodes.push(n);
        n.edges=p.edges.map(e=>({label:e.label,move:e.move,to:visit(e.child)}));return id;
      }
      const root=visit(this.certificate);
      return {format:'junqi-retrograde-proof',version:1,ruleset:RULESET,
        opponentInformation:'full-knowledge-of-our-pieces',enemyInventory:this.model.inventory.slice(),root,result:this.certificate.value,nodes};
    }
    importProof(proof) {
      const checked=verifyProof(proof);if(!checked.valid)throw Error(checked.error);
      if(proof.enemyInventory.join(',')!==this.model.inventory.join(','))throw Error('残局库的敌方总棋子清单不同');
      const map=new Map(proof.nodes.map(n=>[n.id,n])),converted=new Map();
      const visit=id=>{
        if(converted.has(id))return converted.get(id);const n=map.get(id);
        const p={descriptor:n.descriptor,value:n.value,rank:n.rank,edges:n.edges.map(e=>({...e,child:visit(e.to)}))};
        converted.set(id,p);this.cache.set(this.model.descriptorKey(p.descriptor),{proof:p});return p;
      };visit(proof.root);return checked;
    }
  }
  function verifyProof(proof) {
    try {
      if(proof.format!=='junqi-retrograde-proof'||proof.version!==1||proof.ruleset!==RULESET||
        proof.opponentInformation!=='full-knowledge-of-our-pieces')throw Error('证明格式或规则不匹配');
      if(proof.terminalConvention!==undefined&&!['side-to-move-loses','both-immobile-draw'].includes(proof.terminalConvention))throw Error('未知的无棋可走判定规则');
      const model=new Model(proof.enemyInventory),map=new Map(proof.nodes.map(n=>[n.id,n]));
      if(map.size!==proof.nodes.length||!map.has(proof.root))throw Error('证明节点编号有误');
      const checked=new Set();
      function check(id) {
        if(checked.has(id))return;const n=map.get(id);if(!n)throw Error('缺少证明分支');
        if(![1,-1].includes(n.value)||!Number.isInteger(n.rank)||n.rank<0)throw Error('证明值无效');
        const d=n.descriptor;
        if(!['state','action'].includes(d.type))throw Error('节点类型无效');
        const normalized=model.normalize(d.state);if(!normalized||model.key(normalized)!==model.key(d.state))throw Error('状态不规范或身份约束矛盾');
        if(d.type==='action'&&!model.moves(d.state).some(m=>m.from===d.move.from&&m.to===d.move.to))throw Error('证明包含非法走法');
        const info=model.describe(d,proof.terminalConvention==='both-immobile-draw');
        if(info.terminal) {
          if(n.value!==info.terminal||n.rank!==0||n.edges.length)throw Error('终局判定不成立');
          checked.add(id);return;
        }
        if(n.rank===0||!n.edges.length)throw Error('非终局缺少递推依据');
        const expected=new Set(info.edges.map(e=>e.label+'|'+model.descriptorKey(e.descriptor)));
        const supplied=new Set();
        for(const edge of n.edges) {
          const child=map.get(edge.to);if(!child||child.value!==n.value||child.rank>=n.rank)throw Error('证明未严格向终局递减');
          const signature=edge.label+'|'+model.descriptorKey(child.descriptor);
          if(!expected.has(signature))throw Error('证明转移不符合规则');supplied.add(signature);check(edge.to);
        }
        const existential=n.value===(info.controller===0?1:-1);
        if(!existential&&(expected.size!==supplied.size||[...expected].some(k=>!supplied.has(k))))throw Error('遗漏对手应对或暗棋观测分支');
        checked.add(id);
      }
      check(proof.root);
      if(checked.size!==map.size)throw Error('证明包含未由起点覆盖的额外节点');
      if(map.get(proof.root).value!==proof.result)throw Error('证明根结论不一致');
      return {valid:true,nodes:checked.size,result:proof.result};
    }catch(error){return {valid:false,error:error.message};}
  }
  function importProof(solver,proof) {
    if(solver instanceof WinSearch)return solver.importProof(proof);
    const checked=verifyProof(proof);if(!checked.valid)throw Error(checked.error);
    if(proof.enemyInventory.join(',')!==solver.model.inventory.join(','))throw Error('残局库的敌方总棋子清单不同');
    const ids=new Map();for(const n of proof.nodes)ids.set(n.id,solver.add(n.descriptor));
    for(const n of proof.nodes) {
      const target=solver.nodes[ids.get(n.id)];if(target.value)continue;
      target.expanded=true;target.edges=n.edges.map(e=>({...e,to:ids.get(e.to)}));
      target.edges.forEach(e=>solver.nodes[e.to].parents.add(target.id));
      solver.mark(target,n.value,n.rank,n.value===(target.controller===0?1:-1)&&n.rank>0?0:null);
    }
    solver.propagate();return checked;
  }
  const ownSlots=Array.from({length:30},(_,i)=>30+i).filter(p=>!CAMPS.has(p));
  function standardOwn() {
    const own=Array(60).fill(0),remaining=COUNTS.slice();
    for(const [p,k] of [[56,FLAG],[55,MINE],[57,MINE],[59,MINE],[50,BOMB],[52,BOMB]]){own[p]=k+1;remaining[k]--;}
    const army=[];for(let k=9;k>=1;k--)for(let n=0;n<remaining[k];n++)army.push(k);
    for(const p of ownSlots)if(!own[p])own[p]=army.shift()+1;
    return own;
  }
  function initialScenario() {
    const own={};standardOwn().forEach((v,p)=>{if(v)own[coordinate(p)]=NAMES[v-1];});
    return {name:'完整暗棋开局',turn:0,own,enemyInventory:Object.fromEntries(NAMES.map((n,i)=>[n,COUNTS[i]])),
      enemy:Array.from({length:30},(_,p)=>p).filter(p=>!CAMPS.has(p)).map(p=>({at:coordinate(p),types:kinds(initialMask(p,1)).map(k=>NAMES[k])}))};
  }
  function validDeployment(own) {
    if(own.length!==60)return false;const counts=Array(12).fill(0);
    for(let p=0;p<60;p++)if(own[p]) {
      const k=own[p]-1;if(!ownSlots.includes(p)||!(initialMask(p,0)&bit(k)))return false;counts[k]++;
    }
    return counts.every((n,i)=>n===COUNTS[i]);
  }
  function* deployments(preferred) {
    const known=preferred&&validDeployment(preferred)?preferred:standardOwn();yield known.slice();
    const remaining=COUNTS.slice(),board=Array(60).fill(0);
    const slots=ownSlots.slice().sort((a,b)=>popcount(initialMask(a,0))-popcount(initialMask(b,0))||a-b);
    function possible(depth) {
      for(let k=0;k<12;k++)if(remaining[k]>slots.slice(depth).filter(p=>initialMask(p,0)&bit(k)).length)return false;
      return true;
    }
    function* fill(depth) {
      if(depth===slots.length){if(board.some((v,i)=>v!==known[i]))yield board.slice();return;}
      const p=slots[depth],allowed=initialMask(p,0);
      // Deterministic rank order; duplicate ranks use counts, not distinct IDs.
      for(const k of [0,11,10,9,8,7,6,5,4,3,2,1])if(remaining[k]&&(allowed&bit(k))) {
        board[p]=k+1;remaining[k]--;
        if(possible(depth+1))yield* fill(depth+1);
        remaining[k]++;board[p]=0;
      }
    }
    yield* fill(0);
  }
  class FormationSearch {
    constructor(model,state) {
      if(!validDeployment(state.own))throw Error('布阵搜索需要我方完整、合法的 25 子开局');
      if(state.turn!==0)throw Error('当前布阵搜索按我方先手计算');
      this.model=model;this.initial=state;this.generator=deployments(state.own);this.candidates=[];
      this.iteration=0;this.result=null;this.exhausted=false;this.started=Date.now();this.cache=new SearchCache();
    }
    addUntil(index) {
      while(this.candidates.length<=index&&!this.exhausted) {
        const next=this.generator.next();if(next.done){this.exhausted=true;break;}
        const state=this.model.normalize({...this.initial,own:next.value});
        this.candidates.push({state,solver:new WinSearch(this.model,state,this.cache)});
      }
    }
    step(milliseconds=25) {
      const deadline=Date.now()+milliseconds;
      while(!this.result&&Date.now()<deadline) {
        // Fair deterministic dovetailing: candidate i receives 1/2^(i+1) of turns.
        // No unfinished candidate is labelled a failure or discarded.
        let n=++this.iteration,index=0;while(n%2===0){index++;n/=2;}
        this.addUntil(index);const candidate=this.candidates[index];if(!candidate)continue;
        candidate.solver.step(Math.max(1,deadline-Date.now()),1);
        if(candidate.solver.stats().value===1)this.result={index,state:candidate.state,proof:candidate.solver.exportProof()};
        if(this.exhausted&&this.candidates.every(c=>c.solver.stats().value))break;
      }
      return this.stats();
    }
    stats(){return {status:this.result?'win':this.exhausted&&this.candidates.every(c=>c.solver.stats().value)?'exhausted':'searching',
      candidates:this.candidates.length,nodes:this.candidates.reduce((n,c)=>n+c.solver.visited,0),
      expanded:this.candidates.reduce((n,c)=>n+c.solver.expanded,0),seconds:(Date.now()-this.started)/1000,
      results:this.candidates.slice(0,20).map((c,index)=>({index,...c.solver.stats()})),winner:this.result?.index};}
  }
  const EXAMPLES={
    hidden:{name:'暗棋残局：兵站进攻夺旗',turn:0,own:{B12:'flag',C2:'marshal',A2:'engineer'},
      enemyInventory:{flag:1,mine:1,company:1},enemy:[{at:'B1',types:['flag']},{at:'A1',types:['mine','company']},{at:'E1',types:['mine','company']}]},
    dilemma:{name:'不能偷看身份再选边',turn:0,own:{B12:'flag',C1:'marshal'},
      enemyInventory:{flag:1,mine:1,engineer:1},enemy:[{at:'B1',types:['flag','mine']},{at:'D1',types:['flag','mine']},{at:'B11',types:['engineer']}]},
    reveal:{name:'司令阵亡后的亮旗分支',turn:0,own:{B12:'flag',A3:'bomb',C1:'engineer'},
      enemyInventory:{flag:1,mine:1,marshal:1},enemy:[{at:'B1',types:['flag','mine']},{at:'D1',types:['flag','mine']},{at:'A2',types:['marshal']}]}
  };
  return {VERSION,RULESET,NAMES,LABELS,COUNTS,FLAG,ENGINEER,MARSHAL,BOMB,MINE,ALL,MOBILE,CAMPS,HQ,roads,rails,
    coordinate,parseCoordinate,kind,kinds,bit,popcount,initialMask,movement,combat,Model,scenario,toScenario,
    Retrograde,WinSearch,SearchCache,verifyProof,importProof,standardOwn,initialScenario,validDeployment,deployments,FormationSearch,EXAMPLES};
}
if(typeof module==='object'&&module.exports)module.exports=createJunqi();
else globalThis.Junqi=createJunqi();
