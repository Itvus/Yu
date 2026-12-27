(()=>{
window.__qj?.destroy();
const reqs=[];
webpackChunkdiscord_app.push([[Symbol()],{},r=>reqs.push(r)]);
webpackChunkdiscord_app.pop();
const mods=reqs.flatMap(r=>Object.values(r.c||{}));
const find=test=>{
  for(const m of mods){
    let list=[];
    try{
      const e=m.exports;
      if(!e||e===window)continue;
      list=[e];
      if(typeof e==="object")for(const k in e){try{list.push(e[k])}catch{}}
    }catch{}
    for(const x of list){try{if(x&&x!==window&&test(x)&&x.__qjNope===undefined)return x}catch{}}
  }
};
const fn=(x,...k)=>k.every(n=>typeof x[n]==="function");
const D=find(x=>fn(x,"subscribe","dispatch")&&x._actionHandlers);
const API=find(x=>fn(x,"get","post","put","patch","del"));
const S=find(x=>fn(x,"getSessionId"));
const U=find(x=>fn(x,"getCurrentUser","getUser"));
console.log("[Yu]",{loaders:reqs.length,modules:mods.length,Dispatcher:!!D,API:!!API,Session:!!S,User:!!U});
if(!D||!API||!S)return console.error("Modules not found, see the line above.");
const box=document.createElement("div");
box.id="yu";
box.innerHTML=`<style>
#yu{position:fixed;top:60px;right:20px;z-index:99999;width:250px;background:#1e1f22;color:#f2f3f5;border:1px solid #3f4147;border-radius:12px;box-shadow:0 8px 24px #0008;font:13px sans-serif;overflow:hidden}
#yu header{display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(135deg,#e5383b,#8b0000);font-weight:700;font-size:15px;cursor:move;user-select:none}
#yu header b{flex:1}
#yu header span,#yu .del{cursor:pointer}
#yu main{padding:4px 14px 12px}
#yu #list{max-height:50vh;overflow:auto;scrollbar-width:none}
#yu #list::-webkit-scrollbar,#yu #qr::-webkit-scrollbar{display:none}
#yu .q+.q{margin-top:12px;border-top:1px solid #3f4147}
#yu .del{display:block;margin-top:6px;text-align:right;font-size:11px;color:#e5383b}
#yu .q:only-child .del{display:none}
#yu label{display:block;margin-top:8px;font-size:11px;color:#b5bac1}
#yu input{width:100%;box-sizing:border-box;margin-top:3px;padding:7px 9px;background:#111214;color:#fff;border:1px solid #3f4147;border-radius:6px;outline:none}
#yu input:focus{border-color:#e5383b}
#yu button{width:100%;margin-top:12px;padding:8px;background:#d62828;color:#fff;border:0;border-radius:6px;font-weight:700;cursor:pointer}
#yu button.on{background:#4e5058}
#yu #ql{margin-top:8px;text-align:center;font-size:12px;color:#b5bac1}
#yu #qv{display:none;margin-left:6px;padding:0 4px;cursor:pointer;color:#f2f3f5}
#yu #qr{display:none;margin-top:6px;padding:6px 8px;max-height:120px;overflow:auto;scrollbar-width:none;white-space:pre-wrap;word-break:break-word;background:#111214;border-radius:6px;font-size:12px}
#yu #qr.open{display:block}
</style><header><b>Yu</b><span id="qa" title="Add queue">＋</span><span id="qx" title="Close">✕</span></header><main><div id="list"></div><button id="qs">Start</button><div id="ql"><span id="qm">Stopped</span><span id="qv">▸</span></div><div id="qr"></div></main>`;
document.body.appendChild(box);
const $=s=>box.querySelector(s),done=new Set(),sent=new Set(),replies=new Set(),log=t=>{$("#qm").textContent=t;console.log("[Yu]",t)};
const norm=t=>(t||"").toLowerCase().replace(/\s+/g," ").trim();
const queues=()=>[...box.querySelectorAll(".q")].map(q=>({c:q.querySelector(".qc").value.trim(),b:q.querySelector(".qb").value.trim(),t:q.querySelector(".qt").value}));
const frame=document.createElement("iframe");
frame.style.display="none";
box.appendChild(frame);
let store;
const save=()=>{try{store.setItem("yu",JSON.stringify(queues().map(q=>({qc:q.c,qb:q.b,qt:q.t}))))}catch{}};
const add=(v={})=>{
  const q=document.createElement("div");
  q.className="q";
  q.innerHTML=`<label>Channel ID<input class="qc"></label><label>Bot ID<input class="qb"></label><label>Button text<input class="qt"></label><span class="del">remove</span>`;
  ["qc","qb","qt"].forEach(k=>q.querySelector("."+k).value=v[k]||"");
  q.querySelector(".del").onclick=()=>{q.remove();save()};
  $("#list").appendChild(q);
};
let saved=[];
try{
  store=frame.contentWindow.localStorage;
  saved=[].concat(JSON.parse(store.getItem("yu")||"[]"));
}catch(err){console.warn("[Yu] settings unavailable",err)}
(saved.length?saved:[{}]).forEach(add);
$("#qa").onclick=()=>{add();save();$("#list").scrollTop=$("#list").scrollHeight};
$("#qv").onclick=()=>{$("#qv").textContent=$("#qr").classList.toggle("open")?"▾":"▸"};
box.addEventListener("input",save);
box.addEventListener("keydown",e=>e.stopPropagation());
let on=false,audio,last=0,cur={};
const beep=()=>{
  if(!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.value=880;
  g.gain.setValueAtTime(0.1,t);
  g.gain.exponentialRampToValueAtTime(0.001,t+0.2);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t+0.2);
};
const button=(list,text)=>{
  for(const c of list||[]){
    if(c.type===2&&!c.disabled&&(c.custom_id||c.customId)&&norm(c.label).includes(text))return c;
    const f=button([...(c.components||[]),...(c.accessory?[c.accessory]:[])],text);
    if(f)return f;
  }
};
const texts=list=>(list||[]).flatMap(c=>[...(c.type===10?[c.content]:[]),...texts(c.components)]);
const read=m=>[m.content,...(m.embeds||[]).flatMap(x=>[x.title,x.description,...(x.fields||[]).flatMap(f=>[f.name,f.value])]),...texts(m.components)].filter(Boolean).join("\n");
const show=m=>{
  const t=read(m);
  if(!t||Date.now()-last>30000)return;
  $("#qr").textContent=t;
  $("#qv").style.display="inline";
};
const reset=()=>{
  $("#qr").textContent="";
  $("#qr").classList.remove("open");
  $("#qv").textContent="▸";
  $("#qv").style.display="none";
};
const status=()=>log(cur.ms===undefined?"Clicking..."+cur.state:"Click sent in "+cur.ms+" ms"+cur.state);
const press=async(e,m,b,start)=>{
  const id=b.custom_id||b.customId,key=m.id+id;
  if(done.has(key))return;
  done.add(key);
  sent.add(m.id);
  last=Date.now();
  reset();
  const nonce=String(BigInt(Date.now()-1420070400000)<<22n),mine=cur={nonce,state:""};
  try{
    await API.post({url:"/interactions",body:{type:3,nonce,guild_id:e.guildId||m.guild_id,channel_id:m.channel_id,message_id:m.id,message_flags:m.flags||0,application_id:m.application_id||m.author.id,session_id:S.getSessionId(),data:{component_type:2,custom_id:id}}});
    mine.ms=Math.round(performance.now()-start);
    if(mine===cur)status();
    beep();
  }catch(err){log("Click failed, see console");console.error(err)}
};
const handle=e=>{
  const start=performance.now(),m=e.message;
  if(!on)return;
  if(e.type?.startsWith("INTERACTION_")){
    if(e.nonce===cur.nonce){cur.state=e.type==="INTERACTION_SUCCESS"?" ✓":" ✗ failed";status()}
    return;
  }
  if(!m)return;
  if(replies.has(m.id))return show(m);
  const me=U?.getCurrentUser()?.id;
  if(!sent.has(m.id)&&Date.now()-last<30000&&(m.flags&64||(me&&(m.interaction_metadata?.user?.id||m.interaction?.user?.id)===me))&&queues().some(q=>q.c===m.channel_id)){
    replies.add(m.id);
    return show(m);
  }
  for(const q of queues()){
    if(q.c!==m.channel_id||(m.author?.id!==q.b&&m.application_id!==q.b))continue;
    const text=norm(q.t),b=text&&button(m.components,text);
    if(b)press(e,m,b,start);
  }
};
const events=["MESSAGE_CREATE","MESSAGE_UPDATE","INTERACTION_SUCCESS","INTERACTION_FAILURE"];
events.forEach(n=>D.subscribe(n,handle));
$("#qs").onclick=()=>{
  if(!on&&!queues().some(q=>q.c&&q.b&&norm(q.t)))return log("Fill in a queue first");
  on=!on;
  if(on){[done,sent,replies].forEach(s=>s.clear());cur={};reset();audio??=new AudioContext();audio.resume()}
  $("#qs").textContent=on?"Stop":"Start";
  $("#qs").classList.toggle("on",on);
  log(on?"Watching...":"Stopped");
};
$("header").onpointerdown=e=>{
  if(e.target.tagName==="SPAN")return;
  const r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const move=v=>{box.style.left=v.clientX-x+"px";box.style.top=v.clientY-y+"px";box.style.right="auto"};
  const up=()=>{removeEventListener("pointermove",move);removeEventListener("pointerup",up)};
  addEventListener("pointermove",move);
  addEventListener("pointerup",up);
};
window.__qj={destroy(){events.forEach(n=>D.unsubscribe(n,handle));audio?.close();box.remove()}};
$("#qx").onclick=window.__qj.destroy;
})();
