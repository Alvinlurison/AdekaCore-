const F=["alvinlurison@gmail.com","marsadkyahoo123@gmail.com"];
const D={web:["Websites & Apps","#00d4ff","💻","⌨️"],maps:["Google & WhatsApp","#22c55e","📍","💬"],design:["Design Studio","#f472b6","🎨","✏️"],social:["Social Media","#f59e0b","📣","❤️"],digital:["Digital Services","#a78bfa","📝","📄"]};
const $=i=>document.getElementById(i),el=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e},fail=e=>{$("msg").textContent="Error: "+e.message};
let user,me,cur,boss,stops=[],view=new Date();
// Fixed-date holidays (month-day). Add your own lock days here.
const FIX={"1-1":"New Year's Day","1-7":"Constitution Day","3-6":"Independence Day","5-1":"Workers' Day","7-1":"Republic Day","9-21":"Kwame Nkrumah Memorial Day","12-25":"Christmas Day","12-26":"Boxing Day"};
function holiday(d){const y=d.getFullYear(),a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,easter=new Date(y,(n/31|0)-1,n%31+1),diff=Math.round((new Date(y,d.getMonth(),d.getDate())-easter)/864e5);
if(diff===-2)return"Good Friday";if(diff===1)return"Easter Monday";if(d.getMonth()===11&&d.getDay()===5&&d.getDate()<8)return"Farmers' Day";return FIX[(d.getMonth()+1)+"-"+d.getDate()]}
function calendar(){const y=view.getFullYear(),m=view.getMonth(),list=[];$("month").textContent=view.toLocaleString("en",{month:"long",year:"numeric"});
const c=["Su","Mo","Tu","We","Th","Fr","Sa"].map(x=>el("b",x));for(let i=new Date(y,m,1).getDay();i--;)c.push(el("i"));
for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n),h=holiday(d),x=el("i",n);if(h){x.className="h";list.push(el("p",n+": "+h))}if(d.toDateString()===new Date().toDateString())x.className+=" t";c.push(x)}
$("cal").replaceChildren(...c);$("hol").replaceChildren(...list)}
function lock(){const h=!boss&&holiday(new Date());$("tools").hidden=!!h;$("lock").hidden=!h;$("lock").textContent="🔒 Department closed today for "+h+". Chats are still open."}
function chat(box,q){return q.orderBy("at","desc").limit(60).onSnapshot(s=>{$(box).replaceChildren(...s.docs.reverse().map(d=>{const m=d.data(),p=el("div");p.className="msg"+(m.uid===user.uid?" mine":"");p.append(el("small",m.name+" · "+new Date(m.at).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})),el("div",m.text));if(m.edited)p.firstChild.append(" · edited");const mine=m.uid===user.uid,btn=(t,f)=>{const x=el("button",t);x.onclick=f;p.append(x)};if(mine)btn("✏️ Edit",async()=>{const t=await ask("Edit your message",{input:true,value:m.text,ok:"Save"});if(t&&t!==m.text)d.ref.update({text:t,edited:true}).catch(fail)});if(mine||boss)btn("🗑️ Delete",async()=>{if(await ask("Delete this message for everyone?",{ok:"Delete",danger:true}))d.ref.delete().catch(fail)});return p}));if(s.docChanges().some(c=>c.type==="added"))$(box).scrollTop=1e6},fail)}
const msgs=k=>db.collection("adekacore_rooms").doc(k).collection("messages");
function send(input,key){const t=$(input).value.trim();if(!t)return;msgs(key).add({text:t,name:user.displayName||"Member",uid:user.uid,at:Date.now()}).catch(fail);$(input).value=""}
function tool(k){const box=$("tool"),area=el("textarea"),out=el("div");area.rows=4;const btn=el("button");
const T={web:["Client website brief: business, pages, colours, contact","Save notes"],maps:["Customer WhatsApp number, e.g. 233241234567","Make WhatsApp link"],design:["Type a colour code, e.g. #ff6600","Preview colour"],social:["Write your post caption","Count and copy"],digital:["Type or paste a client's document text","Download as text file"]}[k];
area.placeholder=T[0];btn.textContent=T[1];area.value=localStorage["tool-"+k]||"";area.oninput=()=>localStorage["tool-"+k]=area.value;
btn.onclick=()=>{const v=area.value.trim();out.style.cssText="";
if(k==="maps"){const a=el("a","https://wa.me/"+v.replace(/\D/g,""));a.href=a.textContent;a.style.color="var(--c)";out.replaceChildren(a)}
else if(k==="design"){out.style.cssText="height:60px;border-radius:10px;background:"+v}
else if(k==="social"){navigator.clipboard.writeText(v);out.textContent=v.length+" characters, copied"}
else if(k==="digital"){const a=el("a");a.href=URL.createObjectURL(new Blob([v]));a.download="document.txt";a.click()}
else out.textContent="Saved on this device"};box.replaceChildren(area,btn,out)}
function open(k){cur=k;stops.forEach(s=>s());const [name,col,a,b]=D[k];document.documentElement.style.setProperty("--c",col);$("title").textContent=a+" "+name;
$("bg").replaceChildren(...Array.from({length:14},(_,i)=>{const s=el("span",i%2?a:b);s.style.left=i*7+"%";s.style.animationDelay=-i*3.7%18+"s";return s}));
[...$("tabs").children].forEach(t=>t.className=t.dataset.k===k?"on":"");tool(k);lock();
const tq=db.collection("adekacore_tasks").where("dept","==",k);
stops=[team(k),chat("dchat",msgs(k)),tq.onSnapshot(s=>$("tasks").replaceChildren(...s.docs.map(d=>{const t=d.data(),l=el("label"),c=el("input");c.type="checkbox";c.style.width="auto";c.checked=t.done;c.onchange=()=>d.ref.update({done:c.checked}).catch(fail);l.style.display="block";const x=el("button","✕");x.setAttribute("aria-label","Delete task");x.onclick=async e=>{e.preventDefault();if(await ask("Delete this task?",{ok:"Delete",danger:true}))d.ref.delete().catch(fail)};l.append(c," "+t.text+" ",x);return l})),fail)]}
function alertMe(text){const b=el("section","🔔 "+text);b.style.cssText="position:fixed;top:8px;left:8px;right:8px;z-index:9";b.onclick=()=>b.remove();document.body.append(b);setTimeout(()=>b.remove(),8000);
if(window.Notification&&Notification.permission==="granted"&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification("AdekaCore",{body:text,icon:"logo.png"}))}
function extras(){const since=Date.now();
for(const k of ["general",...(boss?Object.keys(D):[me.dept])])msgs(k).where("at",">",since).onSnapshot(s=>s.docChanges().forEach(c=>{const m=c.doc.data();if(c.type==="added"&&m.uid!==user.uid)alertMe((k==="general"?"General":D[k][0])+" | "+m.name+": "+m.text)}),fail);
const on=el("button","🔔 Turn on notifications"),help=el("button","🆘 I need help");
on.onclick=async()=>{if(!window.Notification)return alertMe("This browser does not support notifications");alertMe(await Notification.requestPermission()==="granted"?"Notifications are on":"Notifications are blocked in your browser settings")};
help.onclick=async()=>{const t=await ask("What do you need help with?",{input:true,ok:"Send"});if(t)msgs("general").add({text:"🆘 NEEDS HELP ("+D[cur][0]+"): "+t.slice(0,400),name:user.displayName||"Member",uid:user.uid,at:Date.now()}).then(()=>alertMe("Help request sent"),fail)};
$("tabs").before(on,help);
}
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
function team(k){return db.collection("adekacore_members").where("dept","==",k).where("approved","==",true).onSnapshot(s=>$("team").textContent="👥 "+(s.docs.map(d=>d.data().name).join(", ")||"No approved members yet"),fail)}
function ask(title,o={}){return new Promise(done=>{const d=el("dialog"),box=el("textarea"),no=el("button","Cancel"),yes=el("button",o.ok||"OK");d.className="pop";
box.rows=3;box.maxLength=500;box.value=o.value||"";yes.className=o.danger?"danger":"main";no.onclick=()=>d.close();yes.onclick=()=>d.close("ok");
d.onclose=()=>{d.remove();done(d.returnValue!=="ok"?null:o.input?box.value.trim():true)};
const logo=el("img");logo.src="logo.png";logo.alt="";d.append(logo,el("h3",title));if(o.input)d.append(box);d.append(no,yes);document.body.append(d);d.showModal()})}
function start(){$("app").hidden=false;$("join").hidden=true;$("msg").textContent="";localStorage.acMember="1";
$("tabs").replaceChildren(...(boss?Object.keys(D):[me.dept]).map(k=>{const t=el("button",D[k][0]);t.dataset.k=k;t.onclick=()=>open(k);return t}));
open(boss?"web":me.dept);extras();chat("gchat",msgs("general"));calendar();
if(boss)db.collection("adekacore_members").where("approved","==",false).onSnapshot(s=>{s.docChanges().forEach(c=>{if(c.type==="added")alertMe("Approval request from "+c.doc.data().name)});$("pending").hidden=s.empty;$("plist").replaceChildren(...s.docs.map(d=>{const m=d.data(),p=el("p",`${m.name} (${m.email}), ${D[m.dept][0]} `),y=el("button","Approve");y.onclick=()=>d.ref.update({approved:true}).catch(fail);p.append(y);return p}))},fail)}
$("pick").replaceChildren(...Object.entries(D).map(([k,v])=>{const o=el("option",v[0]);o.value=k;return o}));
$("req").onclick=()=>db.collection("adekacore_members").doc(user.uid).set({name:user.displayName||"Member",email:user.email,dept:$("pick").value,approved:false}).catch(fail);
$("dsend").onclick=()=>send("dtext",cur);$("gsend").onclick=()=>send("gtext","general");
for(const [i,b] of [["dtext","dsend"],["gtext","gsend"],["task","add"]])$(i).onkeydown=e=>{if(e.key==="Enter")$(b).click()};
$("add").onclick=()=>{const t=$("task").value.trim();if(t&&(boss||!holiday(new Date())))db.collection("adekacore_tasks").add({text:t,dept:cur,done:false}).catch(fail);$("task").value=""};
$("prev").onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1);calendar()};$("next").onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1);calendar()};
$("out").onclick=()=>auth.signOut();
let started=false;
auth.onAuthStateChanged(u=>{if(!u){location.href="login.html";return}user=u;boss=F.includes(u.email.toLowerCase());$("who").textContent=u.displayName||"";
if(boss){start();return}
db.collection("adekacore_members").doc(u.uid).onSnapshot(d=>{me=d.data();if(me&&me.approved){if(!started){started=true;start()}}else{if(started)return location.reload();$("join").hidden=!!me;$("msg").textContent=me?"Waiting for the founder to approve you.":""}},fail)});
