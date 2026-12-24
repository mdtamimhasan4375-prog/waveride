"use strict";
/* WaveRide Ferries — river & sea travel across Bangladesh */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem(k,JSON.stringify(v))}};
const taka=n=>"৳"+Number(n).toLocaleString("en-IN");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3400)}
function modal(html){let m=$(".modal-bg");if(!m){m=document.createElement("div");m.className="modal-bg";document.body.appendChild(m)}m.innerHTML=`<div class="modal">${html}</div>`;m.classList.add("open");m.onclick=e=>{if(e.target===m)m.classList.remove("open")};return m}
function closeModal(){const m=$(".modal-bg");if(m)m.classList.remove("open")}
const todayISO=(add=0)=>{const d=new Date();d.setDate(d.getDate()+add);return d.toISOString().slice(0,10)};
const fmtDate=iso=>new Date(iso+"T00:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"});

const PORTS=[
{id:"dhaka",name:"Dhaka Sadarghat",district:"Dhaka",terminal:"Sadarghat Launch Terminal, Gate 4",facilities:"Waiting lounge, luggage counter, prayer room, food court",img:"images/harbour.jpg",note:"The capital's great river gateway on the Buriganga, with evening departures down the Meghna."},
{id:"chandpur",name:"Chandpur",district:"Chandpur",terminal:"Chandpur Launch Ghat",facilities:"Ticket hall, tea stalls, rickshaw stand",img:"images/river-sunset.jpg",note:"Where the Padma and Meghna meet — famous for hilsa and wide river views."},
{id:"barishal",name:"Barishal",district:"Barishal",terminal:"Barishal River Port",facilities:"Air-conditioned lounge, porter service, parking",img:"images/pier.jpg",note:"Overnight launches glide in at dawn through a maze of green canals."},
{id:"bhola",name:"Bhola",district:"Bhola",terminal:"Bhola Launch Ghat",facilities:"Waiting shed, luggage room, tea stalls",img:"images/sail.jpg",note:"Bangladesh's largest island district, ringed by the Meghna and Tetulia rivers."},
{id:"hatiya",name:"Hatiya",district:"Noakhali",terminal:"Nalchira Ghat, Hatiya",facilities:"Ticket counter, waiting shed",img:"images/ocean.jpg",note:"A windswept island in the Bay of Bengal with buffalo herds and quiet beaches."},
{id:"khulna",name:"Khulna",district:"Khulna",terminal:"Khulna BIWTA Ghat",facilities:"Lounge, luggage counter, parking",img:"images/bay.jpg",note:"Gateway to the Sundarbans, the world's largest mangrove forest."},
{id:"mongla",name:"Mongla",district:"Bagerhat",terminal:"Mongla Port Jetty",facilities:"Port lounge, customs desk, parking",img:"images/harbour.jpg",note:"A working seaport on the Pashur river, minutes from Sundarbans tour boats."},
{id:"patuakhali",name:"Patuakhali",district:"Patuakhali",terminal:"Patuakhali Launch Ghat",facilities:"Waiting lounge, food stalls",img:"images/river-sunset.jpg",note:"River town on the way to Kuakata's sunrise-and-sunset beach."},
{id:"kuakata",name:"Kuakata",district:"Patuakhali",terminal:"Kuakata Sea Beach Jetty",facilities:"Beach lounge, luggage room",img:"images/beach.jpg",note:"The daughter of the sea — watch both sunrise and sunset over the Bay."},
{id:"coxsbazar",name:"Cox's Bazar",district:"Cox's Bazar",terminal:"Nuniachhara Jetty",facilities:"Air-conditioned lounge, cafe, parking",img:"images/lagoon.jpg",note:"Home to the world's longest natural sea beach and the Saint Martin ferries."},
{id:"teknaf",name:"Teknaf",district:"Cox's Bazar",terminal:"Teknaf Ferry Ghat",facilities:"Ticket hall, waiting lounge, parking",img:"images/bay.jpg",note:"The last town before the Naf river meets the sea, facing Myanmar's hills."},
{id:"saintmartin",name:"Saint Martin",district:"Cox's Bazar",terminal:"Saint Martin Jetty",facilities:"Jetty lounge, luggage help, cycle hire",img:"images/island.jpg",note:"Bangladesh's only coral island — clear water, coconut groves, slow days."}];
const port=id=>PORTS.find(p=>p.id===id)||PORTS[0];

const CLASSES={deck:"Deck",economy:"Economy AC",business:"Business",cabin:"Cabin",vip:"VIP Cabin"};
const SAILINGS=[
{id:"wr101",vessel:"MV Meghna Queen",type:"Launch",from:"dhaka",to:"barishal",dep:"20:30",arr:"05:45",dur:555,days:"Daily",rating:4.8,reviews:2314,img:"images/hero.jpg",amen:["AC","Restaurant","Prayer room","Charging","Family zone"],seats:42,prices:{deck:450,economy:750,business:1100,cabin:2600,vip:4200}},
{id:"wr102",vessel:"MV Buriganga Star",type:"Launch",from:"dhaka",to:"chandpur",dep:"08:00",arr:"11:30",dur:210,days:"Daily",rating:4.6,reviews:1187,img:"images/river-sunset.jpg",amen:["AC","Snacks","Charging"],seats:68,prices:{deck:280,economy:420,business:650,cabin:1500,vip:null}},
{id:"wr103",vessel:"MV Padma Wave",type:"Ferry",from:"dhaka",to:"bhola",dep:"18:45",arr:"06:15",dur:690,days:"Daily",rating:4.7,reviews:1640,img:"images/ocean.jpg",amen:["AC","Restaurant","Vehicle deck","Prayer room"],seats:35,prices:{deck:520,economy:850,business:1250,cabin:2900,vip:4600}},
{id:"wr104",vessel:"MV Coral Runner",type:"Catamaran",from:"coxsbazar",to:"saintmartin",dep:"09:00",arr:"12:15",dur:195,days:"Daily (Oct–Mar)",rating:4.9,reviews:3205,img:"images/island.jpg",amen:["AC","Snacks","Open deck","Charging"],seats:24,prices:{deck:null,economy:1450,business:2100,cabin:null,vip:3800}},
{id:"wr105",vessel:"MV Naf Explorer",type:"Catamaran",from:"teknaf",to:"saintmartin",dep:"09:30",arr:"12:00",dur:150,days:"Daily (Oct–Mar)",rating:4.8,reviews:2876,img:"images/lagoon.jpg",amen:["AC","Snacks","Open deck"],seats:31,prices:{deck:null,economy:1200,business:1800,cabin:null,vip:3200}},
{id:"wr106",vessel:"MV Sundarban Pearl",type:"Launch",from:"khulna",to:"mongla",dep:"07:15",arr:"10:45",dur:210,days:"Daily",rating:4.7,reviews:932,img:"images/bay.jpg",amen:["AC","Restaurant","Open deck","Guide desk"],seats:54,prices:{deck:350,economy:600,business:900,cabin:2100,vip:3400}},
{id:"wr107",vessel:"MV Kuakata Breeze",type:"Launch",from:"dhaka",to:"patuakhali",dep:"17:30",arr:"04:50",dur:680,days:"Daily",rating:4.5,reviews:1104,img:"images/beach.jpg",amen:["AC","Restaurant","Prayer room","Family zone"],seats:47,prices:{deck:480,economy:800,business:1150,cabin:2700,vip:4300}},
{id:"wr108",vessel:"MV Tetulia",type:"Ferry",from:"barishal",to:"bhola",dep:"07:00",arr:"10:20",dur:200,days:"Daily",rating:4.4,reviews:642,img:"images/sail.jpg",amen:["Vehicle deck","Snacks","Charging"],seats:80,prices:{deck:240,economy:400,business:600,cabin:1400,vip:null}},
{id:"wr109",vessel:"MV Hatiya Voyager",type:"Sea Truck",from:"dhaka",to:"hatiya",dep:"16:00",arr:"08:30",dur:990,days:"Mon, Wed, Fri, Sun",rating:4.3,reviews:518,img:"images/wave.jpg",amen:["Restaurant","Prayer room","Vehicle deck"],seats:29,prices:{deck:650,economy:1050,business:1500,cabin:3400,vip:5200}},
{id:"wr110",vessel:"MV Meghna Queen",type:"Launch",from:"barishal",to:"dhaka",dep:"20:45",arr:"06:00",dur:555,days:"Daily",rating:4.8,reviews:1980,img:"images/hero.jpg",amen:["AC","Restaurant","Prayer room","Charging","Family zone"],seats:39,prices:{deck:450,economy:750,business:1100,cabin:2600,vip:4200}},
{id:"wr111",vessel:"MV Coral Runner",type:"Catamaran",from:"saintmartin",to:"coxsbazar",dep:"15:00",arr:"18:15",dur:195,days:"Daily (Oct–Mar)",rating:4.9,reviews:2741,img:"images/island.jpg",amen:["AC","Snacks","Open deck","Charging"],seats:22,prices:{deck:null,economy:1450,business:2100,cabin:null,vip:3800}},
{id:"wr112",vessel:"MV Pashur Pride",type:"Ferry",from:"mongla",to:"khulna",dep:"16:30",arr:"20:00",dur:210,days:"Daily",rating:4.6,reviews:707,img:"images/harbour.jpg",amen:["AC","Vehicle deck","Snacks"],seats:61,prices:{deck:350,economy:600,business:900,cabin:2100,vip:3400}},
{id:"wr113",vessel:"MV Buriganga Star",type:"Launch",from:"chandpur",to:"dhaka",dep:"14:00",arr:"17:30",dur:210,days:"Daily",rating:4.6,reviews:995,img:"images/river-sunset.jpg",amen:["AC","Snacks","Charging"],seats:73,prices:{deck:280,economy:420,business:650,cabin:1500,vip:null}},
{id:"wr114",vessel:"MV Kuakata Breeze",type:"Launch",from:"patuakhali",to:"kuakata",dep:"06:30",arr:"09:10",dur:160,days:"Daily",rating:4.5,reviews:486,img:"images/pier.jpg",amen:["Open deck","Snacks","Charging"],seats:58,prices:{deck:220,economy:380,business:580,cabin:null,vip:null}}];
const sailing=id=>SAILINGS.find(s=>s.id===id);
const minPrice=s=>Math.min(...Object.values(s.prices).filter(v=>v));
const durTxt=m=>Math.floor(m/60)+"h "+(m%60?String(m%60).padStart(2,"0")+"m":"");

const TOURS=[
{id:"t1",name:"Sundarbans Mangrove Day Cruise",from:"Khulna",hours:10,price:3450,rating:4.9,reviews:1420,img:"images/bay.jpg",cat:"Nature",desc:"Glide through mangrove channels with a naturalist guide, watch for spotted deer and kingfishers, lunch on board."},
{id:"t2",name:"Saint Martin Coral Snorkel Trip",from:"Saint Martin",hours:5,price:1850,rating:4.8,reviews:987,img:"images/snorkel.jpg",cat:"Adventure",desc:"Boat out to Chera Dwip, snorkel over coral gardens with gear and instructor included, coconut on the beach."},
{id:"t3",name:"Buriganga Sunset River Cruise",from:"Dhaka Sadarghat",hours:2,price:950,rating:4.6,reviews:2130,img:"images/river-sunset.jpg",cat:"City",desc:"Golden-hour cruise past old Dhaka's ghats and bridges, with cha and pitha served on the open deck."},
{id:"t4",name:"Kuakata Sunrise & Sunset Sail",from:"Kuakata",hours:4,price:1350,rating:4.7,reviews:764,img:"images/beach.jpg",cat:"Nature",desc:"Sail the Bay shoreline at both ends of the day, visit the Rakhine village and the red crab beach."},
{id:"t5",name:"Meghna Hilsa & Char Island Tour",from:"Chandpur",hours:6,price:1650,rating:4.7,reviews:642,img:"images/sail.jpg",cat:"Food",desc:"Meet fishing boats at the confluence, picnic on a sand char, and eat fresh hilsa cooked on board."},
{id:"t6",name:"Hatiya Island Explorer",from:"Hatiya",hours:8,price:2250,rating:4.5,reviews:389,img:"images/ocean.jpg",cat:"Adventure",desc:"Cross to Nimtali beach, ride past buffalo herds and mangrove edges with a local guide."},
{id:"t7",name:"Cox's Bazar Bay & Himchari Cruise",from:"Cox's Bazar",hours:3,price:1150,rating:4.6,reviews:1108,img:"images/lagoon.jpg",cat:"City",desc:"Coast past Himchari hills where the forest meets the sea, swim stop in calm water."},
{id:"t8",name:"Barishal Floating Market Morning",from:"Barishal",hours:4,price:1250,rating:4.8,reviews:856,img:"images/pier.jpg",cat:"Food",desc:"Dawn at the floating guava and vegetable markets, breakfast of local pitha on the boat."},
{id:"t9",name:"Mongla Port & Pashur River Safari",from:"Mongla",hours:7,price:2950,rating:4.8,reviews:533,img:"images/harbour.jpg",cat:"Nature",desc:"Working port views, dolphin spotting on the Pashur, and a forest-edge walk with a guide."}];

const REVIEWS=[
{name:"Farhana Rahman",route:"Dhaka → Barishal, Cabin",stars:5,text:"Boarded at Sadarghat in ten minutes, cabin was spotless and the Meghna at sunrise was worth every taka. E-ticket on my phone, no queue at all."},
{name:"Tanvir Ahmed",route:"Cox's Bazar → Saint Martin, Business",stars:5,text:"The Coral Runner left on time, crew handed out life jackets and tea, and we were swimming by lunch. Booking took two minutes."},
{name:"Sharmin Akter",route:"Khulna → Mongla, Economy AC",stars:4,text:"Clean seats, working charging ports and a proper lunch. The departure board at the ghat matched the app exactly."},
{name:"Rashedul Islam",route:"Dhaka → Bhola with car",stars:5,text:"Took my car on the vehicle deck to Bhola. Length-based pricing was clear before paying and unloading was organised, not chaos."}];

const PROMOS={WAVE10:{type:"pct",val:10,label:"10% off"},WELCOME500:{type:"flat",val:500,label:"৳500 off"},STUDENT15:{type:"pct",val:15,label:"15% student off"}};
const EXTRAS=[{id:"meal",name:"Onboard meal (rice, hilsa/chicken, dal)",price:350,per:"passenger"},{id:"insurance",name:"Travel insurance",price:120,per:"passenger"},{id:"baggage",name:"Extra baggage 20 kg",price:250,per:"booking"},{id:"priority",name:"Priority boarding",price:200,per:"booking"}];
const VEHICLES={none:{name:"No vehicle",price:0},motorbike:{name:"Motorbike",price:600},car:{name:"Car / microbus",price:2500}};

/* ---------- auth ---------- */
async function hashPw(pw,salt){
  const data=new TextEncoder().encode(salt+"::"+pw);
  if(crypto&&crypto.subtle){const buf=await crypto.subtle.digest("SHA-256",data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
  let out="";for(let r=0;r<8;r++){let h=2166136261^r;const str=salt+"::"+pw+"::"+r;
    for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
    out+=(h>>>0).toString(16).padStart(8,"0")}return out;
}
const users=()=>store.get("wr_users",[]);
const saveUsers=u=>store.set("wr_users",u);
const session=()=>store.get("wr_session",null);
const currentUser=()=>users().find(u=>u.email===session())||null;
function requireLogin(next){if(currentUser())return true;location.href="login.html?next="+encodeURIComponent(next||location.pathname.split("/").pop());return false}

/* ---------- chrome ---------- */
function applyTheme(){document.documentElement.dataset.theme=store.get("wr_theme","light")}
function chrome(){
  applyTheme();
  const page=location.pathname.split("/").pop()||"index.html";
  const u=currentUser();
  const links=[["index.html","Home"],["sailings.html","Sailings"],["routes.html","Routes"],["tours.html","Boat Tours"],["pricing.html","WaveClub"],["manage.html","Manage Booking"],["about.html","About"],["faq.html","FAQ"],["contact.html","Contact"]];
  const head=document.createElement("div");
  head.innerHTML=`<div class="topbar"><div class="wrap"><span>⚓ Sadarghat · Cox's Bazar · Khulna — sailings every day</span><span>Helpline <a href="tel:+8801700000000"><b>+880 1700-000000</b></a> · 7am–11pm</span></div></div>
  <header class="site"><div class="wrap nav">
    <a class="logo" href="index.html"><span class="mark">🌊</span>Wave<em>Ride</em>&nbsp;Ferries</a>
    <button class="iconbtn burger" id="burger" aria-label="Menu">☰</button>
    <nav class="navlinks" id="navlinks">${links.map(([h,t])=>`<a href="${h}" class="${page===h?"active":""}">${t}</a>`).join("")}
    ${u?`<a href="dashboard.html" class="${page==="dashboard.html"?"active":""}">My Account</a><a href="#" id="logoutLink">Log out</a>`:`<a href="login.html">Log in</a><a class="btn sm" href="signup.html">Sign up</a>`}
    </nav>
    <button class="iconbtn" id="themeBtn" aria-label="Toggle dark mode">${store.get("wr_theme","light")==="dark"?"☀️":"🌙"}</button>
  </div></header>`;
  document.body.prepend(head);
  const foot=document.createElement("footer");foot.className="site";
  foot.innerHTML=`<div class="wrap footer-grid">
    <div><a class="logo" href="index.html" style="color:#fff"><span class="mark">🌊</span>Wave<em>Ride</em>&nbsp;Ferries</a>
    <p>River launches, sea ferries and island catamarans connecting 12 ports across Bangladesh — book in minutes, board with your phone.</p>
    <form id="newsForm"><label class="f" for="newsEmail" style="color:#fff">Fare alerts &amp; offers by email</label>
    <div style="display:flex;gap:8px"><input id="newsEmail" type="email" aria-label="Email address" style="flex:1"><button class="btn sand" type="submit">Join</button></div>
    <div class="err" id="newsErr"></div></form></div>
    <div><h4>Travel</h4><a href="sailings.html">All sailings</a><a href="routes.html">Routes &amp; ports</a><a href="tours.html">Boat tours</a><a href="pricing.html">WaveClub &amp; fares</a><a href="manage.html">Manage booking</a></div>
    <div><h4>Company</h4><a href="about.html">About WaveRide</a><a href="contact.html">Contact us</a><a href="faq.html">FAQ</a><a href="dashboard.html">My account</a></div>
    <div><h4>Head office</h4><p>Sadarghat Launch Terminal<br>Gate 4, Dhaka 1100<br><a href="tel:+8801700000000">+880 1700-000000</a><a href="mailto:hello@waverideferries.example">hello@waverideferries.example</a></p></div>
  </div><div class="wrap copy">© ${new Date().getFullYear()} WaveRide Ferries Ltd. · Sailings subject to weather and river conditions · Life jackets are provided on every vessel.</div>`;
  document.body.appendChild(foot);
  $("#burger").onclick=()=>$("#navlinks").classList.toggle("open");
  $("#themeBtn").onclick=()=>{const n=store.get("wr_theme","light")==="dark"?"light":"dark";store.set("wr_theme",n);applyTheme();$("#themeBtn").textContent=n==="dark"?"☀️":"🌙";toast(n==="dark"?"Dark mode on":"Light mode on")};
  const lo=$("#logoutLink");if(lo)lo.onclick=e=>{e.preventDefault();store.set("wr_session",null);toast("Logged out. See you on the water!");setTimeout(()=>location.href="index.html",600)};
  $("#newsForm").onsubmit=e=>{e.preventDefault();const v=$("#newsEmail").value.trim();const err=$("#newsErr");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){err.textContent="Please enter a valid email address.";err.classList.add("show");return}
    err.classList.remove("show");const list=store.get("wr_newsletter",[]);if(!list.includes(v))list.push(v);store.set("wr_newsletter",list);
    $("#newsEmail").value="";toast("You're on the list — fare alerts coming to "+v)};
}
function fieldErr(id,msg){const e=$("#"+id);if(e){e.textContent=msg;e.classList.toggle("show",!!msg)}return !msg}
const validMobile=v=>/^01[3-9]\d{8}$/.test(v.replace(/[\s-]/g,""));
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function favs(){return store.get("wr_favs",[])}
function toggleFav(id,btn){let f=favs();if(f.includes(id)){f=f.filter(x=>x!==id);toast("Removed from favourites")}else{f.push(id);toast("Saved to favourites ♥")}store.set("wr_favs",f);if(btn){btn.classList.toggle("on",f.includes(id));btn.textContent=f.includes(id)?"♥":"♡"}}
function sailingCard(s,date){
  const f=favs().includes(s.id);
  return `<article class="card sailing">
    <img src="${s.img}" alt="${esc(s.vessel)}">
    <div class="pad">
      <div style="display:flex;justify-content:space-between;gap:10px"><div><span class="tag aqua">${s.type}</span> <span class="tag">${esc(s.days)}</span></div>
      <button class="favbtn ${f?"on":""}" data-fav="${s.id}" aria-label="Save ${esc(s.vessel)} to favourites">${f?"♥":"♡"}</button></div>
      <h3>${esc(s.vessel)}</h3>
      <div class="route-line">${port(s.from).name} <span class="arrow">⟶</span> ${port(s.to).name}</div>
      <div class="times"><span>Departs<br><b>${s.dep}</b></span><span>Arrives<br><b>${s.arr}</b></span><span>Duration<br><b>${durTxt(s.dur)}</b></span><span>Rating<br><b>★ ${s.rating}</b> <span class="muted">(${s.reviews.toLocaleString()})</span></span></div>
      <div class="amen">${s.amen.map(a=>`<span>${a}</span>`).join("")}</div>
      <p class="small muted" style="margin:10px 0 0">${Object.entries(s.prices).filter(([,v])=>v).map(([k,v])=>CLASSES[k]+" "+taka(v)).join(" · ")}</p>
    </div>
    <div class="pad" style="text-align:right;align-self:center"><div class="muted small">from</div><div class="price">${taka(minPrice(s))}</div>
    <div class="small" style="color:${s.seats<30?"var(--bad)":"var(--good)"};font-weight:700">${s.seats} seats left</div>
    <a class="btn" style="margin-top:10px" href="booking.html?sailing=${s.id}&date=${date||todayISO(1)}">Book now</a></div>
  </article>`;
}
function bindFavs(root=document){$$("[data-fav]",root).forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav,b))}
function portOptions(sel){return PORTS.map(p=>`<option value="${p.id}" ${p.id===sel?"selected":""}>${p.name}</option>`).join("")}

/* ---------- home ---------- */
function initHome(){
  $("#fromPort").innerHTML=portOptions("dhaka");$("#toPort").innerHTML=portOptions("barishal");
  const dateEl=$("#travelDate");dateEl.min=todayISO();dateEl.value=todayISO(1);
  $("#swapBtn").onclick=()=>{const a=$("#fromPort").value;$("#fromPort").value=$("#toPort").value;$("#toPort").value=a;renderFareCal()};
  ["fromPort","toPort"].forEach(id=>$("#"+id).onchange=renderFareCal);
  $("#searchForm").onsubmit=e=>{e.preventDefault();
    const from=$("#fromPort").value,to=$("#toPort").value;
    if(from===to){fieldErr("searchErr","Departure and destination ports must be different.");return}
    fieldErr("searchErr","");
    const q=new URLSearchParams({from,to,date:dateEl.value,passengers:$("#passengers").value,vehicle:$("#withVehicle").checked?"1":""});
    location.href="sailings.html?"+q};
  function renderFareCal(){
    const from=$("#fromPort").value,to=$("#toPort").value;
    const match=SAILINGS.filter(s=>s.from===from&&s.to===to);
    const base=match.length?Math.min(...match.map(minPrice)):750;
    const factors=[1.12,1,0.92,0.88,0.95,1.18,1.08];
    const prices=factors.map(f=>Math.round(base*f/10)*10);
    const cheap=Math.min(...prices);
    $("#fareCal").innerHTML=prices.map((p,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);
      return `<button type="button" class="${p===cheap?"cheap":""}" data-date="${todayISO(i+1)}"><span class="small muted">${d.toLocaleDateString("en-GB",{weekday:"short"})}</span><b>${d.getDate()} ${d.toLocaleDateString("en-GB",{month:"short"})}</b>${taka(p)}${p===cheap?'<span class="low">Cheapest</span>':""}</button>`}).join("");
    $$("#fareCal button").forEach(b=>b.onclick=()=>{dateEl.value=b.dataset.date;toast("Travel date set to "+fmtDate(b.dataset.date));$("#searchForm").requestSubmit()});
    $("#fareRoute").textContent=port(from).name+" → "+port(to).name;
  }
  renderFareCal();
  const popular=[SAILINGS[0],SAILINGS[3],SAILINGS[5],SAILINGS[1],SAILINGS[6],SAILINGS[4]];
  $("#popularRoutes").innerHTML=popular.map(s=>`<article class="card"><img class="thumb" src="${s.img}" alt="${port(s.to).name}">
    <div class="pad"><div class="route-line" style="font-size:1rem">${port(s.from).name} <span class="arrow">⟶</span> ${port(s.to).name}</div>
    <p class="muted small">${esc(s.vessel)} · ${s.dep} daily · ${durTxt(s.dur)}</p>
    <div style="display:flex;justify-content:space-between;align-items:center"><span class="price">${taka(minPrice(s))}</span>
    <a class="btn sm" href="booking.html?sailing=${s.id}&date=${todayISO(1)}">Book</a></div></div></article>`).join("");
  const board=[...SAILINGS].sort((a,b)=>a.dep.localeCompare(b.dep)).slice(0,6);
  const statuses=["Boarding","On time","On time","Check-in open","On time","Boarding"];
  $("#departureBoard").innerHTML=board.map((s,i)=>`<tr><td>${s.dep}</td><td>${esc(s.vessel)}</td><td>${port(s.from).name} → ${port(s.to).name}</td><td class="st">${statuses[i]}</td></tr>`).join("");
  $("#tourTeaser").innerHTML=TOURS.slice(0,3).map(tourCard).join("");bindTourButtons();
  $("#reviews").innerHTML=REVIEWS.map(r=>`<article class="card pad review"><div class="stars">${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}</div>
    <p>“${r.text}”</p><div style="display:flex;gap:12px;align-items:center"><span class="avatar">${r.name[0]}</span><div><b>${r.name}</b><div class="muted small">${r.route}</div></div></div></article>`).join("");
  $("#alertForm").onsubmit=e=>{e.preventDefault();
    const from=$("#alertFrom").value,to=$("#alertTo").value,email=$("#alertEmail").value.trim(),max=+$("#alertPrice").value;
    if(!validEmail(email)){fieldErr("alertErr","Enter a valid email for price alerts.");return}
    if(!max||max<100){fieldErr("alertErr","Enter a target fare of at least ৳100.");return}
    fieldErr("alertErr","");
    const alerts=store.get("wr_alerts",[]);alerts.push({from,to,email,max,created:todayISO()});store.set("wr_alerts",alerts);
    toast(`Price alert set: ${port(from).name} → ${port(to).name} under ${taka(max)}`);e.target.reset()};
  $("#alertFrom").innerHTML=portOptions("dhaka");$("#alertTo").innerHTML=portOptions("saintmartin");
}

/* ---------- sailings ---------- */
function initSailings(){
  const q=new URLSearchParams(location.search);
  $("#fFrom").innerHTML=`<option value="">Any departure</option>`+portOptions(q.get("from")||"");
  $("#fTo").innerHTML=`<option value="">Any destination</option>`+portOptions(q.get("to")||"");
  const dateEl=$("#fDate");dateEl.min=todayISO();dateEl.value=q.get("date")||todayISO(1);
  if(q.get("passengers"))$("#fPass").value=q.get("passengers");
  function render(){
    let list=SAILINGS.filter(s=>{
      if($("#fFrom").value&&s.from!==$("#fFrom").value)return false;
      if($("#fTo").value&&s.to!==$("#fTo").value)return false;
      if($("#fType").value&&s.type!==$("#fType").value)return false;
      if($("#fClass").value&&!s.prices[$("#fClass").value])return false;
      if($("#fAmen").value&&!s.amen.includes($("#fAmen").value))return false;
      if(minPrice(s)>+$("#fMaxPrice").value)return false;
      const tod=$("#fTime").value,h=+s.dep.slice(0,2);
      if(tod==="morning"&&!(h>=5&&h<12))return false;
      if(tod==="afternoon"&&!(h>=12&&h<17))return false;
      if(tod==="evening"&&!(h>=17&&h<21))return false;
      if(tod==="night"&&!(h>=21||h<5))return false;
      return true});
    const sort=$("#fSort").value;
    list.sort((a,b)=>sort==="price"?minPrice(a)-minPrice(b):sort==="time"?a.dep.localeCompare(b.dep):sort==="duration"?a.dur-b.dur:b.rating-a.rating);
    $("#resultCount").textContent=list.length+" sailing"+(list.length===1?"":"s")+" · "+fmtDate(dateEl.value);
    $("#priceVal").textContent=taka($("#fMaxPrice").value);
    $("#sailingList").innerHTML=list.length?list.map(s=>sailingCard(s,dateEl.value)).join("")
      :`<div class="card pad"><h3>No sailings match those filters</h3><p class="muted">Try another date or port pair — popular options include Dhaka → Barishal and Cox's Bazar → Saint Martin.</p><button class="btn" id="clearFilters">Clear all filters</button></div>`;
    bindFavs();
    const cf=$("#clearFilters");if(cf)cf.onclick=()=>{["fFrom","fTo","fType","fClass","fAmen","fTime"].forEach(id=>$("#"+id).value="");$("#fMaxPrice").value=6000;render()};
  }
  ["fFrom","fTo","fType","fClass","fAmen","fTime","fSort","fMaxPrice","fDate"].forEach(id=>$("#"+id).addEventListener("input",render));
  render();
}

/* ---------- routes ---------- */
function initRoutes(){
  function render(){
    const term=$("#routeSearch").value.toLowerCase(),region=$("#routeRegion").value;
    const list=PORTS.filter(p=>{
      if(term&&!(p.name+" "+p.district+" "+p.note).toLowerCase().includes(term))return false;
      if(region==="river"&&["coxsbazar","teknaf","saintmartin","kuakata","hatiya"].includes(p.id))return false;
      if(region==="sea"&&!["coxsbazar","teknaf","saintmartin","kuakata","hatiya","mongla"].includes(p.id))return false;
      return true});
    $("#portGrid").innerHTML=list.length?list.map(p=>{
      const outs=SAILINGS.filter(s=>s.from===p.id);
      return `<article class="card"><img class="thumb" src="${p.img}" alt="${p.name}"><div class="pad">
      <span class="tag">${p.district}</span><h3>${p.name}</h3><p class="muted small">${p.note}</p>
      <p class="small"><b>Terminal:</b> ${p.terminal}<br><b>Facilities:</b> ${p.facilities}</p>
      ${outs.length?outs.map(s=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><span>→ ${port(s.to).name} · ${s.dep}</span><b>${taka(minPrice(s))}</b></div>`).join(""):'<p class="small muted">Arrivals from partner ports daily.</p>'}
      <a class="btn sm" style="margin-top:10px" href="sailings.html?from=${p.id}">See sailings from ${p.name.split(" ")[0]}</a></div></article>`}).join("")
      :`<div class="card pad"><h3>No ports match</h3><p class="muted">Try “Barishal”, “Saint Martin” or clear the search.</p></div>`;
  }
  $("#routeSearch").addEventListener("input",render);$("#routeRegion").addEventListener("change",render);render();
}

/* ---------- tours ---------- */
function tourCard(t){
  return `<article class="card"><img class="thumb" src="${t.img}" alt="${esc(t.name)}"><div class="pad">
  <span class="tag aqua">${t.cat}</span> <span class="tag">${t.hours} hours</span>
  <h3>${esc(t.name)}</h3><p class="muted small">Departs ${esc(t.from)} · ★ ${t.rating} (${t.reviews.toLocaleString()} reviews)</p>
  <p class="small">${t.desc}</p>
  <div style="display:flex;justify-content:space-between;align-items:center"><span class="price">${taka(t.price)}<span class="muted small"> /person</span></span>
  <button class="btn sm" data-tour="${t.id}">Book tour</button></div></div></article>`;
}
function bindTourButtons(root=document){$$("[data-tour]",root).forEach(b=>b.onclick=()=>bookTour(b.dataset.tour))}
function bookTour(id){
  const t=TOURS.find(x=>x.id===id);const u=currentUser();
  modal(`<h3>${esc(t.name)}</h3><p class="muted small">Departs ${esc(t.from)} · ${t.hours} hours · ${taka(t.price)} per person</p>
  <form id="tourForm">
    <div class="field"><label class="f" for="tourDate">Tour date</label><input id="tourDate" type="date" min="${todayISO()}" value="${todayISO(2)}" required></div>
    <div class="field"><label class="f" for="tourGuests">Guests</label><select id="tourGuests">${[1,2,3,4,5,6,8,10].map(n=>`<option ${n===2?"selected":""}>${n}</option>`).join("")}</select></div>
    <div class="field"><label class="f" for="tourName">Lead guest name</label><input id="tourName" value="${u?esc(u.name):""}" autocomplete="name"><div class="err" id="tourNameErr"></div></div>
    <div class="field"><label class="f" for="tourMobile">Mobile (01XXXXXXXXX)</label><input id="tourMobile" value="${u?esc(u.mobile):""}" inputmode="tel"><div class="err" id="tourMobileErr"></div></div>
    <p><b>Total: <span id="tourTotal">${taka(t.price*2)}</span></b> <span class="muted small">pay at the jetty or by bKash on arrival</span></p>
    <div style="display:flex;gap:10px"><button class="btn" type="submit">Confirm tour booking</button><button class="btn ghost" type="button" onclick="closeModal()">Cancel</button></div>
  </form>`);
  $("#tourGuests").onchange=e=>$("#tourTotal").textContent=taka(t.price*+e.target.value);
  $("#tourForm").onsubmit=e=>{e.preventDefault();
    const name=$("#tourName").value.trim(),mobile=$("#tourMobile").value.trim();
    let ok=fieldErr("tourNameErr",name.length>=3?"":"Please enter the lead guest's name.");
    ok=fieldErr("tourMobileErr",validMobile(mobile)?"":"Enter a valid 11-digit mobile starting 01.")&&ok;
    if(!ok)return;
    const ref="WR-"+Math.random().toString(36).slice(2,8).toUpperCase();
    const bookings=store.get("wr_bookings",[]);
    bookings.unshift({ref,type:"tour",tourId:t.id,title:t.name,from:t.from,date:$("#tourDate").value,passengers:+$("#tourGuests").value,leadName:name,mobile,total:t.price*+$("#tourGuests").value,status:"Confirmed",created:todayISO()});
    store.set("wr_bookings",bookings);closeModal();
    modal(`<h3>Tour booked 🎉</h3><div class="ticket"><div class="muted small">Booking reference</div><div class="ref">${ref}</div>
    <p><b>${esc(t.name)}</b><br>${fmtDate($("#tourDate")?bookings[0].date:todayISO())} · ${bookings[0].passengers} guest(s) · ${taka(bookings[0].total)}</p>
    <p class="small muted">Show this reference and your mobile number at the jetty. Manage it any time under Manage Booking.</p></div>
    <p style="margin-top:16px"><a class="btn" href="manage.html?ref=${ref}">Manage booking</a> <button class="btn ghost" onclick="closeModal()">Done</button></p>`)};
}
function initTours(){
  function render(){
    const term=$("#tourSearch").value.toLowerCase(),cat=$("#tourCat").value,sort=$("#tourSort").value;
    let list=TOURS.filter(t=>(!cat||t.cat===cat)&&(!term||(t.name+" "+t.from+" "+t.desc).toLowerCase().includes(term)));
    list.sort((a,b)=>sort==="price"?a.price-b.price:sort==="hours"?a.hours-b.hours:b.rating-a.rating);
    $("#tourCount").textContent=list.length+" boat tours";
    $("#tourGrid").innerHTML=list.length?list.map(tourCard).join(""):`<div class="card pad"><h3>No tours match</h3><p class="muted">Try “Sundarbans” or clear the category filter.</p></div>`;
    bindTourButtons();
  }
  ["tourSearch","tourCat","tourSort"].forEach(id=>$("#"+id).addEventListener("input",render));render();
}

/* ---------- pricing ---------- */
function initPricing(){
  $$("[data-plan]").forEach(b=>b.onclick=()=>{
    const plan=b.dataset.plan;
    if(!currentUser()){toast("Create a free account first, then choose "+plan);setTimeout(()=>location.href="signup.html?next=pricing.html",700);return}
    const all=users();const me=all.find(u=>u.email===session());me.plan=plan;saveUsers(all);
    toast("Welcome to WaveClub "+plan+" — benefits apply from your next booking 🎉");
    $("#currentPlan").textContent="Your current plan: WaveClub "+plan});
  const u=currentUser();
  if(u)$("#currentPlan").textContent="Your current plan: WaveClub "+(u.plan||"Free")+" · "+(u.points||0)+" WavePoints";
}

/* ---------- booking ---------- */
function initBooking(){
  const q=new URLSearchParams(location.search);
  let s=sailing(q.get("sailing"))||SAILINGS[0];
  let date=q.get("date")||todayISO(1); if(date<todayISO())date=todayISO(1);
  let passengers=Math.min(6,Math.max(1,+q.get("passengers")||2));
  let cls=Object.keys(CLASSES).find(k=>s.prices[k])||"economy";
  let seats=[],vehicle="none",vehicleLen=4.5,extras=new Set(),promo=null,step=1,payMethod="bkash";
  let savedNames=[],savedMobiles=[];
  function capturePassengers(){for(let i=0;i<passengers;i++){const n=$("#pname"+i),m=$("#pmobile"+i);
    if(n)savedNames[i]=n.value;if(m)savedMobiles[i]=m.value}}
  const occupied=new Set();{let seed=[...s.id].reduce((a,c)=>a+c.charCodeAt(0),0);
    for(let i=0;i<36;i++){seed=(seed*37+11)%997;if(seed%4===0)occupied.add(i)}}
  const seatLabel=i=>(cls==="cabin"||cls==="vip"?"C":"")+(Math.floor(i/6)+1)+String.fromCharCode(65+i%6);
  function totals(){
    const fare=s.prices[cls]*passengers;
    const veh=vehicle==="car"?Math.round(VEHICLES.car.price*(vehicleLen>5?1.3:1)):VEHICLES[vehicle].price;
    const ext=[...extras].reduce((sum,id)=>{const e=EXTRAS.find(x=>x.id===id);return sum+e.price*(e.per==="passenger"?passengers:1)},0);
    const sub=fare+veh+ext;
    const disc=promo?(promo.type==="pct"?Math.round(sub*promo.val/100):Math.min(promo.val,sub)):0;
    const fee=60;
    return {fare,veh,ext,sub,disc,fee,total:sub-disc+fee};
  }
  function summary(){
    const t=totals();
    $("#summary").innerHTML=`<h3 style="color:#fff;margin-top:0">Trip summary</h3>
    <p><b>${esc(s.vessel)}</b><br>${port(s.from).name} → ${port(s.to).name}<br>${fmtDate(date)} · ${s.dep} – ${s.arr}</p>
    <div class="row"><span>${CLASSES[cls]} × ${passengers}</span><span>${taka(t.fare)}</span></div>
    ${seats.length?`<div class="row"><span>${cls==="cabin"||cls==="vip"?"Cabins":"Seats"}</span><span>${seats.map(seatLabel).join(", ")}</span></div>`:""}
    ${t.veh?`<div class="row"><span>${VEHICLES[vehicle].name}${vehicle==="car"?" ("+vehicleLen+" m)":""}</span><span>${taka(t.veh)}</span></div>`:""}
    ${t.ext?`<div class="row"><span>Extras</span><span>${taka(t.ext)}</span></div>`:""}
    ${t.disc?`<div class="row"><span>Promo discount</span><span>−${taka(t.disc)}</span></div>`:""}
    <div class="row"><span>Port &amp; service fee</span><span>${taka(t.fee)}</span></div>
    <div class="row total"><span>Total</span><span>${taka(t.total)}</span></div>
    <p class="small">Earn ${Math.floor(t.total/100)} WavePoints on this trip. Free date change up to 24h before departure.</p>`;
  }
  function stepsBar(){
    const names=["Class & seats","Passengers & extras","Payment","E-ticket"];
    $("#stepsBar").innerHTML=names.map((n,i)=>`<span class="${step===i+1?"on":step>i+1?"done":""}">${i+1}. ${n}</span>`).join("");
  }
  function render(){
    stepsBar();summary();
    const box=$("#bookBox");
    if(step===1){
      box.innerHTML=`<h3>Choose your class</h3>
      <div class="field" style="max-width:220px"><label class="f" for="paxCount">Passengers</label>
      <select id="paxCount">${[1,2,3,4,5,6].map(n=>`<option ${n===passengers?"selected":""}>${n}</option>`).join("")}</select></div>
      <div class="classpick">${Object.entries(CLASSES).filter(([k])=>s.prices[k]).map(([k,name])=>
        `<button type="button" data-cls="${k}" class="${cls===k?"sel":""}"><b>${name}</b>${taka(s.prices[k])} /person<br><span class="small muted">${k==="deck"?"Open deck, bench seating":k==="economy"?"AC saloon, reclining seat":k==="business"?"Wide seat, lounge access":k==="cabin"?"Private cabin, 2 berths":"Suite cabin, river view, meals"}</span></button>`).join("")}</div>
      <h3 style="margin-top:26px">Pick ${cls==="cabin"||cls==="vip"?"your cabin":"your seats"} <span class="muted small">(${seats.length} of ${passengers} selected · bow ↑)</span></h3>
      <div class="seatmap">${Array.from({length:36},(_,i)=>`<button type="button" class="seat ${occupied.has(i)?"occ":seats.includes(i)?"sel":""}" data-seat="${i}" ${occupied.has(i)?"disabled":""}>${seatLabel(i)}</button>`).join("")}</div>
      <p class="small muted">Struck-through seats are already booked on this sailing.</p>
      <div class="err" id="stepErr"></div>
      <button class="btn" id="toStep2">Continue to passengers →</button>`;
      $("#paxCount").onchange=e=>{passengers=+e.target.value;seats=seats.slice(0,passengers);render()};
      $$("[data-cls]").forEach(b=>b.onclick=()=>{cls=b.dataset.cls;seats=[];render()});
      $$("[data-seat]").forEach(b=>b.onclick=()=>{const i=+b.dataset.seat;
        if(seats.includes(i))seats=seats.filter(x=>x!==i);
        else if(seats.length<passengers)seats.push(i);
        else{toast("You have picked "+passengers+" seat(s) — increase passengers to add more");return}
        render()});
      $("#toStep2").onclick=()=>{if(seats.length<passengers){fieldErr("stepErr","Please pick "+passengers+" seat(s) to continue.");return}step=2;render();scrollTo({top:0,behavior:"smooth"})};
    }
    if(step===2){
      const u=currentUser();const saved=store.get("wr_saved_passengers",[]);
      box.innerHTML=`<h3>Passenger details</h3>
      ${saved.length?`<div class="field"><label class="f" for="savedPick">Fill from saved passengers</label><select id="savedPick"><option value="">Choose…</option>${saved.map((p,i)=>`<option value="${i}">${esc(p.name)} · ${esc(p.mobile)}</option>`).join("")}</select></div>`:""}
      ${Array.from({length:passengers},(_,i)=>`<div class="grid g2">
        <div class="field"><label class="f" for="pname${i}">Passenger ${i+1} full name</label><input id="pname${i}" value="${esc(savedNames[i]||(i===0&&u?u.name:""))}" autocomplete="name"><div class="err" id="pnameErr${i}"></div></div>
        <div class="field"><label class="f" for="pmobile${i}">Mobile ${i===0?"(for e-ticket)":"(optional)"}</label><input id="pmobile${i}" value="${esc(savedMobiles[i]||(i===0&&u?u.mobile:""))}" inputmode="tel"><div class="err" id="pmobileErr${i}"></div></div></div>`).join("")}
      <label class="checkrow" style="margin:0 0 18px"><label><input type="checkbox" id="savePass" checked> Save lead passenger for next time</label></label>
      <h3>Vehicle on board</h3>
      <div class="classpick">${Object.entries(VEHICLES).map(([k,v])=>`<button type="button" data-veh="${k}" class="${vehicle===k?"sel":""}"><b>${v.name}</b>${v.price?taka(v.price)+(k==="car"?" (up to 5 m)":""):"Free"}</button>`).join("")}</div>
      ${vehicle==="car"?`<div class="field" style="margin-top:14px;max-width:320px"><label class="f" for="vehLen">Vehicle length (metres)</label><input id="vehLen" type="number" step="0.1" min="2.5" max="7" value="${vehicleLen}"><div class="small muted">Over 5 m adds 30% for deck space.</div></div>`:""}
      <h3 style="margin-top:24px">Extras</h3>
      ${EXTRAS.map(e=>`<label style="display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);cursor:pointer">
        <span><input type="checkbox" data-extra="${e.id}" ${extras.has(e.id)?"checked":""} style="width:20px;height:20px;min-height:0;accent-color:var(--aqua2);vertical-align:-4px"> ${e.name} <span class="muted small">per ${e.per}</span></span><b>${taka(e.price)}</b></label>`).join("")}
      <h3 style="margin-top:24px">Promo code</h3>
      <div style="display:flex;gap:10px;max-width:440px"><input id="promoInput" aria-label="Promo code" value="${promo?promo.code:""}"><button class="btn ghost" id="applyPromo" type="button">Apply</button></div>
      <div class="err" id="promoErr"></div><p class="small muted">Try WAVE10, WELCOME500 or STUDENT15.</p>
      <div style="display:flex;gap:10px;margin-top:18px"><button class="btn ghost" id="back1">← Back</button><button class="btn" id="toStep3">Continue to payment →</button></div>`;
      const sp=$("#savedPick");if(sp)sp.onchange=e=>{const p=saved[+e.target.value];if(p){$("#pname0").value=p.name;$("#pmobile0").value=p.mobile}};
      $$("[data-veh]").forEach(b=>b.onclick=()=>{capturePassengers();vehicle=b.dataset.veh;render()});
      const vl=$("#vehLen");if(vl)vl.onchange=e=>{vehicleLen=Math.min(7,Math.max(2.5,+e.target.value||4.5));summary()};
      $$("[data-extra]").forEach(c=>c.onchange=()=>{c.checked?extras.add(c.dataset.extra):extras.delete(c.dataset.extra);summary()});
      $("#applyPromo").onclick=()=>{const code=$("#promoInput").value.trim().toUpperCase();
        if(PROMOS[code]){promo={code,...PROMOS[code]};fieldErr("promoErr","");toast("Promo applied: "+PROMOS[code].label)} 
        else{promo=null;fieldErr("promoErr","That code is not valid. Check the spelling and try again.")}
        summary()};
      $("#back1").onclick=()=>{step=1;render()};
      $("#toStep3").onclick=()=>{
        let ok=true;const names=[];
        for(let i=0;i<passengers;i++){const n=$("#pname"+i).value.trim();names.push(n);
          ok=fieldErr("pnameErr"+i,n.length>=3?"":"Enter passenger "+(i+1)+"'s full name.")&&ok;
          const m=$("#pmobile"+i).value.trim();
          ok=fieldErr("pmobileErr"+i,(i===0?validMobile(m):(!m||validMobile(m)))?"":"Enter a valid 11-digit mobile starting 01.")&&ok}
        if(!ok)return;
        window._wrNames=names;window._wrMobile=$("#pmobile0").value.trim();
        if($("#savePass").checked){const list=store.get("wr_saved_passengers",[]);
          if(!list.some(p=>p.mobile===window._wrMobile))list.push({name:names[0],mobile:window._wrMobile});
          store.set("wr_saved_passengers",list)}
        step=3;render();scrollTo({top:0,behavior:"smooth"})};
    }
    if(step===3){
      const t=totals();
      box.innerHTML=`<h3>Payment</h3><p class="muted">Total due <b>${taka(t.total)}</b> for ${esc(s.vessel)}, ${fmtDate(date)}.</p>
      <div class="classpick">
        <button type="button" data-pay="bkash" class="${payMethod==="bkash"?"sel":""}"><b>bKash</b><span class="small muted">Pay from your bKash wallet</span></button>
        <button type="button" data-pay="nagad" class="${payMethod==="nagad"?"sel":""}"><b>Nagad</b><span class="small muted">Pay from your Nagad wallet</span></button>
        <button type="button" data-pay="card" class="${payMethod==="card"?"sel":""}"><b>Card</b><span class="small muted">Visa / Mastercard / Amex</span></button>
      </div>
      <div id="payFields" style="margin-top:18px"></div>
      <div style="display:flex;gap:10px;margin-top:18px"><button class="btn ghost" id="back2">← Back</button>
      <button class="btn" id="payNow">Pay ${taka(t.total)} &amp; get e-ticket</button></div>
      <p class="small muted">🔒 Payment details are checked in your browser only and are never stored by WaveRide.</p>`;
      function payFields(){
        $("#payFields").innerHTML=payMethod==="card"
        ?`<div class="field"><label class="f" for="cardNum">Card number</label><input id="cardNum" inputmode="numeric" autocomplete="cc-number"><div class="err" id="cardNumErr"></div></div>
          <div class="grid g2"><div class="field"><label class="f" for="cardExp">Expiry (MM/YY)</label><input id="cardExp" autocomplete="cc-exp"><div class="err" id="cardExpErr"></div></div>
          <div class="field"><label class="f" for="cardCvc">CVC</label><input id="cardCvc" inputmode="numeric" maxlength="4"><div class="err" id="cardCvcErr"></div></div></div>`
        :`<div class="field" style="max-width:360px"><label class="f" for="walletNum">${payMethod==="bkash"?"bKash":"Nagad"} account number</label><input id="walletNum" inputmode="tel" value="${esc(window._wrMobile||"")}"><div class="err" id="walletErr"></div></div>
          <div class="field" style="max-width:360px"><label class="f" for="walletPin">Wallet PIN</label><input id="walletPin" type="password" inputmode="numeric" maxlength="6"><div class="err" id="walletPinErr"></div></div>`;
      }
      payFields();
      $$("[data-pay]").forEach(b=>b.onclick=()=>{payMethod=b.dataset.pay;render()});
      $("#back2").onclick=()=>{step=2;render()};
      $("#payNow").onclick=()=>{
        let ok=true;
        if(payMethod==="card"){
          const num=$("#cardNum").value.replace(/[\s-]/g,"");
          ok=fieldErr("cardNumErr",/^\d{15,16}$/.test(num)?"":"Enter the 15–16 digit card number.")&&ok;
          ok=fieldErr("cardExpErr",/^(0[1-9]|1[0-2])\/\d{2}$/.test($("#cardExp").value.trim())?"":"Use MM/YY format.")&&ok;
          ok=fieldErr("cardCvcErr",/^\d{3,4}$/.test($("#cardCvc").value.trim())?"":"Enter the 3–4 digit CVC.")&&ok;
        }else{
          ok=fieldErr("walletErr",validMobile($("#walletNum").value.trim())?"":"Enter a valid 11-digit wallet number.")&&ok;
          ok=fieldErr("walletPinErr",/^\d{4,6}$/.test($("#walletPin").value.trim())?"":"Enter your 4–6 digit wallet PIN.")&&ok;
        }
        if(!ok)return;
        const btn=$("#payNow");btn.disabled=true;btn.textContent="Processing payment…";
        setTimeout(()=>{
          const ref="WR-"+Math.random().toString(36).slice(2,8).toUpperCase();
          const tt=totals();
          const booking={ref,type:"sailing",sailingId:s.id,vessel:s.vessel,from:s.from,to:s.to,date,dep:s.dep,arr:s.arr,cls,className:CLASSES[cls],
            seats:seats.map(seatLabel),passengers,passengerNames:window._wrNames||[],leadName:(window._wrNames||[])[0]||"",mobile:window._wrMobile||"",
            vehicle,vehicleLen:vehicle==="car"?vehicleLen:null,extras:[...extras],promo:promo?promo.code:null,total:tt.total,payMethod,status:"Confirmed",created:todayISO()};
          const bookings=store.get("wr_bookings",[]);bookings.unshift(booking);store.set("wr_bookings",bookings);
          const u=currentUser();
          if(u){const all=users();const me=all.find(x=>x.email===u.email);me.points=(me.points||0)+Math.floor(tt.total/100);saveUsers(all)}
          window._wrBooking=booking;step=4;render();scrollTo({top:0,behavior:"smooth"});
          toast("Payment successful — e-ticket "+ref+" issued 🎉");
        },900)};
    }
    if(step===4){
      const b=window._wrBooking;
      box.innerHTML=`<h3>You're booked — see you at the ghat! ⚓</h3>
      <div class="ticket" id="ticketCard">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><div><div class="muted small">Booking reference</div><div class="ref">${b.ref}</div></div>
        <span class="tag aqua">${b.status}</span></div>
        <div class="route-line" style="margin:14px 0">${port(b.from).name} <span class="arrow">⟶</span> ${port(b.to).name}</div>
        <table class="plain">
          <tr><td>Vessel</td><td><b>${esc(b.vessel)}</b></td><td>Date</td><td><b>${fmtDate(b.date)}</b></td></tr>
          <tr><td>Departs / arrives</td><td><b>${b.dep} – ${b.arr}</b></td><td>Class</td><td><b>${b.className}</b></td></tr>
          <tr><td>Seats</td><td><b>${b.seats.join(", ")}</b></td><td>Passengers</td><td><b>${b.passengerNames.map(esc).join(", ")}</b></td></tr>
          <tr><td>Vehicle</td><td><b>${VEHICLES[b.vehicle].name}</b></td><td>Paid</td><td><b>${taka(b.total)}</b> via ${b.payMethod}</td></tr>
        </table>
        <p class="small muted">Arrive 45 minutes before departure with this reference and the mobile number ${esc(b.mobile)}. Boarding closes 15 minutes before sailing.</p>
      </div>
      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
        <button class="btn" onclick="window.print()">🖨 Print e-ticket</button>
        <a class="btn ghost" href="manage.html?ref=${b.ref}">Manage booking</a>
        <a class="btn ghost" href="sailings.html">Book another trip</a>
        <a class="btn ghost" href="dashboard.html">My account</a></div>`;
    }
  }
  $("#bookTitle").textContent=s.vessel+" · "+port(s.from).name+" → "+port(s.to).name;
  render();
}

/* ---------- manage ---------- */
function refundPct(dateISO){
  const days=(new Date(dateISO)-new Date(todayISO()))/86400000;
  return days>=7?90:days>=3?75:days>=1?50:days>=0?25:0;
}
function bookingCard(b,showActions){
  const title=b.type==="tour"?b.title:`${b.vessel} · ${port(b.from).name} → ${port(b.to).name}`;
  return `<div class="ticket" style="margin-bottom:18px">
    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">
      <div><div class="muted small">Booking reference</div><div class="ref">${b.ref}</div></div>
      <span class="tag ${b.status==="Confirmed"?"aqua":""}">${b.status}</span></div>
    <h3>${esc(title)}</h3>
    <table class="plain">
      <tr><td>Date</td><td><b>${fmtDate(b.date)}</b>${b.dep?" · "+b.dep+" – "+b.arr:""}</td><td>Lead passenger</td><td><b>${esc(b.leadName)}</b> · ${esc(b.mobile)}</td></tr>
      ${b.type!=="tour"?`<tr><td>Class &amp; seats</td><td><b>${b.className}</b> · ${(b.seats||[]).join(", ")}</td><td>Vehicle</td><td><b>${VEHICLES[b.vehicle||"none"].name}</b></td></tr>`:`<tr><td>Guests</td><td><b>${b.passengers}</b></td><td>Departs</td><td><b>${esc(b.from)}</b></td></tr>`}
      <tr><td>Total paid</td><td><b>${taka(b.total)}</b></td><td>Booked on</td><td>${fmtDate(b.created)}</td></tr>
    </table>
    ${showActions&&b.status==="Confirmed"?`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">
      <button class="btn ghost sm" data-change="${b.ref}">Change date</button>
      <button class="btn danger sm" data-cancel="${b.ref}">Cancel &amp; refund</button>
      <button class="btn ghost sm" onclick="window.print()">🖨 Print</button></div>`:""}
  </div>`;
}
function bindBookingActions(root=document){
  $$("[data-cancel]",root).forEach(btn=>btn.onclick=()=>{
    const bookings=store.get("wr_bookings",[]);const b=bookings.find(x=>x.ref===btn.dataset.cancel);if(!b)return;
    const pct=refundPct(b.date),amount=Math.round(b.total*pct/100);
    modal(`<h3>Cancel booking ${b.ref}?</h3>
      <p>Departure is ${fmtDate(b.date)}. Cancelling now refunds <b>${pct}%</b> of ${taka(b.total)} = <b>${taka(amount)}</b> to your original payment method within 3–5 working days.</p>
      <p class="small muted">Refund scale: 7+ days before 90% · 3–6 days 75% · 1–2 days 50% · same day 25%.</p>
      <div style="display:flex;gap:10px"><button class="btn danger" id="confirmCancel">Yes, cancel &amp; refund ${taka(amount)}</button>
      <button class="btn ghost" onclick="closeModal()">Keep booking</button></div>`);
    $("#confirmCancel").onclick=()=>{b.status="Cancelled";b.refund=amount;store.set("wr_bookings",bookings);closeModal();
      toast("Booking "+b.ref+" cancelled — "+taka(amount)+" refund on its way");setTimeout(()=>location.reload(),900)};
  });
  $$("[data-change]",root).forEach(btn=>btn.onclick=()=>{
    const bookings=store.get("wr_bookings",[]);const b=bookings.find(x=>x.ref===btn.dataset.change);if(!b)return;
    const free=(new Date(b.date)-new Date(todayISO()))/86400000>=1;
    modal(`<h3>Change travel date</h3><p class="muted small">Current date ${fmtDate(b.date)} · ${free?"free change (24h+ before departure)":"change fee ৳200 (within 24h of departure)"}</p>
      <form id="changeForm"><div class="field"><label class="f" for="newDate">New date</label>
      <input id="newDate" type="date" min="${todayISO()}" value="${b.date}"><div class="err" id="newDateErr"></div></div>
      <div style="display:flex;gap:10px"><button class="btn" type="submit">Confirm new date</button>
      <button class="btn ghost" type="button" onclick="closeModal()">Back</button></div></form>`);
    $("#changeForm").onsubmit=e=>{e.preventDefault();const nd=$("#newDate").value;
      if(!nd||nd<todayISO()){fieldErr("newDateErr","Choose a date from today onwards.");return}
      if(nd===b.date){fieldErr("newDateErr","That is already your travel date.");return}
      b.date=nd;if(!free)b.total+=200;store.set("wr_bookings",bookings);closeModal();
      toast("Booking "+b.ref+" moved to "+fmtDate(nd));setTimeout(()=>location.reload(),900)};
  });
}
function initManage(){
  const q=new URLSearchParams(location.search);
  if(q.get("ref"))$("#mRef").value=q.get("ref");
  $("#manageForm").onsubmit=e=>{e.preventDefault();
    const ref=$("#mRef").value.trim().toUpperCase(),mobile=$("#mMobile").value.trim();
    let ok=fieldErr("mRefErr",/^WR-[A-Z0-9]{6}$/.test(ref)?"":"References look like WR-AB12CD.");
    ok=fieldErr("mMobileErr",validMobile(mobile)?"":"Enter the 11-digit mobile used for booking.")&&ok;
    if(!ok)return;
    const b=store.get("wr_bookings",[]).find(x=>x.ref===ref&&x.mobile.replace(/[\s-]/g,"")===mobile.replace(/[\s-]/g,""));
    $("#manageResult").innerHTML=b?bookingCard(b,true)
      :`<div class="card pad"><h3>We could not find that booking</h3><p class="muted">Check the reference (WR-XXXXXX) and the mobile number used when booking, then try again. Still stuck? Call <a href="tel:+8801700000000"><b>+880 1700-000000</b></a>.</p></div>`;
    bindBookingActions($("#manageResult"))};
}

/* ---------- auth pages ---------- */
function initSignup(){
  $("#signupForm").onsubmit=async e=>{e.preventDefault();
    const name=$("#sName").value.trim(),email=$("#sEmail").value.trim().toLowerCase(),mobile=$("#sMobile").value.trim(),pw=$("#sPw").value,pw2=$("#sPw2").value;
    let ok=fieldErr("sNameErr",name.length>=3?"":"Enter your full name.");
    ok=fieldErr("sEmailErr",validEmail(email)?"":"Enter a valid email address.")&&ok;
    ok=fieldErr("sMobileErr",validMobile(mobile)?"":"Enter a valid 11-digit mobile starting 01.")&&ok;
    ok=fieldErr("sPwErr",pw.length>=8?"":"Password must be at least 8 characters.")&&ok;
    ok=fieldErr("sPw2Err",pw===pw2?"":"Passwords do not match.")&&ok;
    ok=fieldErr("sTermsErr",$("#sTerms").checked?"":"Please accept the terms to continue.")&&ok;
    if(!ok)return;
    const all=users();
    if(all.some(u=>u.email===email)){fieldErr("sEmailErr","An account with this email already exists — log in instead.");return}
    const salt=Math.random().toString(36).slice(2,12);
    all.push({name,email,mobile,salt,hash:await hashPw(pw,salt),plan:"Free",points:200,joined:todayISO()});
    saveUsers(all);store.set("wr_session",email);
    toast("Welcome aboard, "+name.split(" ")[0]+"! 200 WavePoints added 🎉");
    const next=new URLSearchParams(location.search).get("next");
    setTimeout(()=>location.href=next||"dashboard.html",800)};
}
function initLogin(){
  $("#loginForm").onsubmit=async e=>{e.preventDefault();
    const email=$("#lEmail").value.trim().toLowerCase(),pw=$("#lPw").value;
    let ok=fieldErr("lEmailErr",validEmail(email)?"":"Enter a valid email address.");
    ok=fieldErr("lPwErr",pw?"":"Enter your password.")&&ok;
    if(!ok)return;
    const u=users().find(x=>x.email===email);
    if(!u||u.hash!==await hashPw(pw,u.salt)){fieldErr("lPwErr","Email or password is incorrect. Try again or reset your password.");return}
    store.set("wr_session",email);
    toast("Welcome back, "+u.name.split(" ")[0]+"! ⚓");
    const next=new URLSearchParams(location.search).get("next");
    setTimeout(()=>location.href=next||"dashboard.html",700)};
}
function initForgot(){
  $("#forgotForm").onsubmit=async e=>{e.preventDefault();
    const email=$("#fEmail").value.trim().toLowerCase(),mobile=$("#fMobile").value.trim(),pw=$("#fPw").value,pw2=$("#fPw2").value;
    let ok=fieldErr("fEmailErr",validEmail(email)?"":"Enter a valid email address.");
    ok=fieldErr("fMobileErr",validMobile(mobile)?"":"Enter a valid 11-digit mobile starting 01.")&&ok;
    ok=fieldErr("fPwErr",pw.length>=8?"":"New password must be at least 8 characters.")&&ok;
    ok=fieldErr("fPw2Err",pw===pw2?"":"Passwords do not match.")&&ok;
    if(!ok)return;
    const all=users();const u=all.find(x=>x.email===email&&x.mobile===mobile);
    if(!u){fieldErr("fEmailErr","No account matches that email and mobile combination.");return}
    u.salt=Math.random().toString(36).slice(2,12);u.hash=await hashPw(pw,u.salt);saveUsers(all);
    toast("Password updated — log in with your new password");
    setTimeout(()=>location.href="login.html",900)};
}

/* ---------- dashboard ---------- */
function initDashboard(){
  if(!requireLogin("dashboard.html"))return;
  const u=currentUser();
  $("#dashHello").textContent="Assalamu alaikum, "+u.name.split(" ")[0]+" ⚓";
  $("#dashMeta").textContent="WaveClub "+(u.plan||"Free")+" · "+(u.points||0)+" WavePoints · member since "+fmtDate(u.joined||todayISO());
  const bookings=store.get("wr_bookings",[]);
  const myBookings=bookings.filter(b=>b.mobile===u.mobile);
  const tabs={bookings:"My bookings",favourites:"Favourites",saved:"Saved passengers & routes",alerts:"Price alerts",points:"WavePoints",profile:"Profile"};
  let tab="bookings";
  function render(){
    $("#dashTabs").innerHTML=Object.entries(tabs).map(([k,t])=>`<button class="${tab===k?"on":""}" data-tab="${k}">${t}</button>`).join("");
    $$("#dashTabs [data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
    const box=$("#dashBox");
    if(tab==="bookings"){
      box.innerHTML=myBookings.length?myBookings.map(b=>bookingCard(b,true)).join("")
        :`<div class="card pad"><h3>No bookings yet</h3><p class="muted">Your e-tickets will appear here. Where to first — Barishal at dawn or Saint Martin's coral?</p>
          <a class="btn" href="sailings.html">Find a sailing</a> <a class="btn ghost" href="tours.html">Browse boat tours</a></div>`;
      bindBookingActions(box);
    }
    if(tab==="favourites"){
      const list=SAILINGS.filter(s=>favs().includes(s.id));
      box.innerHTML=list.length?`<div class="grid" style="gap:16px">${list.map(s=>sailingCard(s)).join("")}</div>`
        :`<div class="card pad"><h3>No favourites yet</h3><p class="muted">Tap the heart on any sailing to keep it here for quick booking.</p><a class="btn" href="sailings.html">Browse sailings</a></div>`;
      bindFavs(box);
    }
    if(tab==="saved"){
      const saved=store.get("wr_saved_passengers",[]);
      const routes=store.get("wr_saved_routes",[]);
      box.innerHTML=`<div class="grid g2">
        <div class="card pad"><h3>Saved passengers</h3>
        ${saved.length?saved.map((p,i)=>`<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line)"><span><b>${esc(p.name)}</b><br><span class="muted small">${esc(p.mobile)}</span></span><button class="btn ghost sm" data-delpass="${i}">Remove</button></div>`).join(""):'<p class="muted">Passengers you save during booking appear here.</p>'}
        <form id="addPass" style="margin-top:14px"><div class="field"><label class="f" for="apName">Name</label><input id="apName"><div class="err" id="apNameErr"></div></div>
        <div class="field"><label class="f" for="apMobile">Mobile</label><input id="apMobile" inputmode="tel"><div class="err" id="apMobileErr"></div></div>
        <button class="btn sm" type="submit">Add passenger</button></form></div>
        <div class="card pad"><h3>Saved routes</h3>
        ${routes.length?routes.map((r,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid var(--line)"><a href="sailings.html?from=${r.from}&to=${r.to}"><b>${port(r.from).name} → ${port(r.to).name}</b></a><button class="btn ghost sm" data-delroute="${i}">Remove</button></div>`).join(""):'<p class="muted">Save a route you travel often.</p>'}
        <form id="addRoute" style="margin-top:14px"><div class="field"><label class="f" for="arFrom">From</label><select id="arFrom">${portOptions("dhaka")}</select></div>
        <div class="field"><label class="f" for="arTo">To</label><select id="arTo">${portOptions("barishal")}</select><div class="err" id="arErr"></div></div>
        <button class="btn sm" type="submit">Save route</button></form></div></div>`;
      $$("[data-delpass]").forEach(b=>b.onclick=()=>{const l=store.get("wr_saved_passengers",[]);l.splice(+b.dataset.delpass,1);store.set("wr_saved_passengers",l);render();toast("Passenger removed")});
      $$("[data-delroute]").forEach(b=>b.onclick=()=>{const l=store.get("wr_saved_routes",[]);l.splice(+b.dataset.delroute,1);store.set("wr_saved_routes",l);render();toast("Route removed")});
      $("#addPass").onsubmit=e=>{e.preventDefault();const n=$("#apName").value.trim(),m=$("#apMobile").value.trim();
        let ok=fieldErr("apNameErr",n.length>=3?"":"Enter the passenger's name.");
        ok=fieldErr("apMobileErr",validMobile(m)?"":"Enter a valid 11-digit mobile.")&&ok;if(!ok)return;
        const l=store.get("wr_saved_passengers",[]);l.push({name:n,mobile:m});store.set("wr_saved_passengers",l);render();toast("Passenger saved")};
      $("#addRoute").onsubmit=e=>{e.preventDefault();const f=$("#arFrom").value,t=$("#arTo").value;
        if(f===t){fieldErr("arErr","From and to ports must differ.");return}
        const l=store.get("wr_saved_routes",[]);l.push({from:f,to:t});store.set("wr_saved_routes",l);render();toast("Route saved")};
    }
    if(tab==="alerts"){
      const alerts=store.get("wr_alerts",[]);
      box.innerHTML=`<div class="card pad"><h3>Price alerts</h3>
      ${alerts.length?alerts.map((a,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)"><span><b>${port(a.from).name} → ${port(a.to).name}</b> under ${taka(a.max)}<br><span class="muted small">Alerts to ${esc(a.email)} · set ${fmtDate(a.created)}</span></span><button class="btn ghost sm" data-delalert="${i}">Delete</button></div>`).join(""):'<p class="muted">No alerts yet — set one on the home page and we will email you when fares drop.</p>'}
      <p style="margin-top:14px"><a class="btn sm" href="index.html#price-alert">Create a price alert</a></p></div>`;
      $$("[data-delalert]").forEach(b=>b.onclick=()=>{const l=store.get("wr_alerts",[]);l.splice(+b.dataset.delalert,1);store.set("wr_alerts",l);render();toast("Alert deleted")});
    }
    if(tab==="points"){
      const pts=u.points||0;
      box.innerHTML=`<div class="card pad"><h3>WavePoints balance</h3><div class="price" style="font-size:2.4rem">${pts.toLocaleString()} points</div>
      <p class="muted">Worth ${taka(pts)} off a future booking (1 point = ৳1, minimum 500 points to redeem). You earn 1 point per ৳100 spent, double on WaveClub Gold.</p>
      <div style="background:var(--bg);border-radius:999px;height:16px;overflow:hidden"><div style="height:100%;width:${Math.min(100,pts/10)}%;background:linear-gradient(90deg,var(--aqua),var(--teal))"></div></div>
      <p class="small muted">${pts>=500?"You can redeem points at checkout on your next booking.":(500-pts)+" more points until your first redemption."}</p>
      <a class="btn" href="pricing.html">See WaveClub plans</a></div>`;
    }
    if(tab==="profile"){
      box.innerHTML=`<div class="card pad" style="max-width:560px"><h3>Profile</h3>
      <form id="profileForm">
        <div class="field"><label class="f" for="pfName">Full name</label><input id="pfName" value="${esc(u.name)}"><div class="err" id="pfNameErr"></div></div>
        <div class="field"><label class="f" for="pfEmail">Email</label><input id="pfEmail" value="${esc(u.email)}" disabled><div class="small muted">Email is your login ID and cannot be changed here.</div></div>
        <div class="field"><label class="f" for="pfMobile">Mobile</label><input id="pfMobile" value="${esc(u.mobile)}" inputmode="tel"><div class="err" id="pfMobileErr"></div></div>
        <div class="field"><label class="f" for="pfHome">Home port</label><select id="pfHome">${portOptions(u.homePort||"dhaka")}</select></div>
        <button class="btn" type="submit">Save profile</button>
      </form>
      <hr style="border:0;border-top:1px solid var(--line);margin:22px 0">
      <button class="btn ghost" id="dashLogout">Log out</button></div>`;
      $("#profileForm").onsubmit=e=>{e.preventDefault();
        const n=$("#pfName").value.trim(),m=$("#pfMobile").value.trim();
        let ok=fieldErr("pfNameErr",n.length>=3?"":"Enter your full name.");
        ok=fieldErr("pfMobileErr",validMobile(m)?"":"Enter a valid 11-digit mobile.")&&ok;if(!ok)return;
        const all=users();const me=all.find(x=>x.email===u.email);me.name=n;me.mobile=m;me.homePort=$("#pfHome").value;saveUsers(all);
        toast("Profile saved");setTimeout(()=>location.reload(),700)};
      $("#dashLogout").onclick=()=>{store.set("wr_session",null);location.href="index.html"};
    }
  }
  render();
}

/* ---------- contact ---------- */
function initContact(){
  $("#contactForm").onsubmit=e=>{e.preventDefault();
    const name=$("#cName").value.trim(),email=$("#cEmail").value.trim(),topic=$("#cTopic").value,msg=$("#cMsg").value.trim();
    let ok=fieldErr("cNameErr",name.length>=3?"":"Enter your name.");
    ok=fieldErr("cEmailErr",validEmail(email)?"":"Enter a valid email so we can reply.")&&ok;
    ok=fieldErr("cMsgErr",msg.length>=10?"":"Tell us a little more (at least 10 characters).")&&ok;
    if(!ok)return;
    const list=store.get("wr_messages",[]);list.push({name,email,topic,msg,at:todayISO()});store.set("wr_messages",list);
    e.target.reset();toast("Message sent — we reply within one working day 📩")};
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded",()=>{
  chrome();
  const page=document.body.dataset.page;
  ({home:initHome,sailings:initSailings,routes:initRoutes,tours:initTours,pricing:initPricing,booking:initBooking,manage:initManage,signup:initSignup,login:initLogin,forgot:initForgot,dashboard:initDashboard,contact:initContact}[page]||(()=>{}))();
});
