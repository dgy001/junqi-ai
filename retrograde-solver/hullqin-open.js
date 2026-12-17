/* Fully visible layout mode, matched to HullQin's public rule=1 module. */
function createHullqinOpen(J) {
  'use strict';
  const SITE='hullqin-layout-open-v1', MAX_PLIES=1023;
  const DEFAULT={"name":"网站默认布阵 · 双人布局明棋","turn":0,"site":"hullqin-layout-open-v1","round":0,"own":{"E12":"company","D12":"platoon","C12":"mine","B12":"flag","A12":"mine","E11":"engineer","D11":"regiment","C11":"platoon","B11":"mine","A11":"platoon","E10":"company","C10":"battalion","A10":"regiment","E9":"brigade","D9":"company","B9":"engineer","A9":"battalion","E8":"marshal","C8":"bomb","A8":"bomb","E7":"division","D7":"division","C7":"engineer","B7":"brigade","A7":"general"},"enemy":[{"at":"E6","kind":"general"},{"at":"D6","kind":"brigade"},{"at":"C6","kind":"engineer"},{"at":"B6","kind":"division"},{"at":"A6","kind":"division"},{"at":"E5","kind":"bomb"},{"at":"C5","kind":"bomb"},{"at":"A5","kind":"marshal"},{"at":"E4","kind":"battalion"},{"at":"D4","kind":"engineer"},{"at":"B4","kind":"company"},{"at":"A4","kind":"brigade"},{"at":"E3","kind":"regiment"},{"at":"C3","kind":"battalion"},{"at":"A3","kind":"company"},{"at":"E2","kind":"platoon"},{"at":"D2","kind":"mine"},{"at":"C2","kind":"platoon"},{"at":"B2","kind":"regiment"},{"at":"A2","kind":"engineer"},{"at":"E1","kind":"mine"},{"at":"D1","kind":"flag"},{"at":"C1","kind":"mine"},{"at":"B1","kind":"platoon"},{"at":"A1","kind":"company"}]};
  const EXAMPLE={name:'明棋残局：司令与工兵协同',site:SITE,round:0,turn:0,
    own:{B12:'flag',C7:'marshal',A7:'engineer'},
    enemy:[{at:'B1',kind:'flag'},{at:'C2',kind:'marshal'}]};
  function isOpen(state){return state.enemy.every(t=>J.popcount(t.d)===1);}
  function round(value=0){
    if(!Number.isInteger(value)||value<0||value>MAX_PLIES)throw Error('已走步数必须是 0–1023 的整数');
    return value;
  }
  function initial(){return JSON.parse(JSON.stringify(DEFAULT));}
  function example(){return JSON.parse(JSON.stringify(EXAMPLE));}
  function verify(proof,played=proof.site?.round??0){
    const checked=J.verifyProof(proof);if(!checked.valid)return checked;
    try{
      round(played);
      if(proof.terminalConvention && proof.terminalConvention!=='side-to-move-loses')throw Error('网站规则要求轮到无棋可走的一方失败，不能使用双方无棋可走算和的变体');
      if(proof.site && (proof.site.id!==SITE||proof.site.maxPlies!==MAX_PLIES))throw Error('网站规则版本不匹配');
      if(proof.nodes.some(n=>!isOpen(n.descriptor.state)))throw Error('布局明棋证明不能含未知身份');
      const byId=new Map(proof.nodes.map(n=>[n.id,n])),memo=new Map();
      function length(id){
        if(memo.has(id))return memo.get(id);
        const n=byId.get(id),cost=n.descriptor.type==='action'||n.descriptor.state.turn===1?1:0;
        const steps=n.edges.length?Math.max(...n.edges.map(e=>cost+length(e.to))):0;
        memo.set(id,steps);return steps;
      }
      const plies=length(proof.root),remaining=MAX_PLIES-played;
      if(plies>remaining)throw Error('策略最长 '+plies+' 步，超过网站剩余 '+remaining+' 步，不能标为网站必胜');
      return {...checked,site:SITE,round:played,plies,remaining,siteCompatible:true};
    }catch(error){return {valid:false,error:error.message};}
  }
  class OpenSearch extends J.WinSearch {
    constructor(model,state,played=0){
      if(!isOpen(state))throw Error('布局明棋要求敌方每枚棋子身份确定；不能把暗棋自动翻开');
      super(model,state);
      this.played=round(played);this.remaining=MAX_PLIES-this.played;
      this.horizon=Math.min(1,this.remaining);this.exhausted=false;
    }
    *deepen(){
      while(this.horizon<=this.remaining){
        const proof=yield* this.search({type:'state',state:this.initial},this.horizon);
        if(proof){this.certificate=proof;return;}
        this.completedHorizon=this.horizon;this.horizon++;yield;
      }
      this.exhausted=true;
    }
    step(milliseconds=25,maximumVisits=Infinity){
      const end=Date.now()+milliseconds,start=this.visited;
      while(!this.certificate&&!this.exhausted&&Date.now()<end&&this.visited-start<maximumVisits)this.iterator.next();
      return this.stats();
    }
    stats(){
      const stats=super.stats();
      return {...stats,status:this.exhausted?'site-limit':stats.status,
        site:SITE,round:this.played,remainingPlies:this.remaining};
    }
    importProof(){throw Error('网站模式暂不复用未带剩余步数约束的缓存证明');}
    exportProof(){
      const proof=super.exportProof();
      proof.site={id:SITE,round:this.played,maxPlies:MAX_PLIES,rule:1};
      const check=verify(proof);if(!check.valid)throw Error(check.error);
      return proof;
    }
  }
  return {SITE,MAX_PLIES,isOpen,round,initial,example,verify,OpenSearch};
}
if(typeof module==='object'&&module.exports)module.exports=createHullqinOpen(require('./engine.js'));
else globalThis.HullqinOpen=createHullqinOpen(globalThis.Junqi);
