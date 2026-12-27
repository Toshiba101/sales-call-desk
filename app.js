/* Sales Call Desk: type a company, get a briefing card while the phone is ringing.
   The card is built around what YOU sell (My company tab) and who you already know (My list tab).
   With server.py and API keys it researches any company live; without them it runs on samples.js. */
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem("calldesk_"+k))??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem("calldesk_"+k,JSON.stringify(v))}catch(e){}};

let live=false, S, list, saved, recent, ctl=null, sel=-1, items=[];

/* ---------- which company are we selling for ---------- */
function useSeller(s,sample){
  S=s; const k=sample?"sample_"+norm(s.name):"mine"; S.key=k; S.sample=!!sample;
  if(sample) save("active",SAMPLES.indexOf(s)); else {save("seller",s);save("active","mine");}
  list=load(k+"_list",sample?s.list:[]); saved=load(k+"_cards",{}); recent=load(k+"_recent",[]);
  // Customers found on the seller's own website join the list as past customers.
  const have=new Set(list.map(r=>norm(r.company)));
  (s.customers||[]).forEach(c=>{if(!have.has(norm(c))){list.push({company:c,contact:"",title:"",notes:"",customer:"Named on your website"});have.add(norm(c));}});
  $("who").textContent=`Selling for ${s.name}${sample?" · fictional sample":""}`;
  document.querySelectorAll("[data-sample]").forEach(b=>b.classList.toggle("on",sample&&SAMPLES[+b.dataset.sample]===s));
  $("seller").innerHTML=`<h2 style="margin:0">${esc(s.name)}</h2><p class="what">${esc(s.about)}</p>${s.ideal_customer?`<section><h3>Ideal customer</h3>${esc(s.ideal_customer)}</section>`:""}
    <section><h3>What you sell</h3><ul>${s.products.map(p=>`<li><b>${esc(p.name)}</b> ${esc(p.what)} <span class="empty">${esc(p.who_for)}</span></li>`).join("")}</ul></section>
    ${(s.customers||[]).length?`<section><h3>Customers named on your website</h3><p>${s.customers.map(esc).join(" · ")}</p></section>`:""}
    ${(s.competitors||[]).length?`<section><h3>Your competitors</h3><ul>${s.competitors.map(c=>`<li><b>${esc(c.name)}</b> <span class="empty">${esc(c.why)}</span>${/^https?:\/\//i.test(c.url)?` <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">source</a>`:""}</li>`).join("")}</ul></section>`:""}`;
  drawRecent(); drawList(); idle();
}
async function api(path,body,signal){
  const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal});
  const d=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(d.error||"That didn't work. Please try again.");
  return d;
}
$("samples").insertAdjacentHTML("beforeend",SAMPLES.map((s,i)=>`<button type="button" class="chip" data-sample="${i}">${esc(s.label)}</button>`).join(""));
$("samples").addEventListener("click",e=>{const b=e.target.closest("[data-sample]");if(b){$("setupMsg").innerHTML="";useSeller(SAMPLES[+b.dataset.sample],true);}});
$("setupForm").addEventListener("submit",async e=>{
  e.preventDefault(); const url=$("site").value.trim(), products=$("products").value.trim();
  if(!url&&!products){$("setupMsg").innerHTML='<div class="err">Enter your website, your products, or both.</div>';return;}
  if(!live){$("setupMsg").innerHTML='<div class="info">Setting up a real company needs the server and an API key (see the README). Meanwhile, try a fictional company.</div>';return;}
  $("build").disabled=true;$("setupMsg").innerHTML='<div class="status"><span class="dot"></span>Learning what you sell…</div>';
  try{
    const p=await api("api/profile",{url,products});
    for(const x of ["cards","recent"]) save("mine_"+x,x==="cards"?{}:[]);   // old cards were built around other products
    useSeller(p,false);$("setupMsg").innerHTML='<div class="info">Your desk is ready. Add your list, or go straight to Call Desk.</div>';
  }catch(err){$("setupMsg").innerHTML=`<div class="err">${esc(err.message)}</div>`;}
  finally{$("build").disabled=false;}
});

/* ---------- my list ---------- */
function parseRows(text){
  const sep=text.includes("\t")?"\t":","; const rows=[[""]]; let quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i],row=rows[rows.length-1];
    if(quoted){ if(c==='"'&&text[i+1]==='"'){row[row.length-1]+='"';i++;} else if(c==='"') quoted=false; else row[row.length-1]+=c; }
    else if(c==='"'&&row[row.length-1]==="") quoted=true;
    else if(c===sep) row.push("");
    else if(c==="\n") rows.push([""]);
    else if(c!=="\r") row[row.length-1]+=c;
  }
  return rows.map(r=>r.map(x=>x.trim())).filter(r=>r[0]&&!/^company( name)?$/i.test(r[0])).map(([company,contact="",title="",notes="",customer=""])=>({company,contact,title,notes,customer}));
}
function drawList(){
  $("rows").innerHTML=list.length?list.map(r=>`<div class="ev-row"><div><button type="button" class="chip" data-open="${esc(r.company)}">${esc(r.company)}</button></div><div><div>${esc([r.contact,r.title].filter(Boolean).join(", "))||'<span class="empty">No contact yet</span>'}</div><div class="ev-meta">${esc(r.notes)}</div>${r.customer?`<span class="pill strong">${esc(r.customer)}</span>`:""}</div></div>`).join(""):'<p class="empty">Your list is empty.</p>';
}
$("saveList").addEventListener("click",()=>{
  const add=parseRows($("paste").value); if(!add.length){$("listMsg").innerHTML='<div class="err">Paste at least one row with a company name.</div>';return;}
  const key=r=>norm(r.company)+"|"+norm(r.contact), map=new Map(list.map(r=>[key(r),r])); add.forEach(r=>map.set(key(r),r));
  list=[...map.values()]; save(S.key+"_list",list); $("paste").value=""; $("listMsg").innerHTML=`<div class="info">${add.length} row${add.length>1?"s":""} added.</div>`; drawList();
});
$("clearList").addEventListener("click",()=>{if(confirm("Remove every company from this list?")){list=[];save(S.key+"_list",list);$("listMsg").innerHTML="";drawList();}});
$("rows").addEventListener("click",e=>{const b=e.target.closest("[data-open]");if(b){tab("desk");openCompany(b.dataset.open);}});

/* ---------- search ---------- */
const known=name=>list.filter(r=>norm(r.company)===norm(name));
function suggest(){
  const v=$("q").value.trim(),k=norm(v); if(!k){$("sug").hidden=true;items=[];return;}
  const names=[...new Set([...list.map(r=>r.company),...Object.values(saved).map(c=>c.name)])];
  items=[...names.filter(n=>norm(n).startsWith(k)),...names.filter(n=>!norm(n).startsWith(k)&&norm(n).includes(k))].slice(0,7);
  const exact=items.some(n=>norm(n)===k);
  $("sug").innerHTML=items.map((n,i)=>`<button type="button" data-n="${esc(n)}" class="${i===sel?"on":""}"><span>${esc(n)}</span><small>${esc((known(n)[0]||{}).contact||"")}</small></button>`).join("")+(exact?"":`<button type="button" class="new" data-n="${esc(v)}"><span>Research “${esc(v)}”</span><small>not on your list</small></button>`);
  $("sug").hidden=false;
}
$("q").addEventListener("input",()=>{sel=-1;suggest();});
$("q").addEventListener("keydown",e=>{
  if((e.key==="ArrowDown"||e.key==="ArrowUp")&&items.length){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;suggest();}
  else if(e.key==="Enter"){e.preventDefault();openCompany(sel>=0?items[sel]:$("q").value.trim());}
  else if(e.key==="Escape") $("sug").hidden=true;
});
$("q").addEventListener("blur",()=>setTimeout(()=>$("sug").hidden=true,150));
$("sug").addEventListener("mousedown",e=>{const b=e.target.closest("button");if(b){e.preventDefault();openCompany(b.dataset.n);}});
function drawRecent(){$("recent").innerHTML=recent.map(n=>`<button class="chip" type="button">${esc(n)}</button>`).join("");}
$("recent").addEventListener("click",e=>{const b=e.target.closest("button");if(b)openCompany(b.textContent);});

/* ---------- card ---------- */
function idle(){
  const tryNames=S.sample?Object.keys(S.cards):[];
  $("out").innerHTML=`<div class="card idle"><p><b>Start typing a company name.</b> Contacts and notes from your list appear instantly.</p><p>The card then shows what they do, which of your products fit, how to open the call and what to ask.</p>${tryNames.length?`<p>Try ${tryNames.map(n=>`<b>${esc(n)}</b>`).join(" or ")}.</p>`:""}</div>`;
  $("q").value="";
}
function openCompany(name,refresh){
  if(!name) return; const rows=known(name); if(rows.length) name=rows[0].company;
  $("sug").hidden=true; $("q").value=name; $("q").blur(); if(ctl) ctl.abort();
  recent=[name,...recent.filter(n=>norm(n)!==norm(name))].slice(0,8); save(S.key+"_recent",recent); drawRecent();
  const hit=saved[norm(name)];
  if(hit&&!refresh) return draw(name,{card:hit.card,at:hit.at});
  if(S.sample){const n=Object.keys(S.cards).find(x=>norm(x)===norm(name)); if(n) return draw(name,{card:S.cards[n]});}
  if(!live) return draw(name,{info:"Live research is off in this demo. Run server.py with your own API keys to research any company."});
  research(name);
}
async function research(name){
  ctl=new AbortController(); const signal=ctl.signal, seller=S; draw(name,{loading:true});
  try{
    const card=await api("api/brief",{company:name,seller:{name:S.name,about:S.about,products:S.products,competitors:S.competitors||[]},my_list:[...new Set(list.map(r=>r.company))]},signal);
    if(signal.aborted||S!==seller) return;
    const at=Date.now(); saved[norm(name)]={name,card,at}; save(S.key+"_cards",saved); draw(name,{card,at});
  }catch(err){ if(err.name!=="AbortError"&&S===seller) draw(name,{error:err.message}); }
}
function draw(name,r){
  const c=r.card, rows=known(name), bought=rows.filter(x=>x.customer), ul=(a,f,none)=>a&&a.length?`<ul>${a.map(f).join("")}</ul>`:`<p class="empty">${none}</p>`;
  const past=n=>{const x=known(n).find(y=>y.customer);return x?` <span class="pill strong">${esc(x.customer)}</span>`:"";};
  $("out").innerHTML=`<div class="card">
    <div class="top"><h2>${esc(name)}</h2>${bought.length?'<span class="pill strong">Worked with us</span>':'<span class="pill">New account</span>'}${c?`<span class="pill ${esc(c.fit.toLowerCase())}">${esc(c.fit)} fit</span>`:""}</div>
    ${r.at?`<div class="meta">Saved ${esc(new Date(r.at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}))}${live?' · <button type="button" class="chip" id="rf">Refresh</button>':""}</div>`:""}
    ${r.loading?`<div class="status"><span class="dot"></span>Researching ${esc(name)}…</div>`:""}${r.error?`<div class="err">${esc(r.error)}</div>`:""}${r.info?`<div class="info">${esc(r.info)}</div>`:""}
    ${c?`<p class="what">${esc(c.what)}</p><p class="empty" style="margin:-8px 0 0">${esc(c.fit_why)}</p>
    ${c.searched===false?'<div class="info">No web results were used, so check the facts before you rely on them.</div>':""}
    ${c.opener?`<section class="opener"><h3>Open with</h3><p>“${esc(c.opener)}”</p></section>`:""}
    <div class="grid">
      <section><h3>Offer them</h3>${ul(c.products,p=>`<li class="rv"><b>${esc(p.name)}</b> <span>${esc(p.why)}</span></li>`,"None of your products clearly fits.")}</section>
      <section><h3>Ask</h3>${ul(c.questions,x=>`<li>${esc(x)}</li>`,"No questions suggested.")}</section>
      <section><h3>Their competitors on your list</h3>${ul(c.competitors,x=>`<li class="rv"><b>${esc(x.name)}</b> <span>${esc(x.why)}</span>${past(x.name)}</li>`,"None on your list.")}</section>
      <section><h3>Recent news</h3>${ul(c.news,x=>`<li>${esc(x.text)} <span class="meta">${esc(x.date)}</span>${/^https?:\/\//i.test(x.url)?` <a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">source</a>`:""}</li>`,"Nothing recent found.")}</section>
    </div>${c.insights.length?`<section><h3>Useful to know</h3>${ul(c.insights,x=>`<li>${esc(x)}</li>`,"")}</section>`:""}`:""}
    <section><h3>From your list</h3>${rows.length?`<div class="contacts">${rows.map(x=>`<div class="ct"><b>${esc(x.contact||"No contact yet")}</b><div class="t">${esc(x.title)}</div><div class="no">${esc(x.notes)}</div>${x.customer?`<div class="no">Bought: ${esc(x.customer)}</div>`:""}</div>`).join("")}</div>`:'<p class="empty">Not on your list yet.</p>'}</section>
  </div>`;
  const rf=$("rf"); if(rf) rf.onclick=()=>openCompany(name,true);
}

/* ---------- start ---------- */
function tab(t){["desk","setup","list"].forEach(x=>$("t-"+x).hidden=x!==t);document.querySelectorAll(".tab").forEach(b=>{b.classList.toggle("on",b.dataset.tab===t);b.setAttribute("aria-selected",b.dataset.tab===t);});}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.tab)));
const mine=load("seller",null), active=load("active",0);
if(active==="mine"&&mine) useSeller(mine,false); else useSeller(SAMPLES[active]||SAMPLES[0],true);
if(location.protocol.startsWith("http")) fetch("api/status").then(r=>r.ok?r.json():{}).then(d=>{live=!!d.live;}).catch(()=>{});
