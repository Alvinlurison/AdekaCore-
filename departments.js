const DEPTS=["Websites & Apps","Google & WhatsApp Setup","Design Studio","Social Media","Digital Services"];
auth.onAuthStateChanged(user=>{
  const box=document.getElementById("deptCard");
  if(!user||!box||box.dataset.on)return; box.dataset.on=1;
  const $=id=>document.getElementById(id), fail=e=>$("deptMsg").textContent="Could not save or load: "+e.message;
  const opts=DEPTS.map(d=>`<option>${d}</option>`).join("");
  $("myDept").innerHTML='<option value="">Choose your department</option>'+opts; $("taskDept").innerHTML=opts;
  const me=db.collection("adekacore_members").doc(user.uid);
  $("myDept").onchange=e=>me.set({name:user.displayName||"Member",dept:e.target.value}).catch(fail);
  db.collection("adekacore_members").onSnapshot(s=>{
    const all=s.docs.map(d=>d.data()), mine=s.docs.find(d=>d.id===user.uid);
    if(mine)$("myDept").value=mine.data().dept;
    $("deptList").replaceChildren(...DEPTS.map(d=>{const p=document.createElement("p");p.textContent=d+": "+(all.filter(m=>m.dept===d).map(m=>m.name).join(", ")||"no members yet");return p}));
  },fail);
  const tasks=db.collection("adekacore_tasks");
  $("addTask").onclick=()=>{const text=$("taskText").value.trim();if(!text)return;tasks.add({text,dept:$("taskDept").value,done:false,by:user.displayName||"Member",at:Date.now()}).catch(fail);$("taskText").value=""};
  tasks.orderBy("at","desc").limit(50).onSnapshot(s=>$("taskList").replaceChildren(...s.docs.map(doc=>{
    const t=doc.data(),l=document.createElement("label"),c=document.createElement("input");
    l.style.cssText="display:block;margin:.5rem 0";c.type="checkbox";c.checked=t.done;c.onchange=()=>doc.ref.update({done:c.checked}).catch(fail);
    l.append(c,` ${t.dept}: ${t.text} (${t.by})`);return l})),fail);
});
