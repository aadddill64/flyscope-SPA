/* data.js - helpers, SVG scenes, place data and a fake async API (simulates server calls) */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SC={
sea:'<rect width="300" height="330" fill="#6db7ee"/><ellipse cx="80" cy="60" rx="64" ry="16" fill="#fff" opacity=".85"/><ellipse cx="230" cy="35" rx="52" ry="12" fill="#fff" opacity=".75"/><path d="M0 175Q70 120 140 155T300 130V330H0z" fill="#3f8a52"/><rect y="195" width="300" height="140" fill="#2a8db0"/><path d="M10 330L110 218H168L112 330z" fill="#b08a5a"/><path d="M110 218H168" stroke="#7a5a35" stroke-width="3"/><rect x="215" y="170" width="18" height="10" fill="#2f66b8"/><rect x="240" y="176" width="18" height="10" fill="#2f66b8"/>',
terrace:'<rect width="300" height="330" fill="#a9d3f0"/><ellipse cx="90" cy="50" rx="80" ry="22" fill="#fff"/><ellipse cx="240" cy="75" rx="60" ry="18" fill="#fff" opacity=".9"/><path d="M0 170L70 120 130 160 200 110 300 170V330H0z" fill="#3f7fb0"/><path d="M0 200Q100 170 300 215V330H0z" fill="#5fa341"/><path d="M0 245Q120 215 300 255V330H0z" fill="#4a9137"/><path d="M0 285Q150 255 300 290V330H0z" fill="#3b7d2d"/><path d="M0 310Q150 285 300 312V330H0z" fill="#6bb04a"/>',
statue:'<rect width="300" height="330" fill="#8cc6ee"/><ellipse cx="70" cy="70" rx="55" ry="14" fill="#fff" opacity=".8"/><rect y="265" width="300" height="65" fill="#a39688"/><path d="M110 265l12-70h56l12 70z" fill="#b9ad9e"/><rect x="125" y="180" width="50" height="18" fill="#a89c8d"/><path d="M130 180q-8-60 20-80 28 20 20 80z" fill="#5fa18f"/><circle cx="150" cy="90" r="14" fill="#5fa18f"/><path d="M138 80l-10-12M150 76v-16M162 80l10-12" stroke="#5fa18f" stroke-width="4"/><path d="M168 110l22-50" stroke="#5fa18f" stroke-width="7"/><circle cx="192" cy="54" r="8" fill="#ffd27a"/>',
island:'<rect width="300" height="330" fill="#a8dcec"/><rect y="90" width="300" height="240" fill="#38b8c9"/><path d="M0 150Q120 120 300 170V330H0z" fill="#8fe3e0"/><path d="M0 100Q80 60 170 110 90 140 60 200L0 260z" fill="#b9833f"/><path d="M0 260L90 190 120 240 60 330H0z" fill="#9a6b2f"/><circle cx="40" cy="130" r="7" fill="#4f8a3a"/><circle cx="70" cy="150" r="9" fill="#4f8a3a"/><path d="M170 215h40l-6 12h-30z" fill="#fff"/>',
fort:'<rect width="300" height="330" fill="#f4b98a"/><circle cx="220" cy="110" r="38" fill="#ffd9a0"/><path d="M0 210L80 150 160 200 230 140 300 200V330H0z" fill="#b5654a"/><path d="M60 250V190h14v-10h14v10h14v-10h14v10h14v-10h14v10h14v60zM120 190v-30l12-12 12 12v30z" fill="#7a3f33"/><rect y="250" width="300" height="80" fill="#8a4a3a"/><path d="M0 285h300" stroke="#6a3328" stroke-width="3"/>',
city:'<rect width="300" height="330" fill="#9ad0ee"/><ellipse cx="220" cy="60" rx="60" ry="14" fill="#fff" opacity=".8"/><g fill="#5b6b82"><rect x="20" y="150" width="50" height="180"/><rect x="80" y="100" width="46" height="230"/><rect x="136" y="170" width="60" height="160"/><rect x="206" y="120" width="40" height="210"/><rect x="250" y="190" width="50" height="140"/></g><g fill="#ffe9a8"><rect x="32" y="170" width="8" height="10"/><rect x="50" y="200" width="8" height="10"/><rect x="94" y="130" width="8" height="10"/><rect x="108" y="170" width="8" height="10"/><rect x="220" y="150" width="8" height="10"/><rect x="150" y="200" width="8" height="10"/></g>'
};
const sv=k=>`<svg class="bg" viewBox="0 0 300 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SC[k]}</svg>`;
const mk=(a)=>a.map(([n,l,r,s])=>({n,l,r,s,f:n=="Water Vila"}));
const D={popular:mk([["Water Vila","Rome, Italy","4.9","sea"],["Ubud Rice Terrace","Bali, Indonesia","4.9","terrace"],["Statue of Liberty","New York, USA","4.9","statue"],["Maafushi Island","Istanbul, Turkey","4.8","island"]]),
near:mk([["Amber Fort","Jaipur, India","4.8","fort"],["India Gate","New Delhi, India","4.7","city"],["Taj Mahal","Agra, India","4.9","statue"],["Lotus Beach","Goa, India","4.6","island"]]),
offers:mk([["Santorini Cliffs","Santorini, Greece","4.9","sea"],["Phi Phi Bay","Phuket, Thailand","4.8","island"],["Cappadocia Valley","Goreme, Turkey","4.7","fort"],["Marina Skyline","Dubai, UAE","4.8","city"]])};
const ALL=[].concat(D.popular,D.near,D.offers);
ALL.forEach(s=>s.id=s.n.toLowerCase().replace(/[^a-z0-9]+/g,"-"));
const thumb=k=>`<svg viewBox="0 0 300 330" preserveAspectRatio="xMidYMid slice">${SC[k]}</svg>`;
const CITIES=["Bangkok","Bali","Dubai","Goa","Jaipur","New Delhi","Rome","Singapore","Istanbul","Maldives"];
const DESC={sea:"Crystal-clear water, wooden piers and sunset views make this a favourite for slow, relaxing trips.",terrace:"Layered green terraces, cool mountain air and quiet walking trails.",statue:"A world-famous landmark with guided tours, viewpoints and great photo spots.",island:"Turquoise lagoons, white-sand beaches and island-hopping boat rides.",fort:"Historic walls, royal courtyards and panoramic hill views at golden hour.",city:"Glittering skylines, street food, shopping and a busy nightlife."};
class NotFound extends Error{}
class UserError extends Error{}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const H=s=>[...s.toLowerCase()].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const fmt=v=>new Date(v).toLocaleDateString("en-GB",{day:"numeric",month:"short"});
const inr=n=>"\u20b9"+n.toLocaleString("en-IN");
const iso=n=>{const d=new Date();d.setDate(d.getDate()+7+n);return d.toISOString().slice(0,10)};
const cache={};
function build(type,p){
 const a=(p.a||"").trim(),b=(p.b||"").trim(),c=p.c,keys=Object.keys(SC);
 if(type=="hotel"){
  if(!a)throw new UserError("Please enter a destination.");
  const n=Math.round((new Date(c)-new Date(b))/864e5);if(!(n>0))throw new UserError("Check-out must be after check-in.");
  const h=H(a);
  return [a+" Grand Hotel","The Palm Residency","Skyline Suites "+a,"Heritage Inn "+a,"Riverside Retreat"].map((t,i)=>{const pr=2400+((h>>>i)%60)*100+i*350;
   return{t,s:keys[(h+i)%6],p:pr,tot:pr*n,o:i,per:"per night",sub:`${inr(pr*n)} for ${n} night${n>1?"s":""}`,d:`${a}, ${fmt(b)} - ${fmt(c)}`,x:`Rating ${(4+((h+i)%10)/10).toFixed(1)}, free cancellation`}})}
 if(!a||!b)throw new UserError("Please enter both cities.");
 if(a.toLowerCase()==b.toLowerCase())throw new UserError("From and To can't be the same city.");
 if(!c)throw new UserError("Please pick a travel date.");
 const h=H(a+b),t=parseInt(p.d)||1;
 return ["IndiGo","Air India","Thai Airways","Singapore Airlines","Emirates"].map((al,i)=>{const hr=5+((h>>>i)%14),du=2+((h+i)%6),pr=4800+((h>>>i)%90)*100+i*900;
  return{t:al,s:keys[(h+i)%6],p:pr,tot:pr*t,o:i,per:"per person",sub:`${inr(pr*t)} for ${t} traveller${t>1?"s":""}`,d:`${a} to ${b}, ${fmt(c)}, ${String(hr).padStart(2,"0")}:${["05","20","40","15","55"][i]} - ${String((hr+du)%24).padStart(2,"0")}:${["25","50","10","45","30"][i]}, ${i%2?"1 stop":"Non-stop"}`,x:"Cabin bag included"}})}
const API={
 async place(id){await sleep(350);const p=ALL.find(s=>s.id==id);if(!p)throw new NotFound(id);return p},
 async search(q){await sleep(150);q=q.toLowerCase();return ALL.filter(s=>(s.n+" "+s.l).toLowerCase().includes(q))},
 async results(type,p){const k=type+JSON.stringify([p.a,p.b,p.c,p.d]);if(!cache[k]){await sleep(600);cache[k]=build(type,p)}return cache[k]}
};
