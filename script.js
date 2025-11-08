let tasks = JSON.parse(localStorage.getItem("focusTasks_v2")) || [];
let streakData = JSON.parse(localStorage.getItem("taskStreak")) || {days:0,lastDate:null};

function openPopup(){
  document.getElementById("popup").style.display="flex";
  render();
}

function closePopup(){
  document.getElementById("popup").style.display="none";
}

function addTask(){
  const text = taskInput.value.trim();
  const priority = prioritySelect.value;
  if(!text){alert("Please enter task");return;}
  tasks.push({text,priority,status:"Pending"});
  taskInput.value="";
  save();
}

taskInput.addEventListener("keypress",e=>{if(e.key==="Enter")addTask();});

function render(){
  renderTable();
  renderStats();
}

function setStatus(i,newStatus){
  const t=tasks[i];
  const today=new Date().toISOString().slice(0,10);
  t.status=newStatus;

  if(newStatus==="Completed"){
    if(streakData.lastDate!==today){
      let y=new Date();y.setDate(y.getDate()-1);
      const yStr=y.toISOString().slice(0,10);
      if(streakData.lastDate===yStr) streakData.days++;
      else streakData.days=1;
      streakData.lastDate=today;
    }
  }
  save();
}

function deleteTask(i){ 
  if(!confirm("Delete?"))return; 
  tasks.splice(i,1); 
  save();
}

function editTask(i){
  const row = document.querySelector("#taskTable tbody").rows[i];
  const t = tasks[i];
  const tc=row.cells[1], pc=row.cells[3], ac=row.cells[4];
  const inp=document.createElement("input"); inp.value=t.text; tc.innerHTML=""; tc.appendChild(inp);
  const sel=document.createElement("select");
  ["Low","Medium","High"].forEach(p=>{let o=document.createElement("option"); o.textContent=p; if(p===t.priority)o.selected=true; sel.appendChild(o);});
  pc.innerHTML=""; pc.appendChild(sel);
  ac.innerHTML="";
  const saveBtn=document.createElement("button"); saveBtn.textContent="💾";saveBtn.className="mini-btn"; saveBtn.onclick=()=>{ t.text=inp.value.trim(); t.priority=sel.value; save();}
  const cancel=document.createElement("button"); cancel.textContent="✖"; cancel.className="mini-btn"; cancel.onclick=render;
  ac.append(saveBtn,cancel);
}

function renderTable(){
  const tbody=document.querySelector("#taskTable tbody");
  tbody.innerHTML="";
  tasks.forEach((t,i)=>{
    let r=tbody.insertRow();
    r.insertCell().textContent=i+1;
    r.insertCell().textContent=t.text;
    r.insertCell().textContent=t.status;
    r.insertCell().textContent=t.priority;
    let a=r.insertCell();
    ["Pending","In Progress","Completed"].forEach(st=>{
      let b=document.createElement("button"); 
      b.textContent=(st==="Completed"?"✔":st==="In Progress"?"🕐":"⏳"); 
      b.className="mini-btn"; 
      b.onclick=()=>setStatus(i,st); 
      a.appendChild(b);
    });
    let e=document.createElement("button"); e.textContent="✏"; e.className="mini-btn"; e.onclick=()=>editTask(i); a.appendChild(e);
    let d=document.createElement("button"); d.textContent="🗑"; d.className="mini-btn"; d.onclick=()=>deleteTask(i); a.appendChild(d);
  });
}

function renderStats(){
  const done = tasks.filter(t=>t.status==="Completed").length;
  const prog = tasks.filter(t=>t.status==="In Progress").length;
  const pend = tasks.filter(t=>t.status==="Pending").length;
  const total=tasks.length;
  doneCount.textContent=done;
  progressCount.textContent=prog;
  pendingCount.textContent=pend;
  const score = total?Math.round((done/total)*100):0;
  prodScore.textContent=score+"%";
  motivationFill.style.width=score+"%";
  motivationFill.textContent=score+"%";
  streakDays.textContent=streakData.days||0;
}

function save(){
  localStorage.setItem("focusTasks_v2",JSON.stringify(tasks));
  localStorage.setItem("taskStreak",JSON.stringify(streakData));
  render();
}

render();
