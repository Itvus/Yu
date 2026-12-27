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
console.log("[Yu]",{loaders:reqs.length,modules:mods.length,Dispatcher:!!D,API:!!API,Session:!!S});
if(!D||!API||!S)return console.error("Modules not found, see the line above.");
const box=document.createElement("div");
box.id="yu";
box.innerHTML=`<style>
#yu{position:fixed;top:60px;right:20px;z-index:99999;width:250px;background:#1e1f22;color:#f2f3f5;border:1px solid #3f4147;border-radius:12px;box-shadow:0 8px 24px #0008;font:13px sans-serif;overflow:hidden}
#yu header{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:linear-gradient(135deg,#e5383b,#8b0000);font-weight:700;font-size:15px;cursor:move;user-select:none}
#yu header span{cursor:pointer}
#yu main{padding:4px 14px 12px}
#yu label{display:block;margin-top:8px;font-size:11px;color:#b5bac1}
#yu input{width:100%;box-sizing:border-box;margin-top:3px;padding:7px 9px;background:#111214;color:#fff;border:1px solid #3f4147;border-radius:6px;outline:none}
#yu input:focus{border-color:#e5383b}
#yu button{width:100%;margin-top:12px;padding:8px;background:#d62828;color:#fff;border:0;border-radius:6px;font-weight:700;cursor:pointer}
#yu button.on{background:#4e5058}
#yu #ql,#yu #qr{margin-top:8px;text-align:center;font-size:12px;color:#b5bac1}
#yu #qr{max-height:90px;overflow:auto;white-space:pre-wrap;color:#f2f3f5}
</style><header>Yu<span id="qx">✕</span></header><main><label>Channel ID<input id="qc"></label><label>Bot ID<input id="qb"></label><label>Button text<input id="qt"></label><button id="qs">Start</button><div id="ql">Stopped</div><div id="qr"></div></main>`;
document.body.appendChild(box);
const $=s=>box.querySelector(s),done=new Set(),log=t=>{$("#ql").textContent=t;console.log("[Yu]",t)};
const norm=t=>(t||"").toLowerCase().replace(/\s+/g," ").trim();
const frame=document.createElement("iframe");
frame.style.display="none";
box.appendChild(frame);
const ids=["qc","qb","qt"];
let store;
try{
  store=frame.contentWindow.localStorage;
  const saved=JSON.parse(store.getItem("yu")||"{}");
  ids.forEach(i=>$("#"+i).value=saved[i]||"");
}catch(err){console.warn("[Yu] settings unavailable",err)}
box.addEventListener("input",()=>{try{store.setItem("yu",JSON.stringify(Object.fromEntries(ids.map(i=>[i,$("#"+i).value]))))}catch{}});
box.addEventListener("keydown",e=>e.stopPropagation());
let on=false,audio,last=0;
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
const handle=async e=>{
  const start=performance.now(),m=e.message,bot=$("#qb").value.trim(),text=norm($("#qt").value);
  if(!on||!m||m.channel_id!==$("#qc").value.trim()||(m.author?.id!==bot&&m.application_id!==bot))return;
  if(m.flags&64){
    const reply=[m.content,...(m.embeds||[]).flatMap(x=>[x.title,x.description]),...texts(m.components)].filter(Boolean).join("\n");
    if(reply&&Date.now()-last<15000){$("#qr").textContent=reply;console.log("[Yu] reply:",reply)}
    return;
  }
  if(!text)return;
  const b=button(m.components,text);
  if(!b||done.has(m.id))return;
  done.add(m.id);
  last=Date.now();
  $("#qr").textContent="";
  try{
    await API.post({url:"/interactions",body:{type:3,nonce:String(BigInt(Date.now()-1420070400000)<<22n),guild_id:e.guildId||m.guild_id,channel_id:m.channel_id,message_id:m.id,message_flags:m.flags||0,application_id:m.application_id||m.author.id,session_id:S.getSessionId(),data:{component_type:2,custom_id:b.custom_id||b.customId}}});
    log("Click sent in "+Math.round(performance.now()-start)+" ms");
    beep();
  }catch(err){log("Click failed, see console");console.error(err)}
};
const events=["MESSAGE_CREATE","MESSAGE_UPDATE"];
events.forEach(n=>D.subscribe(n,handle));
$("#qs").onclick=()=>{
  if(!on&&!norm($("#qt").value))return log("Enter button text first");
  on=!on;
  if(on){done.clear();audio??=new AudioContext();audio.resume()}
  $("#qs").textContent=on?"Stop":"Start";
  $("#qs").classList.toggle("on",on);
  log(on?"Watching...":"Stopped");
};
$("header").onpointerdown=e=>{
  if(e.target.id==="qx")return;
  const r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  const move=v=>{box.style.left=v.clientX-x+"px";box.style.top=v.clientY-y+"px";box.style.right="auto"};
  const up=()=>{removeEventListener("pointermove",move);removeEventListener("pointerup",up)};
  addEventListener("pointermove",move);
  addEventListener("pointerup",up);
};
window.__qj={destroy(){events.forEach(n=>D.unsubscribe(n,handle));audio?.close();box.remove()}};
$("#qx").onclick=window.__qj.destroy;
})();
