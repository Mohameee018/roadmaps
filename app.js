const $=function(s){return document.querySelector(s)},esc=function(s){return String(s||"").replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
const path=location.pathname.replace(/\/$/,"")||"/";
function header(){return '<header class="top"><a class="brand" href="/">ROADMAP<b>.</b></a><nav><a href="/">Explore</a><a href="/#paths">Learning paths</a></nav></header>'}
function footer(){return '<footer class="footer"><span>ROADMAP — FIND YOUR WAY.</span><span>BUILT ONE STEP AT A TIME.</span></footer>'}
function cover(url,label){return url?' role="img" aria-label="'+esc(label||'Roadmap cover art')+'" style="background-image:linear-gradient(0deg,#17221c30,#17221c05),url(&quot;'+esc(url)+'&quot;);background-size:cover;background-position:center"':''}
function related(r){var sib=data.filter(function(x){return x.category===r.category&&x.id!==r.id}).slice(0,3);if(!sib.length)return '';return '<section class="section related"><div class="eyebrow">MORE IN '+esc(r.category)+'</div><div class="cards">'+sib.map(function(x){return '<article class="card"><div class="card-art"'+cover(x.cover,x.title+' cover art')+'>'+(x.cover?'':'<div class="mini-road"></div><div class="mini-pin">R.</div>')+'</div><small>'+esc(x.category)+' / '+x.stops.length+(x.stops.length===1?' MILESTONE':' MILESTONES')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p><div style="margin-top:17px"><a class="primary" href="/roadmap/'+encodeURIComponent(x.id)+'">Explore path'+ic('ext')+'</a></div></article>'}).join('')+'</div></section>'}
function home(){document.title="ROADMAP — Find your way";let cat="ALL";function draw(){let rows=data.filter(r=>cat==="ALL"||r.category===cat);$("#app").innerHTML=header()+'<main><section class="hero"><div><div class="eyebrow">YOUR LEARNING, WITH DIRECTION</div><h1>Find your way.<br><em>Build your future.</em></h1><p>Curated learning paths that turn big ambitions into clear next steps. Pick a direction, follow the road, and make every milestone count.</p><div class="actions"><a class="primary" href="#paths">Explore roadmaps'+ic('ext')+'</a></div></div><div class="hero-art"><div class="terrain"></div><div class="road"></div><div class="pin p1">01</div><div class="pin p2">02</div><div class="pin p3">03</div><div class="pin p4">04</div><div class="art-caption">A MAP TO YOUR NEXT CHAPTER</div></div></section><div class="ticker"><span>LEARN WITH PURPOSE</span><span>BUILD REAL SKILLS</span><span>MAKE YOUR NEXT MOVE</span></div><section class="section" id="paths"><div class="section-head"><div><div class="eyebrow">CHOOSE YOUR DIRECTION</div><h2>Explore roadmaps.</h2></div></div><div class="filters">'+["ALL","DEVELOPMENT","MOBILE","INFRA","AI","DATA","SECURITY","DESIGN","TESTING","NETWORKS","SYSTEMS","GAMES","BUSINESS"].map(c=>'<button class="filter '+(cat===c?"active":"")+'" data-cat="'+c+'">'+c+'</button>').join("")+'</div><div class="cards">'+(rows.map(r=>'<article class="card"><div class="card-art"'+cover(r.cover,r.title+' cover art')+'>'+(r.cover?'':'<div class="mini-road"></div><div class="mini-pin">R.</div>')+'</div>'+(r.icon?'<span class="path-icon">'+r.icon+'</span>':'')+'<small>'+esc(r.category)+' / '+r.stops.length+(r.stops.length===1?' MILESTONE':' MILESTONES')+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.description)+'</p>'+(r.source?'<div class="src">By <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a></div>':'')+(r.statusLabel?'<div class="pill-row"><span class="pill">'+esc(r.statusLabel)+'</span></div>':'')+'<div class="meta"><span>'+esc(r.level)+'</span><span>'+esc(r.duration)+'</span></div><div style="margin-top:17px"><a class="primary" href="/roadmap/'+encodeURIComponent(r.id)+'">Explore path'+ic('ext')+'</a></div></article>').join("")||"<p>No roadmaps in this category yet.</p>")+'</div></section></main>'+footer();document.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;draw()})}draw()}
function detail(id){let r=data.find(x=>x.id===id);if(!r){home();return}document.title=r.title+" · ROADMAP";$("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="detail-head"><div><div class="eyebrow">'+esc(r.category)+' / LEARNING PATH</div><h1>'+esc(r.title)+'</h1><p>'+esc(r.description)+'</p><p><b>'+esc(r.level)+'</b> · '+esc(r.duration)+' · '+r.stops.length+(r.stops.length===1?' milestone':' milestones')+'</p></div><div class="outcome"><b>YOUR DESTINATION</b>'+esc(r.outcome)+'</div></div>'+(r.source?'<div class="src-big">Roadmap by <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a> · steps and links as published by Elzero'+(r.statusLabel?' <span class="pill">'+esc(r.statusLabel)+'</span>':'')+'</div>':'')+(r.cover?'<div class="detail-cover"'+cover(r.cover,r.title+' cover art')+'></div>':'')+'<div class="map"><div class="map-road"></div><div class="stops">'+r.stops.map((s,i)=>'<button class="stop '+(s.type==="certificate"?"certificate-stop":"")+'" data-stop="'+i+'"><span class="stop-num">'+(s.type==="certificate"?ic('award'):String(i+1).padStart(2,"0"))+'</span><span class="stop-info"><small>'+(s.type==="certificate"?"CERTIFICATE MILESTONE":"MILESTONE "+String(i+1).padStart(2,"0"))+'</small><b>'+esc(s.title)+'</b><span>'+esc(s.type==="certificate"?(s.provider||"Certificate checkpoint"):s.skill)+'</span>'+(s.status?'<span class="pill pill-sm">'+esc(s.status)+'</span>':'')+'</span><span class="arrow">'+ic('ext')+'</span></button>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")).join("")+'</div></div>'+related(r)+'</main>'+footer();document.querySelectorAll("[data-stop]").forEach(b=>b.onclick=()=>showStop(r,+b.dataset.stop))}
function factsHTML(s){let rows=[["WHAT TO BUILD",s.task],["PORTFOLIO",s.portfolio],["REQUIREMENT",s.requirement],["ESTIMATED TIME",s.duration],["LESSONS / PRACTICE",s.stats],["TYPE",s.badge],["STATUS",s.status]];return rows.filter(r=>r[1]).map(r=>'<div><small>'+r[0]+'</small><p>'+esc(r[1])+'</p></div>').join("")}
function showStop(r,i){let s=r.stops[i],c=s.type==="certificate",m=document.createElement("div");m.className="modal-bg";m.innerHTML='<section class="modal '+(c?"certificate-modal":"")+'"><button class="close">×</button><div class="eyebrow">'+(c?"SPECIAL CERTIFICATE CHECKPOINT":"MILESTONE "+String(i+1).padStart(2,"0"))+'</div><h2>'+esc(s.title)+'</h2>'+(c?'<div class="certificate-ribbon">CERTIFICATE UNLOCK</div>':'')+'<b>'+esc(c?(s.provider||"Certificate milestone"):s.skill)+'</b><p>'+esc(s.detail)+'</p><div class="facts">'+(c?'<div><small>ISSUED BY</small><p>'+esc(s.provider)+'</p></div><div><small>CERTIFICATE LINK</small><p>'+(s.certificateUrl?'<a href="'+esc(s.certificateUrl)+'" target="_blank">View certificate'+ic('ext')+'</a>':'Not added')+'</p></div>':factsHTML(s))+'</div>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")+'<div class="modal-actions">'+resourceLinks(s)+'<button class="filter" id="dismiss">Close</button></div></section>';m.onclick=e=>{if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};document.body.append(m)}
function resourceLinks(s){let list=Array.isArray(s.resources)&&s.resources.length?s.resources:(s.playlist?[{label:"Open learning resource",url:s.playlist}]:[]);return list.map(function(r){return '<a class="primary" href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label||"Open learning resource")+ic('ext')+'</a>'}).join("")}
function certBadge(c){return '<div class="cert-badge"><div class="cert-tag"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="#8a6410" d="M12 1.8a7.2 7.2 0 0 0-4.3 13L6.2 22l5.8-2.7 5.8 2.7-1.5-7.2A7.2 7.2 0 0 0 12 1.8Zm0 3.1a4.1 4.1 0 1 1 0 8.2 4.1 4.1 0 0 1 0-8.2Z"/></svg>OPTIONAL CERTIFICATE</div><b>'+esc(c.name)+'</b><div class="cert-meta">'+[c.provider,c.code,c.cost].filter(Boolean).map(esc).join(" \u00b7 ")+'</div>'+(c.note?'<div class="cert-note">'+esc(c.note)+'</div>':'')+(c.link?'<a class="cert-link" href="'+esc(c.link)+'" target="_blank" rel="noopener">'+esc(c.linkLabel||"View exam")+ic('ext')+'</a>':'')+'</div>'}
let data=[];
function normalize(rows){rows.forEach(function(r){r.stops=(r.stops||[]).map(function(s){if(Array.isArray(s))return {title:s[0]||"",skill:s[1]||"",detail:s[2]||"",task:s[3]||"",portfolio:s[4]||"",requirement:s[5]||"",playlist:s[6]||"",duration:s[7]||"",type:"lesson"};var o=Object.assign({type:"lesson"},s);if(typeof o.certificate==="string"){o.requirement=o.requirement||o.certificate;delete o.certificate}return o})});return rows}
function render(){if(path.startsWith("/roadmap/"))detail(decodeURIComponent(path.split("/")[2]));else home()}
fetch("/roadmaps.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(function(rows){data=normalize(Array.isArray(rows)?rows:[]);render()}).catch(function(e){console.error("roadmaps.json failed to load:",e);$("#app").innerHTML=header()+'<main class="section"><div class="eyebrow">CONTENT UNAVAILABLE</div><h2>The roadmaps could not load.</h2><p>Check your connection and refresh the page.</p></main>'+footer()});

/* ============ progress, task gates, certificate, profile ============ */
var PKEY='rm.progress.v1',NKEY='rm.name.v1';
function pAll(){try{return JSON.parse(localStorage.getItem(PKEY)||'{}')||{}}catch(e){return {}}}
function pSave(o){try{localStorage.setItem(PKEY,JSON.stringify(o))}catch(e){}}
function pPath(id){var a=pAll();return a[id]||{}}
function pStop(id,i){var p=pPath(id);return p[i]||{t:{},skip:false}}
function setStop(id,i,val){var a=pAll();a[id]=a[id]||{};a[id][i]=val;pSave(a)}
function tasksOf(s){return Array.isArray(s.tasks)?s.tasks:[]}
function stopDone(id,i,s){var st=pStop(id,i),t=tasksOf(s),all=true;
  for(var j=0;j<t.length;j++){if(!(st.t&&st.t[j])){all=false;break}}
  if(t.length)return all;return !!st.skip}
function pathCount(r){var d=0;r.stops.forEach(function(s,i){if(stopDone(r.id,i,s))d++});return {done:d,total:r.stops.length,pct:Math.round(d/r.stops.length*100)}}
function toggleTask(id,i,j){var st=pStop(id,i);st.t=st.t||{};st.t[j]=!st.t[j];setStop(id,i,st)}

function header(){
  var ar = document.documentElement.lang === 'ar';
  function u(x){ return ar ? '/ar' + x : x; }
  return '<header class="top"><a class="brand" href="' + u('/') + '">ROADMAP<b>.</b></a><nav>' +
    '<a href="' + u('/') + '">' + (ar ? 'استكشف' : 'Explore') + '</a>' +
    '<a href="' + u('/') + '#paths">' + (ar ? 'المسارات' : 'Learning paths') + '</a>' +
    '<a href="' + u('/profile') + '">' + (ar ? 'ابنِ بروفايلك' : 'Build your profile') + '</a>' +
    '</nav></header>';
}
/* the brand is a latin word with a full stop: keep it reading ROADMAP. in RTL */
(function () {
  var css = '[dir="rtl"] .brand,[dir="rtl"] .cd-brand,[dir="rtl"] .cd-seal,[dir="rtl"] .cs-brand,[dir="rtl"] .cs-seal{direction:ltr;unicode-bidi:isolate}';
  var st = document.createElement('style');
  st.appendChild(document.createTextNode(css));
  document.head.appendChild(st);
})();

function progressPanel(r){
  var c=pathCount(r);
  return '<div class="progress-panel"><div class="pp-head"><span class="eyebrow">YOUR PROGRESS</span><b>'+c.done+' / '+c.total+' milestones</b></div>'+
  '<div class="pp-bar"><i style="width:'+c.pct+'%"></i></div>'+
  '<div class="pp-foot"><span>'+c.pct+'% proven</span><button class="linkish" id="pexport">Saved in this browser only · export a code</button></div></div>';
}

function detail(id){
  var r=data.find(function(x){return x.id===id});if(!r){home();return}
  document.title=r.title+" · ROADMAP";
  var c=pathCount(r);
  var stops=r.stops.map(function(s,i){
    var done=stopDone(r.id,i,s),prev=i>0?stopDone(r.id,i-1,r.stops[i-1]):true,gated=!done&&!prev,tn=tasksOf(s).length;
    return '<button class="stop '+(s.type==="certificate"?"certificate-stop":"")+(done?" stop-done":"")+(gated?" stop-gated":"")+'" data-stop="'+i+'"><span class="stop-num">'+(s.type==="certificate"?ic('award'):String(i+1).padStart(2,"0"))+'</span><span class="stop-info"><small>'+(s.type==="certificate"?"CERTIFICATE MILESTONE":"MILESTONE "+String(i+1).padStart(2,"0"))+'</small><b>'+esc(s.title)+'</b><span>'+esc(s.type==="certificate"?(s.provider||"Certificate checkpoint"):s.skill)+'</span>'+(s.status?'<span class="pill pill-sm">'+esc(s.status)+'</span>':'')+(tn?'<span class="stop-tasks">'+(done?ic('check')+' done · ':'')+tn+' task'+(tn===1?'':'s')+(gated?' · do the one before first':'')+'</span>':'')+'</span>'+(done?'<span class="stop-mark">'+ic('check')+'</span>':(gated?'<span class="stop-gate">'+ic('lock')+'</span>':''))+'<span class="arrow">'+ic('ext')+'</span></button>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")
  }).join("");
  var cta=c.pct===100
    ? '<div class="cert-cta ready"><div><div class="eyebrow">PATH COMPLETE</div><b>'+esc(r.title)+' — every milestone proven.</b><p>Your ROADMAP certificate is unlocked. Put your name on it, then save or print it.</p></div><button class="primary" id="claim">Claim your certificate'+ic('ext')+'</button></div>'
    : '<div class="cert-cta"><div><div class="eyebrow">CERTIFICATE LOCKED</div><b>'+c.total+' milestones stand between you and it.</b><p>Every milestone has a short set of tasks. Finish them and the certificate unlocks here.</p></div><span class="cta-lock">'+c.done+' / '+c.total+'</span></div>';
  var projCta=(r.projects&&r.projects.length)?'<section class="prof-sec"><div class="eyebrow">THE PROJECTS THIS PATH GIVES YOU</div><h2>What you finish with.</h2><ul class="proj big">'+r.projects.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="prof-note">Build these well and this is when you are genuinely ready to work. They are the same work the milestones above ask for.</p></section>':'';
  var profCta='<div class="prof-cta"><div class="pc-art"><svg viewBox="0 0 120 88" width="120" height="88" shape-rendering="crispEdges" aria-hidden="true"><rect x="0" y="0" width="120" height="88" fill="#ffffff" stroke="#cfd8d0" stroke-width="2"/><rect x="8" y="10" width="28" height="28" fill="#eef3ee"/><rect x="16" y="16" width="12" height="12" fill="#08c99a"/><rect x="12" y="30" width="20" height="6" fill="#9fb3a6"/><rect x="44" y="12" width="56" height="7" fill="#cfd8d0"/><rect x="44" y="26" width="60" height="5" fill="#e3e8e2"/><rect x="44" y="36" width="44" height="5" fill="#e3e8e2"/><rect x="44" y="52" width="34" height="11" fill="#08c99a"/><rect x="82" y="52" width="22" height="11" fill="#e3e8e2"/><rect x="8" y="62" width="28" height="5" fill="#e3e8e2"/><rect x="8" y="72" width="46" height="5" fill="#e3e8e2"/><rect x="60" y="72" width="22" height="5" fill="#08c99a" opacity="0.55"/></svg></div><div class="pc-body"><div class="eyebrow">NEXT STEP</div><b>Path done. Now the profile.</b><p>The certificate proves the path. The profile is what gets you the interview: a headline, three lines about you, two projects with links. One evening to start it.</p></div><a class="primary" href="/profile">Start your profile'+ic('ext')+'</a></div>';
  $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="detail-head"><div><div class="eyebrow">'+esc(r.category)+' / LEARNING PATH</div><h1>'+esc(r.title)+'</h1><p>'+esc(r.description)+'</p><p><b>'+esc(r.level)+'</b> · '+esc(r.duration)+' · '+r.stops.length+(r.stops.length===1?' milestone':' milestones')+'</p></div><div class="outcome"><b>YOUR DESTINATION</b>'+esc(r.outcome)+'</div></div>'+
  (r.source?'<div class="src-big">Roadmap by <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a> · steps and links as published by Elzero'+(r.statusLabel?' <span class="pill">'+esc(r.statusLabel)+'</span>':'')+'</div>':'')+
  progressPanel(r)+
  (r.cover?'<div class="detail-cover"'+cover(r.cover,r.title+' cover art')+'></div>':'')+
  '<div class="map"><div class="map-road"></div><div class="stops">'+stops+'</div></div>'+cta+projCta+profCta+related(r)+'</main>'+footer();
  document.querySelectorAll("[data-stop]").forEach(function(b){b.onclick=function(){showStop(r,+b.dataset.stop)}});
  var cl=$("#claim");if(cl)cl.onclick=function(){openCert(r)};
  var ex=$("#pexport");if(ex)ex.onclick=function(){openProgressCode(r)};
  if(location.hash==="#cert"&&c.pct===100)openCert(r);
  var mm=location.hash.match(/^#m(\d+)$/);if(mm){var k=+mm[1]-1;if(r.stops[k])showStop(r,k)}
}

function refresh(r){
  var y=window.scrollY;detail(r.id);window.scrollTo(0,y);
  var m=document.querySelector(".modal-bg");if(m)m.remove();showStop(r,window.__stopIdx||0);
}

function gateLine(s){var p=s.portfolio||"something you can show";return "Skip it if you must — nothing is locked. Do it anyway: this is the milestone that turns the reading into "+esc(p)+"."}

function tasksHTML(r,i,s){
  var st=pStop(r.id,i),t=tasksOf(s),done=stopDone(r.id,i,s);
  if(!t.length)return '';
  return '<div class="tasks"><div class="eyebrow">PROVE IT — MILESTONE '+String(i+1).padStart(2,"0")+'</div><p class="gate-note">'+gateLine(s)+'</p><div class="task-list">'+
    t.map(function(x,j){return '<label class="task'+(st.t&&st.t[j]?' on':'')+'"><input type="checkbox" data-t="'+j+'"'+(st.t&&st.t[j]?' checked':'')+'><span>'+esc(x)+'</span></label>'}).join("")+
    '</div><div class="task-foot">'+(done?'<b class="ok">'+ic('check')+' Milestone proven</b>':'<span>'+t.filter(function(_,j){return st.t&&st.t[j]}).length+' of '+t.length+' done</span>')+'<button class="linkish" data-skip="1">'+(done?'Mark as not done':'Skip the tasks and mark it done')+'</button></div></div>';
}

function showStop(r,i){
  window.__stopIdx=i;
  var s=r.stops[i],c=s.type==="certificate",m=document.createElement("div");m.className="modal-bg";
  m.innerHTML='<section class="modal '+(c?"certificate-modal":"")+'"><button class="close">×</button><div class="eyebrow">'+(c?"SPECIAL CERTIFICATE CHECKPOINT":"MILESTONE "+String(i+1).padStart(2,"0"))+'</div><h2>'+esc(s.title)+'</h2>'+(c?'<div class="certificate-ribbon">CERTIFICATE UNLOCK</div>':'')+'<b>'+esc(c?(s.provider||"Certificate milestone"):s.skill)+'</b><p>'+esc(s.detail)+'</p><div class="facts">'+(c?'<div><small>ISSUED BY</small><p>'+esc(s.provider)+'</p></div><div><small>CERTIFICATE LINK</small><p>'+(s.certificateUrl?'<a href="'+esc(s.certificateUrl)+'" target="_blank">View certificate'+ic('ext')+'</a>':'Not added')+'</p></div>':factsHTML(s))+'</div>'+
  (s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")+
  tasksHTML(r,i,s)+
  '<div class="modal-actions">'+resourceLinks(s)+'<button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  m.querySelectorAll("input[data-t]").forEach(function(cb){cb.onchange=function(){toggleTask(r.id,i,+cb.dataset.t);refresh(r)}});
  var sk=m.querySelector("[data-skip]");if(sk)sk.onclick=function(){var st=pStop(r.id,i);st.skip=!stopDone(r.id,i,s);if(st.skip){st.t={}}setStop(r.id,i,st);refresh(r)};
  document.body.append(m);
}

function openCert(r){
  var name=(localStorage.getItem(NKEY)||"").trim(),c=pathCount(r),d=new Date();
  var id="RM-"+r.id.replace(/[^a-z]/gi,"").slice(0,6).toUpperCase()+"-"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0");
  var date=d.toLocaleDateString("en-GB",{day:"2-digit",month:"long",year:"numeric"});
  var m=document.createElement("div");m.className="modal-bg cert-bg";
  m.innerHTML='<section class="modal cert-modal"><button class="close">×</button>'+
   '<div class="cert-sheet"><div class="cs-inner">'+
     '<div class="cs-top"><span class="cs-brand">ROADMAP<b>.</b></span><span class="cs-seal">R.</span></div>'+
     '<div class="cs-eyebrow">CERTIFICATE OF COMPLETION</div>'+
     '<div class="cs-line">This certifies that</div>'+
     '<input class="cs-name" id="certName" maxlength="40" placeholder="YOUR NAME" value="'+esc(name)+'" aria-label="Your name">'+
     '<div class="cs-line">has completed all '+c.total+' milestones and every task in</div>'+
     '<div class="cs-path">'+esc(r.title)+'</div>'+
     '<div class="cs-road"><i></i><i></i><i></i></div><div class="cs-caption">every milestone · every task</div>'+
     '<div class="cs-row"><div><small>DATE</small><span>'+esc(date)+'</span></div><div><small>CERTIFICATE ID</small><span>'+esc(id)+'</span></div><div><small>ISSUED BY</small><span>ROADMAP</span></div></div>'+
     '<div class="cs-foot">A ROADMAP completion certificate for this learning path. It is not an Oracle, CompTIA or Microsoft certification, and it is not affiliated with any of them.</div>'+
   '</div></div>'+
   '<div class="cert-tools"><button class="primary" id="printCert">Print or save as PDF'+ic('ext')+'</button><button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  document.body.append(m);
  var inp=m.querySelector("#certName");
  inp.oninput=function(){try{localStorage.setItem(NKEY,inp.value)}catch(e){}};
  inp.focus();
  m.querySelector("#printCert").onclick=function(){document.body.classList.add("printing");window.print();setTimeout(function(){document.body.classList.remove("printing")},400)};
}

function openProgressCode(r){
  var m=document.createElement("div");m.className="modal-bg";
  m.innerHTML='<section class="modal"><button class="close">×</button><div class="eyebrow">YOUR PROGRESS</div><h2>Move it to another device.</h2>'+
  '<p>Progress lives in this browser only, on this device. It is kept apart from the roadmaps themselves, which always come from the site. Copy this code and paste it on another device to carry your progress over.</p>'+
  '<textarea class="pcode" id="pcode" spellcheck="false">'+esc(JSON.stringify(pAll()))+'</textarea>'+
  '<div class="modal-actions"><button class="primary" id="pcopy">Copy code</button><button class="filter" id="pimport">Import from the box</button><button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  document.body.append(m);
  m.querySelector("#pcopy").onclick=function(){var t=m.querySelector("#pcode");t.select();try{document.execCommand("copy");this.textContent="Copied"}catch(e){}};
  m.querySelector("#pimport").onclick=function(){try{var o=JSON.parse(m.querySelector("#pcode").value);pSave(o);m.remove();detail(r.id)}catch(e){alert("That code could not be read.")}};
}

function renderProfile(p){
  var h=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="prof-head"><div class="eyebrow">PROFILE</div><h1>Build your profile.</h1><p class="lead">'+esc(p.intro)+'</p></div>';
  h+='<div class="prof-sec"><div class="eyebrow">01 · WHEN TO START</div><h2>When to open the profile.</h2></div>';
  h+='<div class="prof-grid">'+p.when.map(function(w){return '<div class="prof-card"><small>'+esc(w.at)+'</small><b>'+esc(w.title)+'</b><p>'+esc(w.body)+'</p></div>'}).join("")+'</div>';
  h+='<section class="prof-sec"><div class="eyebrow">02 · WHAT GOES IN IT</div><h2>The five parts, in the order to fill them.</h2><div class="prof-list">'+p.parts.map(function(x,i){return '<div class="prof-part"><span class="pp-num">'+String(i+1).padStart(2,"0")+'</span><div><b>'+esc(x.h)+'</b><p>'+esc(x.p)+'</p>'+(x.example?'<p class="eg">'+esc(x.example)+'</p>':'')+'</div></div>'}).join("")+'</div></section>';
  h+='<section class="prof-sec"><div class="eyebrow">03 · REAL PROFILES</div><h2>What people in these fields actually do.</h2><p class="prof-note">'+esc(p.examplesNote)+'</p>';
  p.examples.forEach(function(g){
    h+='<div class="prof-field"><h3>'+esc(g.field)+'</h3>';
    g.people.forEach(function(x){
      h+='<div class="prof-person"><div class="pp-head2"><a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.name)+ic('ext')+'</a><span>'+esc(x.role)+'</span></div><ul>'+x.why.map(function(w){return '<li>'+esc(w)+'</li>'}).join("")+'</ul></div>';
    });
    h+='</div>';
  });
  h+='</section>';
  h+='<section class="prof-sec"><div class="eyebrow">04 · PROJECTS TO FINISH FIRST</div><h2>The projects that have to be finished first.</h2><p class="prof-note">'+esc(p.projectsNote)+'</p>';
  p.projects.forEach(function(g){
    h+='<div class="prof-field"><h3>'+esc(g.field)+'</h3><ul class="proj">'+g.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join("")+'</ul></div>';
  });
  h+='</section>';
    h+='<section class="prof-sec"><div class="eyebrow">05 \u00b7 APPLYING</div><h2>Where to look, what to send, in what order.</h2><p class="prof-note">'+esc(p.apply.note)+'</p>';
  p.apply.steps.forEach(function(s){h+='<div class="apply-step"><div class="as-n">'+esc(s.n)+'</div><div class="as-b"><b>'+esc(s.title)+'</b><p>'+esc(s.body)+'</p>'+(s.items&&s.items.length?'<ul class="proj">'+s.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul>':'')+'</div></div>'});
  h+='<div class="apply-after"><b>'+esc(p.apply.after.title)+'</b><ul class="proj">'+p.apply.after.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul></div></section>';
  h+='<section class="prof-sec"><div class="eyebrow">06 · THE SHORT VERSION</div><h2>If you only do five things.</h2><ul class="proj big">'+p.checklist.map(function(i){return '<li>'+esc(i)+'</li>'}).join("")+'</ul></section>';
  h+='</main>'+footer();
  $("#app").innerHTML=h;
}

function profilePage(){
  document.title="Build your profile · ROADMAP";
  $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="eyebrow">PROFILE</div><h1>Build your profile.</h1><p class="lead">Loading…</p></main>'+footer();
  fetch("/profile.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(renderProfile).catch(function(e){
    console.error("profile.json failed:",e);
    $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><h1>Profile guidance could not load.</h1><p>Check your connection and refresh.</p></main>'+footer();
  });
}

function render(){if(path==="/profile")profilePage();else if(path.startsWith("/roadmap/"))detail(decodeURIComponent(path.split("/")[2]));else home()}
/* ---- icons: Lucide (ISC) drawn inline as SVG, one set, no network request ---- */
var IC={
 ext:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
 back:'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 award:'<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>'};
function ic(n,c){return '<svg class="ic ic-'+n+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[n]+'</svg>'}
/* ============ language: Arabic / English ============
   Additive layer. Nothing above this block changes, so the English site renders
   exactly as it did. On /ar pages (window.__RM_LANG === 'ar') or ?lang=ar the
   Arabic data file is loaded, the document flips to rtl, and the static English
   interface phrases are swapped for Arabic after each render. */
(function () {
  var AR = {
    "Explore": "استكشف",
    "Learning paths": "المسارات",
    "Build your profile": "ابنِ بروفايلك",
    "YOUR LEARNING, WITH DIRECTION": "تعلّمك، وله اتجاه",
    "Find your way.": "اعرف طريقك.",
    "Build your future.": "وابني مستقبلك.",
    "Curated learning paths that turn big ambitions into clear next steps. Pick a direction, follow the road, and make every milestone count.": "مسارات تعلّم مرتّبة تحوّل الطموح الكبير لخطوات واضحة. اختر اتجاه، امشي على الطريق، وخلّي كل مرحلة تفرق.",
    "Explore roadmaps": "استكشف المسارات",
    "A MAP TO YOUR NEXT CHAPTER": "خريطة فصلك الجاي",
    "LEARN WITH PURPOSE": "اتعلّم بهدف",
    "BUILD REAL SKILLS": "ابني مهارة حقيقية",
    "MAKE YOUR NEXT MOVE": "خد خطوتك الجاية",
    "CHOOSE YOUR DIRECTION": "اختر اتجاهك",
    "Explore roadmaps.": "استكشف المسارات.",
    "ALL": "الكل", "DEVELOPMENT": "تطوير", "MOBILE": "موبايل", "INFRA": "بنية تحتية",
    "AI": "ذكاء اصطناعي", "DATA": "بيانات", "SECURITY": "أمن", "DESIGN": "تصميم",
    "TESTING": "اختبار", "NETWORKS": "شبكات", "SYSTEMS": "أنظمة", "GAMES": "ألعاب", "BUSINESS": "أعمال",
    "Explore path": "ادخل المسار",
    "MILESTONE": "مرحلة", "MILESTONES": "مراحل",
    "No roadmaps in this category yet.": "مفيش مسارات في التصنيف ده لسه.",
    "ROADMAP — FIND YOUR WAY.": "رود ماب - اعرف طريقك.",
    "BUILT ONE STEP AT A TIME.": "خطوة كل مرة.",
    "All roadmaps": "كل المسارات",
    " / LEARNING PATH": " / مسار تعلّم",
    "YOUR DESTINATION": "اللي هتوصل له",
    "YOUR PROGRESS": "تقدّمك",
    "milestone": "مرحلة", "milestones": "مرحلة",
    "% proven": "% مُنجز",
    "Saved in this browser only · export a code": "محفوظ في المتصفح ده بس · طلّع كود",
    "WHAT TO BUILD": "اللي تبنيه",
    "PORTFOLIO": "في البورتفوليو",
    "REQUIREMENT": "المطلوب قبلها",
    "ESTIMATED TIME": "الوقت المتوقّع",
    "LESSONS / PRACTICE": "دروس / تدريب",
    "TYPE": "النوع",
    "STATUS": "الحالة",
    "PROVE IT — MILESTONE ": "أثبتها — مرحلة ",
    "SPECIAL CERTIFICATE CHECKPOINT": "محطة شهادة خاصة",
    "CERTIFICATE MILESTONE": "محطة شهادة",
    "OPTIONAL CERTIFICATE": "شهادة اختيارية",
    "CERTIFICATE UNLOCK": "فتح الشهادة",
    "ISSUED BY": "جهة الإصدار",
    "CERTIFICATE LINK": "لينك الشهادة",
    "View certificate": "شوف الشهادة",
    "Not added": "مش مضاف",
    "Close": "اقفل",
    "Skip the tasks and mark it done": "عدّي المهام وعلّمها خلصت",
    "Mark as not done": "رجّعها مش منجزة",
    "Milestone proven": "المرحلة مُثبتة",
    " done · ": " خلصت · ",
    " · do the one before first": " · اعمل اللي قبلها الأول",
    " task": " مهمة", " tasks": " مهام",
    "PATH COMPLETE": "المسار كامل",
    "CERTIFICATE LOCKED": "الشهادة مقفولة",
    "Claim your certificate": "استلم شهادتك",
    "Your ROADMAP certificate is unlocked. Put your name on it, then save or print it.": "شهادة رود ماب اتفتحت. اكتب اسمك عليها، وبعدين احفظها أو اطبعها.",
    "Every milestone has a short set of tasks. Finish them and the certificate unlocks here.": "كل مرحلة فيها شوية مهام. خلّصها والشهادة تتفتح هنا.",
    "THE PROJECTS THIS PATH GIVES YOU": "المشاريع اللي المسار ده بيديهالك",
    "What you finish with.": "اللي هتخلص بيه.",
    "Build these well and this is when you are genuinely ready to work. They are the same work the milestones above ask for.": "اعملهم كويس وساعتها تكون جاهز تشتغل فعلًا. هما نفس الشغل اللي المراحل اللي فوق بتطلبه.",
    "NEXT STEP": "الخطوة الجاية",
    "Path done. Now the profile.": "خلصت المسار. دلوقتي البروفايل.",
    "The certificate proves the path. The profile is what gets you the interview: a headline, three lines about you, two projects with links. One evening to start it.": "الشهادة بتثبت إنك خلّصت المسار. البروفايل هو اللي بيجيب الإنترفيو: عنوان، تلات سطور عنك، مشروعين بلينكات. ليلة واحدة تبدأه.",
    "Start your profile": "ابدأ بروفايلك",
    "By": "من",
    "MORE COURSES COMING": "كورسات جاية",
    "MORE IN ": "كمان في ",
    "Skip it if you must — nothing is locked. Do it anyway: this is the milestone that turns the reading into ": "لو لازم، عدّيها - مفيش حاجة مقفولة. بس اعملها: المرحلة دي هي اللي بتحوّل القراية لـ ",
    "Content unavailable": "المحتوى مش متاح",
    "The roadmaps could not load.": "المسارات محمّلتش.",
    "Check your connection and refresh the page.": "اتأكد من النت وحدّث الصفحة.",
    "Roadmap cover art": "غلاف المسار",
    "PROFILE": "بروفايل",
    "Build your profile.": "ابنِ بروفايلك.",
    "When to open the profile.": "إمتى تفتح البروفايل.",
    "The five parts, in the order to fill them.": "الخمس أجزاء، بترتيب تعبئتها.",
    "What people in these fields actually do.": "الناس في المجالات دي بتعمل إيه فعلًا.",
    "The projects that have to be finished first.": "المشاريع اللي لازم تخلص الأول.",
    "Where to look, what to send, in what order.": "تدوّر فين، تبعت إيه، وبأي ترتيب.",
    "If you only do five things.": "لو هتعمل خمس حاجات بس.",
    "01 · WHEN TO START": "01 · إمتى تبدأ",
    "02 · WHAT GOES IN IT": "02 · إيه اللي يدخل فيه",
    "03 · REAL PROFILES": "03 · بروفايلات حقيقية",
    "04 · PROJECTS TO FINISH FIRST": "04 · مشاريع تخلصها الأول",
    "05 · APPLYING": "05 · التقديم",
    "06 · THE SHORT VERSION": "06 · النسخة القصيرة",
    "Loading…": "بيحمّل…",
    "Profile guidance could not load.": "محتوى البروفايل ماجاش.",
    "Check your connection and refresh.": "اتأكد من النت وحدّث الصفحة.",
    "Copied": "اتنسخ",
    "That code could not be read.": "الكود ده مش مقروء.",
    "Saved in this browser only · export a code": "محفوظ في المتصفح ده بس · صدّر كود",
    "Saved in this browser only": "محفوظ في المتصفح ده بس",
    "Mark as done": "علّمها خلصت"
  };
  var RX = [
    [/^(\d+)\s*\/\s*(\d+)\s+milestones$/, "$1 / $2 مرحلة"],
    [/^(\d+)\s+of\s+(\d+)\s+done$/, "$1 من $2 خلصوا"],
    [/^(\d+)\s+milestones stand between you and it\.$/, "$1 مرحلة بينك وبينها."],
    [/^MILESTONE (\d+)$/, "مرحلة $1"],
    [/^PROVE IT — MILESTONE (\d+)$/, "أثبتها — مرحلة $1"],
    [/^(\d+)\s+milestone$/, "$1 مرحلة"],
    [/^(\d+)\s+milestones$/, "$1 مرحلة"],
    [/^MORE IN (.+)$/, "كمان في $1"],
    [/^By (.+)$/, "من $1"]
  ];

  /* Language resolution, in this order:
     1. ?lang=ar / ?lang=en  - an explicit choice in the address, always wins, and is remembered
     2. the stored choice     - remembered across pages, reloads and visits, and it wins over the URL
                                path, so someone who picked Arabic is not dragged back to English by
                                landing on an English URL (and the same in reverse)
     3. the /ar path prefix   - a shared or searched Arabic link, honoured for a first-time visitor
     4. English               - the default */
  function store(v) { try { localStorage.setItem('rm.lang', v); } catch (e) { } }
  function stored() { try { return localStorage.getItem('rm.lang'); } catch (e) { return null; } }
  function resolveLang() {
    var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
    if (q) { store(q); return q; }
    var s = stored();
    if (s === 'ar' || s === 'en') return s;
    if (/^\/ar(\/|$)/.test(location.pathname)) { store('ar'); return 'ar'; }
    return 'en';
  }
  var LANG = resolveLang();

  /* The profile page reads its content from /profile.json. In Arabic we serve the
     translated copy instead, by redirecting that one request from inside this layer:
     the base function lives outside this closure and cannot see LANG. */
  if (LANG === 'ar') {
    var baseFetch = window.fetch.bind(window);
    window.fetch = function (u, o) {
      if (u === '/profile.json') u = '/profile.ar.json';
      return baseFetch(u, o);
    };
  }

  function arPath() {
    var p = location.pathname.replace(/\/$/, '') || '/';
    return '/ar' + (p === '/' ? '' : p);
  }
  function enPath() {
    return location.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  }

  var TITLES = { 'ROADMAP — Find your way': 'رود ماب — اعرف طريقك',
                 'Build your profile · ROADMAP': 'ابنِ بروفايلك · رود ماب' };
  function fixTitle() {
    if (LANG !== 'ar') return;
    var t = document.title;
    if (TITLES[t]) { document.title = TITLES[t]; return; }
    if (/ · ROADMAP$/.test(t)) document.title = t.replace(/ · ROADMAP$/, ' · رود ماب');
  }

  function translate(root) {
    if (!root || LANG !== 'ar') return;
    fixTitle();
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!t || !t.trim()) continue;
      var k = t.trim(), out = null;
      if (AR[k]) out = t.replace(k, AR[k]);
      else for (var i = 0; i < RX.length; i++) { if (RX[i][0].test(k)) { out = t.replace(k, k.replace(RX[i][0], RX[i][1])); break; } }
      if (out && out !== t) todo.push([n, out]);
    }
    /* fragments that sit inside a longer sentence: counts and task lines */
    var w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n2;
    while ((n2 = w2.nextNode())) {
      var t2 = n2.nodeValue;
      if (!t2 || !/[A-Za-z]/.test(t2)) continue;
      var CAT = { ALL: 'الكل', DEVELOPMENT: 'تطوير', MOBILE: 'موبايل', INFRA: 'بنية تحتية',
        AI: 'ذكاء اصطناعي', DATA: 'بيانات', SECURITY: 'أمن', DESIGN: 'تصميم', TESTING: 'اختبار',
        NETWORKS: 'شبكات', SYSTEMS: 'أنظمة', GAMES: 'ألعاب', BUSINESS: 'أعمال' };
      var cat = t2.match(/^\s*([A-Z][A-Z &]*?)\s*\/\s*(\d+)\s*MILESTONES?\s*$/);
      if (cat) { n2.nodeValue = (CAT[cat[1]] || cat[1]) + ' / ' + cat[2] + ' مراحل'; continue; }
      var cat2 = t2.match(/^\s*([A-Z][A-Z &]*?)\s*\/\s*LEARNING PATH\s*$/);
      if (cat2) { n2.nodeValue = (CAT[cat2[1]] || cat2[1]) + ' / مسار تعلّم'; continue; }
      var o2 = t2
        .replace(/MILESTONE (\d+)/g, 'مرحلة $1')
        .replace(/MILESTONES?\b/g, 'مراحل')
        .replace(/LEARNING PATH/g, 'مسار تعلّم')
        .replace(/(\d+)\s+milestones\b/g, '$1 مرحلة')
        .replace(/(\d+)\s+milestone\b/g, '$1 مرحلة')
        .replace(/(\d+)%\s+proven/g, '$1% مُنجز')
        .replace(/(\d+)\s+of\s+(\d+)\s+done/g, '$1 من $2 خلصوا')
        .replace(/(\d+)\s+tasks\b/g, '$1 مهام')
        .replace(/(\d+)\s+task\b/g, '$1 مهمة')
        .replace(/do the one before first/g, 'اعمل اللي قبلها الأول')
                .replace(/ done · /g, ' خلصت · ');
      if (o2 !== t2) n2.nodeValue = o2;
    }
    todo.forEach(function (p) { p[0].nodeValue = p[1]; });
    root.querySelectorAll('[placeholder]').forEach(function (el) {
      if (AR[el.getAttribute('placeholder')]) el.setAttribute('placeholder', AR[el.getAttribute('placeholder')]);
    });
  }

  if (LANG === 'ar') {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    document.documentElement.className = 'ar';
  } else {
    /* an /ar URL opened by someone whose choice is English has to flip back,
       otherwise the page keeps the Arabic direction it was built with */
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.documentElement.className = '';
  }



  /* ---- footer credit: made by BPC Core, his name, his accounts ---- */
  var BPC_URL = 'https://bpc-business-platform-core.vercel.app/';
  var LINKS = [
    ['TikTok', 'https://www.tiktok.com/@mhmed_ty'],
    ['Instagram', 'https://www.instagram.com/mohameee74']
  ];
  function creditHTML() {
    var ar = LANG === 'ar';
    var links = LINKS.map(function (l) {
      var label = l[0];
      if (ar && label === 'Portfolio') label = 'البورتفوليو';
      if (ar && label === 'WHAT IF on TikTok') label = 'WHAT IF على TikTok';
      return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + label + ic('ext')+'</a>';
    }).join('<span class="credit-dot">\u00b7</span>');
    return '<div class="credit">' +
      '<div class="credit-line"><span class="credit-made">' + (ar ? 'صُنع بواسطة' : 'MADE BY') + '</span>' +
      '<a class="credit-brand credit-brand-link" href="' + BPC_URL + '" target="_blank" rel="noopener">BPC<b>.</b><i>Core</i>'+ic('ext')+'</a></div>' +
      '<div class="credit-name">' + (ar ? 'محمد أحمد' : 'Mohamed Ahmed') + '</div>' +
      '<div class="credit-links">' + links + '</div></div>';
  }
  var baseFooter = footer;
  footer = function () { return baseFooter() + creditHTML(); };

  /* language button, inside the header the page already renders */
  var baseHeader = header;
  header = function () {
    var h = baseHeader();
    var to = LANG === 'ar' ? enPath() : arPath();
    var label = LANG === 'ar' ? 'English' : 'العربية';
    var btn = '<a class="langbtn" href="' + to + '" hreflang="' + (LANG === 'ar' ? 'en' : 'ar') + '" data-lang="' + (LANG === 'ar' ? 'en' : 'ar') + '">' + label + '</a>';
    return h.replace('</nav>', btn + '</nav>');
  };

  /* the modal is built after render, so translate it as it appears */
  var baseShowStop = showStop;
  showStop = function (r, i) {
    baseShowStop(r, i);
    var m = document.querySelector('.modal-bg');
    if (m) translate(m);
  };
  var baseOpenCert = openCert;
  openCert = function (r) { baseOpenCert(r); var m = document.querySelector('.modal-bg'); if (m) translate(m); };
  var baseOpenCode = openProgressCode;
  openProgressCode = function (r) { baseOpenCode(r); var m = document.querySelector('.modal-bg'); if (m) translate(m); };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.langbtn');
    if (a && a.dataset.lang) store(a.dataset.lang);
  }, true);

  /* routing: /ar/... behaves like /... but reads the Arabic data file */
  var ARDATA = null;
  var baseRender = render;
  render = function () {
    /* the original boot fetch of the English file can land after the Arabic one;
       whenever that happens, put the Arabic data back before rendering */
    if (LANG === 'ar' && ARDATA) data = ARDATA;
    var p = location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/';
    if (p === '/profile') { profilePage(); return; }
    if (p.indexOf('/roadmap/') === 0) { detail(decodeURIComponent(p.split('/')[2])); return; }
    home();
  };

  if (LANG === 'ar') {
    fetch('/roadmaps.ar.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (rows) { ARDATA = normalize(rows); data = ARDATA; render(); translate(document.getElementById('app')); })
      .catch(function (e) {
        console.error('roadmaps.ar.json failed to load:', e);
        render(); translate(document.getElementById('app'));
      });
  }

  /* after every render, translate what is on screen */
  var obs = new MutationObserver(function () { });
  function pass() { translate(document.getElementById('app')); }
  var baseHome = home; home = function () { baseHome(); pass(); };
  var baseDetail = detail; detail = function (id) { baseDetail(id); pass(); };
  var baseProfile = renderProfile; renderProfile = function (p) { baseProfile(p); pass(); };
})();
const $=function(s){return document.querySelector(s)},esc=function(s){return String(s||"").replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
const path=location.pathname.replace(/\/$/,"")||"/";
function header(){return '<header class="top"><a class="brand" href="/">ROADMAP<b>.</b></a><nav><a href="/">Explore</a><a href="/#paths">Learning paths</a></nav></header>'}
function footer(){return '<footer class="footer"><span>ROADMAP — FIND YOUR WAY.</span><span>BUILT ONE STEP AT A TIME.</span></footer>'}
function cover(url,label){return url?' role="img" aria-label="'+esc(label||'Roadmap cover art')+'" style="background-image:linear-gradient(0deg,#17221c30,#17221c05),url(&quot;'+esc(url)+'&quot;);background-size:cover;background-position:center"':''}
function related(r){var sib=data.filter(function(x){return x.category===r.category&&x.id!==r.id}).slice(0,3);if(!sib.length)return '';return '<section class="section related"><div class="eyebrow">MORE IN '+esc(r.category)+'</div><div class="cards">'+sib.map(function(x){return '<article class="card"><div class="card-art"'+cover(x.cover,x.title+' cover art')+'>'+(x.cover?'':'<div class="mini-road"></div><div class="mini-pin">R.</div>')+'</div><small>'+esc(x.category)+' / '+x.stops.length+(x.stops.length===1?' MILESTONE':' MILESTONES')+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p><div style="margin-top:17px"><a class="primary" href="/roadmap/'+encodeURIComponent(x.id)+'">Explore path'+ic('ext')+'</a></div></article>'}).join('')+'</div></section>'}
function home(){document.title="ROADMAP — Find your way";let cat="ALL";function draw(){let rows=data.filter(r=>cat==="ALL"||r.category===cat);$("#app").innerHTML=header()+'<main><section class="hero"><div><div class="eyebrow">YOUR LEARNING, WITH DIRECTION</div><h1>Find your way.<br><em>Build your future.</em></h1><p>Curated learning paths that turn big ambitions into clear next steps. Pick a direction, follow the road, and make every milestone count.</p><div class="actions"><a class="primary" href="#paths">Explore roadmaps'+ic('ext')+'</a></div></div><div class="hero-art"><div class="terrain"></div><div class="road"></div><div class="pin p1">01</div><div class="pin p2">02</div><div class="pin p3">03</div><div class="pin p4">04</div><div class="art-caption">A MAP TO YOUR NEXT CHAPTER</div></div></section><div class="ticker"><span>LEARN WITH PURPOSE</span><span>BUILD REAL SKILLS</span><span>MAKE YOUR NEXT MOVE</span></div><section class="section" id="paths"><div class="section-head"><div><div class="eyebrow">CHOOSE YOUR DIRECTION</div><h2>Explore roadmaps.</h2></div></div><div class="filters">'+["ALL","DEVELOPMENT","MOBILE","INFRA","AI","DATA","SECURITY","DESIGN","TESTING","NETWORKS","SYSTEMS","GAMES","BUSINESS"].map(c=>'<button class="filter '+(cat===c?"active":"")+'" data-cat="'+c+'">'+c+'</button>').join("")+'</div><div class="cards">'+(rows.map(r=>'<article class="card"><div class="card-art"'+cover(r.cover,r.title+' cover art')+'>'+(r.cover?'':'<div class="mini-road"></div><div class="mini-pin">R.</div>')+'</div>'+(r.icon?'<span class="path-icon">'+r.icon+'</span>':'')+'<small>'+esc(r.category)+' / '+r.stops.length+(r.stops.length===1?' MILESTONE':' MILESTONES')+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.description)+'</p>'+(r.source?'<div class="src">By <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a></div>':'')+(r.statusLabel?'<div class="pill-row"><span class="pill">'+esc(r.statusLabel)+'</span></div>':'')+'<div class="meta"><span>'+esc(r.level)+'</span><span>'+esc(r.duration)+'</span></div><div style="margin-top:17px"><a class="primary" href="/roadmap/'+encodeURIComponent(r.id)+'">Explore path'+ic('ext')+'</a></div></article>').join("")||"<p>No roadmaps in this category yet.</p>")+'</div></section></main>'+footer();document.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;draw()})}draw()}
function detail(id){let r=data.find(x=>x.id===id);if(!r){home();return}document.title=r.title+" · ROADMAP";$("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="detail-head"><div><div class="eyebrow">'+esc(r.category)+' / LEARNING PATH</div><h1>'+esc(r.title)+'</h1><p>'+esc(r.description)+'</p><p><b>'+esc(r.level)+'</b> · '+esc(r.duration)+' · '+r.stops.length+(r.stops.length===1?' milestone':' milestones')+'</p></div><div class="outcome"><b>YOUR DESTINATION</b>'+esc(r.outcome)+'</div></div>'+(r.source?'<div class="src-big">Roadmap by <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a> · steps and links as published by Elzero'+(r.statusLabel?' <span class="pill">'+esc(r.statusLabel)+'</span>':'')+'</div>':'')+(r.cover?'<div class="detail-cover"'+cover(r.cover,r.title+' cover art')+'></div>':'')+'<div class="map"><div class="map-road"></div><div class="stops">'+r.stops.map((s,i)=>'<button class="stop '+(s.type==="certificate"?"certificate-stop":"")+'" data-stop="'+i+'"><span class="stop-num">'+(s.type==="certificate"?ic('award'):String(i+1).padStart(2,"0"))+'</span><span class="stop-info"><small>'+(s.type==="certificate"?"CERTIFICATE MILESTONE":"MILESTONE "+String(i+1).padStart(2,"0"))+'</small><b>'+esc(s.title)+'</b><span>'+esc(s.type==="certificate"?(s.provider||"Certificate checkpoint"):s.skill)+'</span>'+(s.status?'<span class="pill pill-sm">'+esc(s.status)+'</span>':'')+'</span><span class="arrow">'+ic('ext')+'</span></button>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")).join("")+'</div></div>'+related(r)+'</main>'+footer();document.querySelectorAll("[data-stop]").forEach(b=>b.onclick=()=>showStop(r,+b.dataset.stop))}
function factsHTML(s){let rows=[["WHAT TO BUILD",s.task],["PORTFOLIO",s.portfolio],["REQUIREMENT",s.requirement],["ESTIMATED TIME",s.duration],["LESSONS / PRACTICE",s.stats],["TYPE",s.badge],["STATUS",s.status]];return rows.filter(r=>r[1]).map(r=>'<div><small>'+r[0]+'</small><p>'+esc(r[1])+'</p></div>').join("")}
function showStop(r,i){let s=r.stops[i],c=s.type==="certificate",m=document.createElement("div");m.className="modal-bg";m.innerHTML='<section class="modal '+(c?"certificate-modal":"")+'"><button class="close">×</button><div class="eyebrow">'+(c?"SPECIAL CERTIFICATE CHECKPOINT":"MILESTONE "+String(i+1).padStart(2,"0"))+'</div><h2>'+esc(s.title)+'</h2>'+(c?'<div class="certificate-ribbon">CERTIFICATE UNLOCK</div>':'')+'<b>'+esc(c?(s.provider||"Certificate milestone"):s.skill)+'</b><p>'+esc(s.detail)+'</p><div class="facts">'+(c?'<div><small>ISSUED BY</small><p>'+esc(s.provider)+'</p></div><div><small>CERTIFICATE LINK</small><p>'+(s.certificateUrl?'<a href="'+esc(s.certificateUrl)+'" target="_blank">View certificate'+ic('ext')+'</a>':'Not added')+'</p></div>':factsHTML(s))+'</div>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")+'<div class="modal-actions">'+resourceLinks(s)+'<button class="filter" id="dismiss">Close</button></div></section>';m.onclick=e=>{if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};document.body.append(m)}
function resourceLinks(s){let list=Array.isArray(s.resources)&&s.resources.length?s.resources:(s.playlist?[{label:"Open learning resource",url:s.playlist}]:[]);return list.map(function(r){return '<a class="primary" href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label||"Open learning resource")+ic('ext')+'</a>'}).join("")}
function certBadge(c){return '<div class="cert-badge"><div class="cert-tag"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="#8a6410" d="M12 1.8a7.2 7.2 0 0 0-4.3 13L6.2 22l5.8-2.7 5.8 2.7-1.5-7.2A7.2 7.2 0 0 0 12 1.8Zm0 3.1a4.1 4.1 0 1 1 0 8.2 4.1 4.1 0 0 1 0-8.2Z"/></svg>OPTIONAL CERTIFICATE</div><b>'+esc(c.name)+'</b><div class="cert-meta">'+[c.provider,c.code,c.cost].filter(Boolean).map(esc).join(" \u00b7 ")+'</div>'+(c.note?'<div class="cert-note">'+esc(c.note)+'</div>':'')+(c.link?'<a class="cert-link" href="'+esc(c.link)+'" target="_blank" rel="noopener">'+esc(c.linkLabel||"View exam")+ic('ext')+'</a>':'')+'</div>'}
let data=[];
function normalize(rows){rows.forEach(function(r){r.stops=(r.stops||[]).map(function(s){if(Array.isArray(s))return {title:s[0]||"",skill:s[1]||"",detail:s[2]||"",task:s[3]||"",portfolio:s[4]||"",requirement:s[5]||"",playlist:s[6]||"",duration:s[7]||"",type:"lesson"};var o=Object.assign({type:"lesson"},s);if(typeof o.certificate==="string"){o.requirement=o.requirement||o.certificate;delete o.certificate}return o})});return rows}
function render(){if(path.startsWith("/roadmap/"))detail(decodeURIComponent(path.split("/")[2]));else home()}
fetch("/roadmaps.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(function(rows){data=normalize(Array.isArray(rows)?rows:[]);render()}).catch(function(e){console.error("roadmaps.json failed to load:",e);$("#app").innerHTML=header()+'<main class="section"><div class="eyebrow">CONTENT UNAVAILABLE</div><h2>The roadmaps could not load.</h2><p>Check your connection and refresh the page.</p></main>'+footer()});

/* ============ progress, task gates, certificate, profile ============ */
var PKEY='rm.progress.v1',NKEY='rm.name.v1';
function pAll(){try{return JSON.parse(localStorage.getItem(PKEY)||'{}')||{}}catch(e){return {}}}
function pSave(o){try{localStorage.setItem(PKEY,JSON.stringify(o))}catch(e){}}
function pPath(id){var a=pAll();return a[id]||{}}
function pStop(id,i){var p=pPath(id);return p[i]||{t:{},skip:false}}
function setStop(id,i,val){var a=pAll();a[id]=a[id]||{};a[id][i]=val;pSave(a)}
function tasksOf(s){return Array.isArray(s.tasks)?s.tasks:[]}
function stopDone(id,i,s){var st=pStop(id,i),t=tasksOf(s),all=true;
  for(var j=0;j<t.length;j++){if(!(st.t&&st.t[j])){all=false;break}}
  if(t.length)return all;return !!st.skip}
function pathCount(r){var d=0;r.stops.forEach(function(s,i){if(stopDone(r.id,i,s))d++});return {done:d,total:r.stops.length,pct:Math.round(d/r.stops.length*100)}}
function toggleTask(id,i,j){var st=pStop(id,i);st.t=st.t||{};st.t[j]=!st.t[j];setStop(id,i,st)}

function header(){
  var ar = document.documentElement.lang === 'ar';
  function u(x){ return ar ? '/ar' + x : x; }
  return '<header class="top"><a class="brand" href="' + u('/') + '">ROADMAP<b>.</b></a><nav>' +
    '<a href="' + u('/') + '">' + (ar ? 'استكشف' : 'Explore') + '</a>' +
    '<a href="' + u('/') + '#paths">' + (ar ? 'المسارات' : 'Learning paths') + '</a>' +
    '<a href="' + u('/profile') + '">' + (ar ? 'ابنِ بروفايلك' : 'Build your profile') + '</a>' +
    '</nav></header>';
}
/* the brand is a latin word with a full stop: keep it reading ROADMAP. in RTL */
(function () {
  var css = '[dir="rtl"] .brand,[dir="rtl"] .cd-brand,[dir="rtl"] .cd-seal,[dir="rtl"] .cs-brand,[dir="rtl"] .cs-seal{direction:ltr;unicode-bidi:isolate}';
  var st = document.createElement('style');
  st.appendChild(document.createTextNode(css));
  document.head.appendChild(st);
})();

function progressPanel(r){
  var c=pathCount(r);
  return '<div class="progress-panel"><div class="pp-head"><span class="eyebrow">YOUR PROGRESS</span><b>'+c.done+' / '+c.total+' milestones</b></div>'+
  '<div class="pp-bar"><i style="width:'+c.pct+'%"></i></div>'+
  '<div class="pp-foot"><span>'+c.pct+'% proven</span><button class="linkish" id="pexport">Saved in this browser only · export a code</button></div></div>';
}

function detail(id){
  var r=data.find(function(x){return x.id===id});if(!r){home();return}
  document.title=r.title+" · ROADMAP";
  var c=pathCount(r);
  var stops=r.stops.map(function(s,i){
    var done=stopDone(r.id,i,s),prev=i>0?stopDone(r.id,i-1,r.stops[i-1]):true,gated=!done&&!prev,tn=tasksOf(s).length;
    return '<button class="stop '+(s.type==="certificate"?"certificate-stop":"")+(done?" stop-done":"")+(gated?" stop-gated":"")+'" data-stop="'+i+'"><span class="stop-num">'+(s.type==="certificate"?ic('award'):String(i+1).padStart(2,"0"))+'</span><span class="stop-info"><small>'+(s.type==="certificate"?"CERTIFICATE MILESTONE":"MILESTONE "+String(i+1).padStart(2,"0"))+'</small><b>'+esc(s.title)+'</b><span>'+esc(s.type==="certificate"?(s.provider||"Certificate checkpoint"):s.skill)+'</span>'+(s.status?'<span class="pill pill-sm">'+esc(s.status)+'</span>':'')+(tn?'<span class="stop-tasks">'+(done?ic('check')+' done · ':'')+tn+' task'+(tn===1?'':'s')+(gated?' · do the one before first':'')+'</span>':'')+'</span>'+(done?'<span class="stop-mark">'+ic('check')+'</span>':(gated?'<span class="stop-gate">'+ic('lock')+'</span>':''))+'<span class="arrow">'+ic('ext')+'</span></button>'+(s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")
  }).join("");
  var cta=c.pct===100
    ? '<div class="cert-cta ready"><div><div class="eyebrow">PATH COMPLETE</div><b>'+esc(r.title)+' — every milestone proven.</b><p>Your ROADMAP certificate is unlocked. Put your name on it, then save or print it.</p></div><button class="primary" id="claim">Claim your certificate'+ic('ext')+'</button></div>'
    : '<div class="cert-cta"><div><div class="eyebrow">CERTIFICATE LOCKED</div><b>'+c.total+' milestones stand between you and it.</b><p>Every milestone has a short set of tasks. Finish them and the certificate unlocks here.</p></div><span class="cta-lock">'+c.done+' / '+c.total+'</span></div>';
  var projCta=(r.projects&&r.projects.length)?'<section class="prof-sec"><div class="eyebrow">THE PROJECTS THIS PATH GIVES YOU</div><h2>What you finish with.</h2><ul class="proj big">'+r.projects.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="prof-note">Build these well and this is when you are genuinely ready to work. They are the same work the milestones above ask for.</p></section>':'';
  var profCta='<div class="prof-cta"><div class="pc-art"><svg viewBox="0 0 120 88" width="120" height="88" shape-rendering="crispEdges" aria-hidden="true"><rect x="0" y="0" width="120" height="88" fill="#ffffff" stroke="#cfd8d0" stroke-width="2"/><rect x="8" y="10" width="28" height="28" fill="#eef3ee"/><rect x="16" y="16" width="12" height="12" fill="#08c99a"/><rect x="12" y="30" width="20" height="6" fill="#9fb3a6"/><rect x="44" y="12" width="56" height="7" fill="#cfd8d0"/><rect x="44" y="26" width="60" height="5" fill="#e3e8e2"/><rect x="44" y="36" width="44" height="5" fill="#e3e8e2"/><rect x="44" y="52" width="34" height="11" fill="#08c99a"/><rect x="82" y="52" width="22" height="11" fill="#e3e8e2"/><rect x="8" y="62" width="28" height="5" fill="#e3e8e2"/><rect x="8" y="72" width="46" height="5" fill="#e3e8e2"/><rect x="60" y="72" width="22" height="5" fill="#08c99a" opacity="0.55"/></svg></div><div class="pc-body"><div class="eyebrow">NEXT STEP</div><b>Path done. Now the profile.</b><p>The certificate proves the path. The profile is what gets you the interview: a headline, three lines about you, two projects with links. One evening to start it.</p></div><a class="primary" href="/profile">Start your profile'+ic('ext')+'</a></div>';
  $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="detail-head"><div><div class="eyebrow">'+esc(r.category)+' / LEARNING PATH</div><h1>'+esc(r.title)+'</h1><p>'+esc(r.description)+'</p><p><b>'+esc(r.level)+'</b> · '+esc(r.duration)+' · '+r.stops.length+(r.stops.length===1?' milestone':' milestones')+'</p></div><div class="outcome"><b>YOUR DESTINATION</b>'+esc(r.outcome)+'</div></div>'+
  (r.source?'<div class="src-big">Roadmap by <a href="'+esc(r.source.url)+'" target="_blank" rel="noopener">'+esc(r.source.name)+ic('ext')+'</a> · steps and links as published by Elzero'+(r.statusLabel?' <span class="pill">'+esc(r.statusLabel)+'</span>':'')+'</div>':'')+
  progressPanel(r)+
  (r.cover?'<div class="detail-cover"'+cover(r.cover,r.title+' cover art')+'></div>':'')+
  '<div class="map"><div class="map-road"></div><div class="stops">'+stops+'</div></div>'+cta+projCta+profCta+related(r)+'</main>'+footer();
  document.querySelectorAll("[data-stop]").forEach(function(b){b.onclick=function(){showStop(r,+b.dataset.stop)}});
  var cl=$("#claim");if(cl)cl.onclick=function(){openCert(r)};
  var ex=$("#pexport");if(ex)ex.onclick=function(){openProgressCode(r)};
  if(location.hash==="#cert"&&c.pct===100)openCert(r);
  var mm=location.hash.match(/^#m(\d+)$/);if(mm){var k=+mm[1]-1;if(r.stops[k])showStop(r,k)}
}

function refresh(r){
  var y=window.scrollY;detail(r.id);window.scrollTo(0,y);
  var m=document.querySelector(".modal-bg");if(m)m.remove();showStop(r,window.__stopIdx||0);
}

function gateLine(s){var p=s.portfolio||"something you can show";return "Skip it if you must — nothing is locked. Do it anyway: this is the milestone that turns the reading into "+esc(p)+"."}

function tasksHTML(r,i,s){
  var st=pStop(r.id,i),t=tasksOf(s),done=stopDone(r.id,i,s);
  if(!t.length)return '';
  return '<div class="tasks"><div class="eyebrow">PROVE IT — MILESTONE '+String(i+1).padStart(2,"0")+'</div><p class="gate-note">'+gateLine(s)+'</p><div class="task-list">'+
    t.map(function(x,j){return '<label class="task'+(st.t&&st.t[j]?' on':'')+'"><input type="checkbox" data-t="'+j+'"'+(st.t&&st.t[j]?' checked':'')+'><span>'+esc(x)+'</span></label>'}).join("")+
    '</div><div class="task-foot">'+(done?'<b class="ok">'+ic('check')+' Milestone proven</b>':'<span>'+t.filter(function(_,j){return st.t&&st.t[j]}).length+' of '+t.length+' done</span>')+'<button class="linkish" data-skip="1">'+(done?'Mark as not done':'Skip the tasks and mark it done')+'</button></div></div>';
}

function showStop(r,i){
  window.__stopIdx=i;
  var s=r.stops[i],c=s.type==="certificate",m=document.createElement("div");m.className="modal-bg";
  m.innerHTML='<section class="modal '+(c?"certificate-modal":"")+'"><button class="close">×</button><div class="eyebrow">'+(c?"SPECIAL CERTIFICATE CHECKPOINT":"MILESTONE "+String(i+1).padStart(2,"0"))+'</div><h2>'+esc(s.title)+'</h2>'+(c?'<div class="certificate-ribbon">CERTIFICATE UNLOCK</div>':'')+'<b>'+esc(c?(s.provider||"Certificate milestone"):s.skill)+'</b><p>'+esc(s.detail)+'</p><div class="facts">'+(c?'<div><small>ISSUED BY</small><p>'+esc(s.provider)+'</p></div><div><small>CERTIFICATE LINK</small><p>'+(s.certificateUrl?'<a href="'+esc(s.certificateUrl)+'" target="_blank">View certificate'+ic('ext')+'</a>':'Not added')+'</p></div>':factsHTML(s))+'</div>'+
  (s.certificate&&typeof s.certificate==="object"?certBadge(s.certificate):"")+
  tasksHTML(r,i,s)+
  '<div class="modal-actions">'+resourceLinks(s)+'<button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  m.querySelectorAll("input[data-t]").forEach(function(cb){cb.onchange=function(){toggleTask(r.id,i,+cb.dataset.t);refresh(r)}});
  var sk=m.querySelector("[data-skip]");if(sk)sk.onclick=function(){var st=pStop(r.id,i);st.skip=!stopDone(r.id,i,s);if(st.skip){st.t={}}setStop(r.id,i,st);refresh(r)};
  document.body.append(m);
}

function openCert(r){
  var name=(localStorage.getItem(NKEY)||"").trim(),c=pathCount(r),d=new Date();
  var id="RM-"+r.id.replace(/[^a-z]/gi,"").slice(0,6).toUpperCase()+"-"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0");
  var date=d.toLocaleDateString("en-GB",{day:"2-digit",month:"long",year:"numeric"});
  var m=document.createElement("div");m.className="modal-bg cert-bg";
  m.innerHTML='<section class="modal cert-modal"><button class="close">×</button>'+
   '<div class="cert-sheet"><div class="cs-inner">'+
     '<div class="cs-top"><span class="cs-brand">ROADMAP<b>.</b></span><span class="cs-seal">R.</span></div>'+
     '<div class="cs-eyebrow">CERTIFICATE OF COMPLETION</div>'+
     '<div class="cs-line">This certifies that</div>'+
     '<input class="cs-name" id="certName" maxlength="40" placeholder="YOUR NAME" value="'+esc(name)+'" aria-label="Your name">'+
     '<div class="cs-line">has completed all '+c.total+' milestones and every task in</div>'+
     '<div class="cs-path">'+esc(r.title)+'</div>'+
     '<div class="cs-road"><i></i><i></i><i></i></div><div class="cs-caption">every milestone · every task</div>'+
     '<div class="cs-row"><div><small>DATE</small><span>'+esc(date)+'</span></div><div><small>CERTIFICATE ID</small><span>'+esc(id)+'</span></div><div><small>ISSUED BY</small><span>ROADMAP</span></div></div>'+
     '<div class="cs-foot">A ROADMAP completion certificate for this learning path. It is not an Oracle, CompTIA or Microsoft certification, and it is not affiliated with any of them.</div>'+
   '</div></div>'+
   '<div class="cert-tools"><button class="primary" id="printCert">Print or save as PDF'+ic('ext')+'</button><button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  document.body.append(m);
  var inp=m.querySelector("#certName");
  inp.oninput=function(){try{localStorage.setItem(NKEY,inp.value)}catch(e){}};
  inp.focus();
  m.querySelector("#printCert").onclick=function(){document.body.classList.add("printing");window.print();setTimeout(function(){document.body.classList.remove("printing")},400)};
}

function openProgressCode(r){
  var m=document.createElement("div");m.className="modal-bg";
  m.innerHTML='<section class="modal"><button class="close">×</button><div class="eyebrow">YOUR PROGRESS</div><h2>Move it to another device.</h2>'+
  '<p>Progress lives in this browser only, on this device. It is kept apart from the roadmaps themselves, which always come from the site. Copy this code and paste it on another device to carry your progress over.</p>'+
  '<textarea class="pcode" id="pcode" spellcheck="false">'+esc(JSON.stringify(pAll()))+'</textarea>'+
  '<div class="modal-actions"><button class="primary" id="pcopy">Copy code</button><button class="filter" id="pimport">Import from the box</button><button class="filter" id="dismiss">Close</button></div></section>';
  m.onclick=function(e){if(e.target===m||e.target.closest(".close")||e.target.id==="dismiss")m.remove()};
  document.body.append(m);
  m.querySelector("#pcopy").onclick=function(){var t=m.querySelector("#pcode");t.select();try{document.execCommand("copy");this.textContent="Copied"}catch(e){}};
  m.querySelector("#pimport").onclick=function(){try{var o=JSON.parse(m.querySelector("#pcode").value);pSave(o);m.remove();detail(r.id)}catch(e){alert("That code could not be read.")}};
}

function renderProfile(p){
  var h=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="prof-head"><div class="eyebrow">PROFILE</div><h1>Build your profile.</h1><p class="lead">'+esc(p.intro)+'</p></div>';
  h+='<div class="prof-sec"><div class="eyebrow">01 · WHEN TO START</div><h2>When to open the profile.</h2></div>';
  h+='<div class="prof-grid">'+p.when.map(function(w){return '<div class="prof-card"><small>'+esc(w.at)+'</small><b>'+esc(w.title)+'</b><p>'+esc(w.body)+'</p></div>'}).join("")+'</div>';
  h+='<section class="prof-sec"><div class="eyebrow">02 · WHAT GOES IN IT</div><h2>The five parts, in the order to fill them.</h2><div class="prof-list">'+p.parts.map(function(x,i){return '<div class="prof-part"><span class="pp-num">'+String(i+1).padStart(2,"0")+'</span><div><b>'+esc(x.h)+'</b><p>'+esc(x.p)+'</p>'+(x.example?'<p class="eg">'+esc(x.example)+'</p>':'')+'</div></div>'}).join("")+'</div></section>';
  h+='<section class="prof-sec"><div class="eyebrow">03 · REAL PROFILES</div><h2>What people in these fields actually do.</h2><p class="prof-note">'+esc(p.examplesNote)+'</p>';
  p.examples.forEach(function(g){
    h+='<div class="prof-field"><h3>'+esc(g.field)+'</h3>';
    g.people.forEach(function(x){
      h+='<div class="prof-person"><div class="pp-head2"><a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+esc(x.name)+ic('ext')+'</a><span>'+esc(x.role)+'</span></div><ul>'+x.why.map(function(w){return '<li>'+esc(w)+'</li>'}).join("")+'</ul></div>';
    });
    h+='</div>';
  });
  h+='</section>';
  h+='<section class="prof-sec"><div class="eyebrow">04 · PROJECTS TO FINISH FIRST</div><h2>The projects that have to be finished first.</h2><p class="prof-note">'+esc(p.projectsNote)+'</p>';
  p.projects.forEach(function(g){
    h+='<div class="prof-field"><h3>'+esc(g.field)+'</h3><ul class="proj">'+g.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join("")+'</ul></div>';
  });
  h+='</section>';
    h+='<section class="prof-sec"><div class="eyebrow">05 \u00b7 APPLYING</div><h2>Where to look, what to send, in what order.</h2><p class="prof-note">'+esc(p.apply.note)+'</p>';
  p.apply.steps.forEach(function(s){h+='<div class="apply-step"><div class="as-n">'+esc(s.n)+'</div><div class="as-b"><b>'+esc(s.title)+'</b><p>'+esc(s.body)+'</p>'+(s.items&&s.items.length?'<ul class="proj">'+s.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul>':'')+'</div></div>'});
  h+='<div class="apply-after"><b>'+esc(p.apply.after.title)+'</b><ul class="proj">'+p.apply.after.items.map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ul></div></section>';
  h+='<section class="prof-sec"><div class="eyebrow">06 · THE SHORT VERSION</div><h2>If you only do five things.</h2><ul class="proj big">'+p.checklist.map(function(i){return '<li>'+esc(i)+'</li>'}).join("")+'</ul></section>';
  h+='</main>'+footer();
  $("#app").innerHTML=h;
}

function profilePage(){
  document.title="Build your profile · ROADMAP";
  $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><div class="eyebrow">PROFILE</div><h1>Build your profile.</h1><p class="lead">Loading…</p></main>'+footer();
  fetch("/profile.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json()}).then(renderProfile).catch(function(e){
    console.error("profile.json failed:",e);
    $("#app").innerHTML=header()+'<main class="detail"><a class="back" href="/">'+ic('back')+'All roadmaps</a><h1>Profile guidance could not load.</h1><p>Check your connection and refresh.</p></main>'+footer();
  });
}

function render(){if(path==="/profile")profilePage();else if(path.startsWith("/roadmap/"))detail(decodeURIComponent(path.split("/")[2]));else home()}
/* ---- icons: Lucide (ISC) drawn inline as SVG, one set, no network request ---- */
var IC={
 ext:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
 back:'<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 award:'<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>'};
function ic(n,c){return '<svg class="ic ic-'+n+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+IC[n]+'</svg>'}
/* ============ language: Arabic / English ============
   Additive layer. Nothing above this block changes, so the English site renders
   exactly as it did. On /ar pages (window.__RM_LANG === 'ar') or ?lang=ar the
   Arabic data file is loaded, the document flips to rtl, and the static English
   interface phrases are swapped for Arabic after each render. */
(function () {
  var AR = {
    "Explore": "استكشف",
    "Learning paths": "المسارات",
    "Build your profile": "ابنِ بروفايلك",
    "YOUR LEARNING, WITH DIRECTION": "تعلّمك، وله اتجاه",
    "Find your way.": "اعرف طريقك.",
    "Build your future.": "وابني مستقبلك.",
    "Curated learning paths that turn big ambitions into clear next steps. Pick a direction, follow the road, and make every milestone count.": "مسارات تعلّم مرتّبة تحوّل الطموح الكبير لخطوات واضحة. اختر اتجاه، امشي على الطريق، وخلّي كل مرحلة تفرق.",
    "Explore roadmaps": "استكشف المسارات",
    "A MAP TO YOUR NEXT CHAPTER": "خريطة فصلك الجاي",
    "LEARN WITH PURPOSE": "اتعلّم بهدف",
    "BUILD REAL SKILLS": "ابني مهارة حقيقية",
    "MAKE YOUR NEXT MOVE": "خد خطوتك الجاية",
    "CHOOSE YOUR DIRECTION": "اختر اتجاهك",
    "Explore roadmaps.": "استكشف المسارات.",
    "ALL": "الكل", "DEVELOPMENT": "تطوير", "MOBILE": "موبايل", "INFRA": "بنية تحتية",
    "AI": "ذكاء اصطناعي", "DATA": "بيانات", "SECURITY": "أمن", "DESIGN": "تصميم",
    "TESTING": "اختبار", "NETWORKS": "شبكات", "SYSTEMS": "أنظمة", "GAMES": "ألعاب", "BUSINESS": "أعمال",
    "Explore path": "ادخل المسار",
    "MILESTONE": "مرحلة", "MILESTONES": "مراحل",
    "No roadmaps in this category yet.": "مفيش مسارات في التصنيف ده لسه.",
    "ROADMAP — FIND YOUR WAY.": "رود ماب - اعرف طريقك.",
    "BUILT ONE STEP AT A TIME.": "خطوة كل مرة.",
    "All roadmaps": "كل المسارات",
    " / LEARNING PATH": " / مسار تعلّم",
    "YOUR DESTINATION": "اللي هتوصل له",
    "YOUR PROGRESS": "تقدّمك",
    "milestone": "مرحلة", "milestones": "مرحلة",
    "% proven": "% مُنجز",
    "Saved in this browser only · export a code": "محفوظ في المتصفح ده بس · طلّع كود",
    "WHAT TO BUILD": "اللي تبنيه",
    "PORTFOLIO": "في البورتفوليو",
    "REQUIREMENT": "المطلوب قبلها",
    "ESTIMATED TIME": "الوقت المتوقّع",
    "LESSONS / PRACTICE": "دروس / تدريب",
    "TYPE": "النوع",
    "STATUS": "الحالة",
    "PROVE IT — MILESTONE ": "أثبتها — مرحلة ",
    "SPECIAL CERTIFICATE CHECKPOINT": "محطة شهادة خاصة",
    "CERTIFICATE MILESTONE": "محطة شهادة",
    "OPTIONAL CERTIFICATE": "شهادة اختيارية",
    "CERTIFICATE UNLOCK": "فتح الشهادة",
    "ISSUED BY": "جهة الإصدار",
    "CERTIFICATE LINK": "لينك الشهادة",
    "View certificate": "شوف الشهادة",
    "Not added": "مش مضاف",
    "Close": "اقفل",
    "Skip the tasks and mark it done": "عدّي المهام وعلّمها خلصت",
    "Mark as not done": "رجّعها مش منجزة",
    "Milestone proven": "المرحلة مُثبتة",
    " done · ": " خلصت · ",
    " · do the one before first": " · اعمل اللي قبلها الأول",
    " task": " مهمة", " tasks": " مهام",
    "PATH COMPLETE": "المسار كامل",
    "CERTIFICATE LOCKED": "الشهادة مقفولة",
    "Claim your certificate": "استلم شهادتك",
    "Your ROADMAP certificate is unlocked. Put your name on it, then save or print it.": "شهادة رود ماب اتفتحت. اكتب اسمك عليها، وبعدين احفظها أو اطبعها.",
    "Every milestone has a short set of tasks. Finish them and the certificate unlocks here.": "كل مرحلة فيها شوية مهام. خلّصها والشهادة تتفتح هنا.",
    "THE PROJECTS THIS PATH GIVES YOU": "المشاريع اللي المسار ده بيديهالك",
    "What you finish with.": "اللي هتخلص بيه.",
    "Build these well and this is when you are genuinely ready to work. They are the same work the milestones above ask for.": "اعملهم كويس وساعتها تكون جاهز تشتغل فعلًا. هما نفس الشغل اللي المراحل اللي فوق بتطلبه.",
    "NEXT STEP": "الخطوة الجاية",
    "Path done. Now the profile.": "خلصت المسار. دلوقتي البروفايل.",
    "The certificate proves the path. The profile is what gets you the interview: a headline, three lines about you, two projects with links. One evening to start it.": "الشهادة بتثبت إنك خلّصت المسار. البروفايل هو اللي بيجيب الإنترفيو: عنوان، تلات سطور عنك، مشروعين بلينكات. ليلة واحدة تبدأه.",
    "Start your profile": "ابدأ بروفايلك",
    "By": "من",
    "MORE COURSES COMING": "كورسات جاية",
    "MORE IN ": "كمان في ",
    "Skip it if you must — nothing is locked. Do it anyway: this is the milestone that turns the reading into ": "لو لازم، عدّيها - مفيش حاجة مقفولة. بس اعملها: المرحلة دي هي اللي بتحوّل القراية لـ ",
    "Content unavailable": "المحتوى مش متاح",
    "The roadmaps could not load.": "المسارات محمّلتش.",
    "Check your connection and refresh the page.": "اتأكد من النت وحدّث الصفحة.",
    "Roadmap cover art": "غلاف المسار",
    "PROFILE": "بروفايل",
    "Build your profile.": "ابنِ بروفايلك.",
    "When to open the profile.": "إمتى تفتح البروفايل.",
    "The five parts, in the order to fill them.": "الخمس أجزاء، بترتيب تعبئتها.",
    "What people in these fields actually do.": "الناس في المجالات دي بتعمل إيه فعلًا.",
    "The projects that have to be finished first.": "المشاريع اللي لازم تخلص الأول.",
    "Where to look, what to send, in what order.": "تدوّر فين، تبعت إيه، وبأي ترتيب.",
    "If you only do five things.": "لو هتعمل خمس حاجات بس.",
    "01 · WHEN TO START": "01 · إمتى تبدأ",
    "02 · WHAT GOES IN IT": "02 · إيه اللي يدخل فيه",
    "03 · REAL PROFILES": "03 · بروفايلات حقيقية",
    "04 · PROJECTS TO FINISH FIRST": "04 · مشاريع تخلصها الأول",
    "05 · APPLYING": "05 · التقديم",
    "06 · THE SHORT VERSION": "06 · النسخة القصيرة",
    "Loading…": "بيحمّل…",
    "Profile guidance could not load.": "محتوى البروفايل ماجاش.",
    "Check your connection and refresh.": "اتأكد من النت وحدّث الصفحة.",
    "Copied": "اتنسخ",
    "That code could not be read.": "الكود ده مش مقروء.",
    "Saved in this browser only · export a code": "محفوظ في المتصفح ده بس · صدّر كود",
    "Saved in this browser only": "محفوظ في المتصفح ده بس",
    "Mark as done": "علّمها خلصت"
  };
  var RX = [
    [/^(\d+)\s*\/\s*(\d+)\s+milestones$/, "$1 / $2 مرحلة"],
    [/^(\d+)\s+of\s+(\d+)\s+done$/, "$1 من $2 خلصوا"],
    [/^(\d+)\s+milestones stand between you and it\.$/, "$1 مرحلة بينك وبينها."],
    [/^MILESTONE (\d+)$/, "مرحلة $1"],
    [/^PROVE IT — MILESTONE (\d+)$/, "أثبتها — مرحلة $1"],
    [/^(\d+)\s+milestone$/, "$1 مرحلة"],
    [/^(\d+)\s+milestones$/, "$1 مرحلة"],
    [/^MORE IN (.+)$/, "كمان في $1"],
    [/^By (.+)$/, "من $1"]
  ];

  /* Language resolution, in this order:
     1. ?lang=ar / ?lang=en  - an explicit choice in the address, always wins, and is remembered
     2. the stored choice     - remembered across pages, reloads and visits, and it wins over the URL
                                path, so someone who picked Arabic is not dragged back to English by
                                landing on an English URL (and the same in reverse)
     3. the /ar path prefix   - a shared or searched Arabic link, honoured for a first-time visitor
     4. English               - the default */
  function store(v) { try { localStorage.setItem('rm.lang', v); } catch (e) { } }
  function stored() { try { return localStorage.getItem('rm.lang'); } catch (e) { return null; } }
  function resolveLang() {
    var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
    if (q) { store(q); return q; }
    var s = stored();
    if (s === 'ar' || s === 'en') return s;
    if (/^\/ar(\/|$)/.test(location.pathname)) { store('ar'); return 'ar'; }
    return 'en';
  }
  var LANG = resolveLang();

  /* The profile page reads its content from /profile.json. In Arabic we serve the
     translated copy instead, by redirecting that one request from inside this layer:
     the base function lives outside this closure and cannot see LANG. */
  if (LANG === 'ar') {
    var baseFetch = window.fetch.bind(window);
    window.fetch = function (u, o) {
      if (u === '/profile.json') u = '/profile.ar.json';
      return baseFetch(u, o);
    };
  }

  function arPath() {
    var p = location.pathname.replace(/\/$/, '') || '/';
    return '/ar' + (p === '/' ? '' : p);
  }
  function enPath() {
    return location.pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  }

  var TITLES = { 'ROADMAP — Find your way': 'رود ماب — اعرف طريقك',
                 'Build your profile · ROADMAP': 'ابنِ بروفايلك · رود ماب' };
  function fixTitle() {
    if (LANG !== 'ar') return;
    var t = document.title;
    if (TITLES[t]) { document.title = TITLES[t]; return; }
    if (/ · ROADMAP$/.test(t)) document.title = t.replace(/ · ROADMAP$/, ' · رود ماب');
  }

  function translate(root) {
    if (!root || LANG !== 'ar') return;
    fixTitle();
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!t || !t.trim()) continue;
      var k = t.trim(), out = null;
      if (AR[k]) out = t.replace(k, AR[k]);
      else for (var i = 0; i < RX.length; i++) { if (RX[i][0].test(k)) { out = t.replace(k, k.replace(RX[i][0], RX[i][1])); break; } }
      if (out && out !== t) todo.push([n, out]);
    }
    /* fragments that sit inside a longer sentence: counts and task lines */
    var w2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n2;
    while ((n2 = w2.nextNode())) {
      var t2 = n2.nodeValue;
      if (!t2 || !/[A-Za-z]/.test(t2)) continue;
      var CAT = { ALL: 'الكل', DEVELOPMENT: 'تطوير', MOBILE: 'موبايل', INFRA: 'بنية تحتية',
        AI: 'ذكاء اصطناعي', DATA: 'بيانات', SECURITY: 'أمن', DESIGN: 'تصميم', TESTING: 'اختبار',
        NETWORKS: 'شبكات', SYSTEMS: 'أنظمة', GAMES: 'ألعاب', BUSINESS: 'أعمال' };
      var cat = t2.match(/^\s*([A-Z][A-Z &]*?)\s*\/\s*(\d+)\s*MILESTONES?\s*$/);
      if (cat) { n2.nodeValue = (CAT[cat[1]] || cat[1]) + ' / ' + cat[2] + ' مراحل'; continue; }
      var cat2 = t2.match(/^\s*([A-Z][A-Z &]*?)\s*\/\s*LEARNING PATH\s*$/);
      if (cat2) { n2.nodeValue = (CAT[cat2[1]] || cat2[1]) + ' / مسار تعلّم'; continue; }
      var o2 = t2
        .replace(/MILESTONE (\d+)/g, 'مرحلة $1')
        .replace(/MILESTONES?\b/g, 'مراحل')
        .replace(/LEARNING PATH/g, 'مسار تعلّم')
        .replace(/(\d+)\s+milestones\b/g, '$1 مرحلة')
        .replace(/(\d+)\s+milestone\b/g, '$1 مرحلة')
        .replace(/(\d+)%\s+proven/g, '$1% مُنجز')
        .replace(/(\d+)\s+of\s+(\d+)\s+done/g, '$1 من $2 خلصوا')
        .replace(/(\d+)\s+tasks\b/g, '$1 مهام')
        .replace(/(\d+)\s+task\b/g, '$1 مهمة')
        .replace(/do the one before first/g, 'اعمل اللي قبلها الأول')
                .replace(/ done · /g, ' خلصت · ');
      if (o2 !== t2) n2.nodeValue = o2;
    }
    todo.forEach(function (p) { p[0].nodeValue = p[1]; });
    root.querySelectorAll('[placeholder]').forEach(function (el) {
      if (AR[el.getAttribute('placeholder')]) el.setAttribute('placeholder', AR[el.getAttribute('placeholder')]);
    });
  }

  if (LANG === 'ar') {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    document.documentElement.className = 'ar';
  } else {
    /* an /ar URL opened by someone whose choice is English has to flip back,
       otherwise the page keeps the Arabic direction it was built with */
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.documentElement.className = '';
  }



  /* ---- footer credit: made by BPC Core, his name, his accounts ---- */
  var BPC_URL = 'https://bpc-business-platform-core.vercel.app/';
  var LINKS = [
    ['TikTok', 'https://www.tiktok.com/@mhmed_ty'],
    ['Instagram', 'https://www.instagram.com/mohameee74']
  ];
  function creditHTML() {
    var ar = LANG === 'ar';
    var links = LINKS.map(function (l) {
      var label = l[0];
      if (ar && label === 'Portfolio') label = 'البورتفوليو';
      if (ar && label === 'WHAT IF on TikTok') label = 'WHAT IF على TikTok';
      return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + label + ic('ext')+'</a>';
    }).join('<span class="credit-dot">\u00b7</span>');
    return '<div class="credit">' +
      '<div class="credit-line"><span class="credit-made">' + (ar ? 'صُنع بواسطة' : 'MADE BY') + '</span>' +
      '<a class="credit-brand credit-brand-link" href="' + BPC_URL + '" target="_blank" rel="noopener">BPC<b>.</b><i>Core</i>'+ic('ext')+'</a></div>' +
      '<div class="credit-name">' + (ar ? 'محمد أحمد' : 'Mohamed Ahmed') + '</div>' +
      '<div class="credit-links">' + links + '</div></div>';
  }
  var baseFooter = footer;
  footer = function () { return baseFooter() + creditHTML(); };

  /* language button, inside the header the page already renders */
  var baseHeader = header;
  header = function () {
    var h = baseHeader();
    var to = LANG === 'ar' ? enPath() : arPath();
    var label = LANG === 'ar' ? 'English' : 'العربية';
    var btn = '<a class="langbtn" href="' + to + '" hreflang="' + (LANG === 'ar' ? 'en' : 'ar') + '" data-lang="' + (LANG === 'ar' ? 'en' : 'ar') + '">' + label + '</a>';
    return h.replace('</nav>', btn + '</nav>');
  };

  /* the modal is built after render, so translate it as it appears */
  var baseShowStop = showStop;
  showStop = function (r, i) {
    baseShowStop(r, i);
    var m = document.querySelector('.modal-bg');
    if (m) translate(m);
  };
  var baseOpenCert = openCert;
  openCert = function (r) { baseOpenCert(r); var m = document.querySelector('.modal-bg'); if (m) translate(m); };
  var baseOpenCode = openProgressCode;
  openProgressCode = function (r) { baseOpenCode(r); var m = document.querySelector('.modal-bg'); if (m) translate(m); };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.langbtn');
    if (a && a.dataset.lang) store(a.dataset.lang);
  }, true);

  /* routing: /ar/... behaves like /... but reads the Arabic data file */
  var ARDATA = null;
  var baseRender = render;
  render = function () {
    /* the original boot fetch of the English file can land after the Arabic one;
       whenever that happens, put the Arabic data back before rendering */
    if (LANG === 'ar' && ARDATA) data = ARDATA;
    var p = location.pathname.replace(/^\/ar(?=\/|$)/, '').replace(/\/$/, '') || '/';
    if (p === '/profile') { profilePage(); return; }
    if (p.indexOf('/roadmap/') === 0) { detail(decodeURIComponent(p.split('/')[2])); return; }
    home();
  };

  if (LANG === 'ar') {
    fetch('/roadmaps.ar.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (rows) { ARDATA = normalize(rows); data = ARDATA; render(); translate(document.getElementById('app')); })
      .catch(function (e) {
        console.error('roadmaps.ar.json failed to load:', e);
        render(); translate(document.getElementById('app'));
      });
  }

  /* after every render, translate what is on screen */
  var obs = new MutationObserver(function () { });
  function pass() { translate(document.getElementById('app')); }
  var baseHome = home; home = function () { baseHome(); pass(); };
  var baseDetail = detail; detail = function (id) { baseDetail(id); pass(); };
  var baseProfile = renderProfile; renderProfile = function (p) { baseProfile(p); pass(); };
})();
