(() => {
  "use strict";
  if (document.getElementById("cierra-chat-launcher")) return;
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 1-8 8H5l1.6-3.3A8 8 0 1 1 20 11Z"/><path d="M8 11h8M8 14h5"/></svg>';
  const root = document.createElement("div");
  root.innerHTML = '<button type="button" id="cierra-chat-launcher" aria-controls="cierra-chat-panel" aria-expanded="false">'+icon+'<span>Book Now</span></button><section id="cierra-chat-panel" role="dialog" aria-label="Cierra booking chat" hidden><header class="cierra-chat-header"><span class="cierra-chat-avatar" aria-hidden="true">✦</span><div class="cierra-chat-heading"><strong>Cierra</strong><small id="cierra-chat-status">Booking assistant</small></div><button type="button" class="cierra-chat-close" aria-label="Close chat">×</button></header><div id="cierra-chat-log" role="log" aria-live="polite" aria-label="Conversation"></div><div class="cierra-chat-actions"></div><a id="cierra-chat-fallback" href="https://nevarez-marketing.square.site/s/appointments" hidden>Open the existing booking page ↗</a><form id="cierra-chat-form"><input id="cierra-chat-message" type="text" maxlength="1000" autocomplete="off" aria-label="Message to Cierra" placeholder="Type your message…" disabled><button type="submit" disabled>Send</button></form><div class="cierra-chat-note">Share only details needed for scheduling. <a href="/privacy-policy" target="_blank" rel="noopener">Privacy policy</a></div></section>';
  document.body.append(root);
  const launcher = root.querySelector("#cierra-chat-launcher"), panel = root.querySelector("#cierra-chat-panel"), log = root.querySelector("#cierra-chat-log"), form = root.querySelector("#cierra-chat-form"), input = root.querySelector("#cierra-chat-message"), send = form.querySelector("button"), actions = root.querySelector(".cierra-chat-actions"), status = root.querySelector("#cierra-chat-status"), fallback = root.querySelector("#cierra-chat-fallback"), close = root.querySelector(".cierra-chat-close");
  let session = null, busy = false, ready = false, started = false;
  const append = (text, user=false) => { const node=document.createElement("div");node.className="cierra-chat-message"+(user?" is-user":"");node.textContent=text;log.append(node);log.scrollTop=log.scrollHeight; };
  const controls = () => {input.disabled=send.disabled=!ready||busy;actions.querySelectorAll("button").forEach(b=>b.disabled=busy||!ready);};
  const showOffline = (uncertain=false) => {ready=false;status.textContent="Live chat unavailable";append(uncertain?"I couldn\u2019t verify the result. Please call 805-891-6265 to check before making another booking.":"Live Cierra chat is temporarily unavailable. You can still use our existing booking page below.");fallback.hidden=uncertain;actions.replaceChildren();controls();};
  async function request(payload) {
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),55000);
    try {const res = await fetch("https://api.nevarezmarketing.com/api/web-chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),cache:"no-store",credentials:"omit",signal:controller.signal});
    if(!res.ok) throw new Error("Chat unavailable");
    return await res.json();} finally {clearTimeout(timeout);}
  }
  function render(data) {
    if(typeof data.session!=="string"||data.session.length>2048||typeof data.message!=="string")throw new Error("Invalid chat response");
    session=data.session;ready=true;status.textContent="Booking assistant";
    // A success badge is driven solely by the verified booking result, never a model's free-text claim.
    append(data.message.slice(0,2500));
    if(data.booking && data.booking.status==="confirmed" && typeof data.booking.displayTime==="string") append("Appointment confirmed: "+data.booking.displayTime);
    actions.replaceChildren();
    (Array.isArray(data.options)?data.options:[]).slice(0,5).forEach(option=>{
      if(typeof option.label!=="string"||typeof option.value!=="string")return;
      const b=document.createElement("button");b.type="button";b.textContent=option.label.slice(0,80);b.addEventListener("click",()=>turn(option.value,option.label));actions.append(b);
    });
    requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight;});
  }
  async function start() {
    if(started)return;started=true;busy=true;status.textContent="Connecting…";controls();
    try{render(await request({action:"start"}));}catch{showOffline();}finally{busy=false;controls();}
  }
  async function turn(message,label=message) {
    if(!ready||busy||!message.trim()||message.length>1000)return;
    append(label,true);busy=true;actions.replaceChildren();controls();status.textContent="Cierra is responding…";
    try{render(await request({action:"message",session,message}));}catch{showOffline(message.toLowerCase()==="confirm booking");}finally{busy=false;controls();if(ready&&!panel.hidden)input.focus();}
  }
  function toggle(open) {panel.hidden=!open;launcher.hidden=open;launcher.setAttribute("aria-expanded",String(open));if(open){close.focus();start();}else launcher.focus();}
  launcher.addEventListener("click",()=>toggle(true));close.addEventListener("click",()=>toggle(false));panel.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();toggle(false);}});form.addEventListener("submit",e=>{e.preventDefault();const message=input.value.trim();if(!message||busy||!ready)return;input.value="";turn(message);});
})();