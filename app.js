const STORAGE_KEY="owewe-data-v1";
const defaultTasks=[
 {id:"1",title:"Стакан воды",time:"07:30",category:"Утро",done:false},
 {id:"2",title:"Зарядка 15 минут",time:"07:45",category:"Здоровье",done:false},
 {id:"3",title:"Главные задачи дня",time:"09:00",category:"Работа",done:false},
 {id:"4",title:"Прогулка",time:"13:00",category:"Здоровье",done:false},
 {id:"5",title:"Подвести итоги дня",time:"21:30",category:"Вечер",done:false}
];
const state=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null")||{tasks:defaultTasks,history:{},theme:"light"};
const $=s=>document.querySelector(s);
const todayKey=()=>new Date().toISOString().slice(0,10);
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function updateHistory(){state.history[todayKey()]=state.tasks.length?Math.round(state.tasks.filter(t=>t.done).length/state.tasks.length*100):0;save()}
function renderTasks(){
 const list=$("#taskList"); list.innerHTML="";
 const visible=state.tasks.filter(t=>!$("#clearCompleted").dataset.hide||!t.done);
 visible.sort((a,b)=>(a.time||"99:99").localeCompare(b.time||"99:99"));
 visible.forEach(t=>{
  const el=document.createElement("article");el.className="task"+(t.done?" done":"");
  el.innerHTML=`<button class="check" aria-label="Отметить">${t.done?"✓":""}</button><div class="task-info"><div class="title">${escapeHtml(t.title)}</div><div class="meta">${t.time||"Без времени"} · ${escapeHtml(t.category)}</div></div><div class="task-actions"><button class="icon-button delete" aria-label="Удалить">×</button></div>`;
  el.querySelector(".check").onclick=()=>{t.done=!t.done;updateHistory();render()};
  el.querySelector(".delete").onclick=()=>{state.tasks=state.tasks.filter(x=>x.id!==t.id);updateHistory();render()};
  list.appendChild(el);
 });
 $("#emptyState").classList.toggle("hidden",visible.length>0);
 const total=state.tasks.length,done=state.tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;
 $("#progressPercent").textContent=pct+"%";$("#ringValue").textContent=pct+"%";$("#progressCount").textContent=`${done} из ${total}`;
 $("#progressBar").style.width=pct+"%";$("#progressRing").style.background=`conic-gradient(var(--accent) ${pct*3.6}deg,var(--surface2) 0deg)`;
 $("#streakValue").textContent=calcStreak()+" дней";
}
function renderRoutine(){
 const groups=["Утро","Работа","Здоровье","Личное","Вечер"];
 $("#routineList").innerHTML=groups.map(g=>{const n=state.tasks.filter(t=>t.category===g).length;return `<div class="routine-item"><strong>${g}</strong><span>${n} ${plural(n,"задача","задачи","задач")}</span></div>`}).join("");
}
function renderStats(){
 const done=state.tasks.filter(t=>t.done).length;
 $("#statDone").textContent=done;
 const days=Object.values(state.history).filter(v=>v===100).length;$("#statDays").textContent=days;
 $("#statBest").textContent=calcBestStreak();
 const chart=$("#weekChart");chart.innerHTML="";
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.toISOString().slice(0,10),v=state.history[k]||0;const w=document.createElement("div");w.className="bar-wrap";w.innerHTML=`<div class="bar" style="height:${Math.max(v,3)}%"></div><span>${d.toLocaleDateString("ru-RU",{weekday:"short"})}</span>`;chart.appendChild(w)}
}
function calcStreak(){let n=0,d=new Date();for(;;){const k=d.toISOString().slice(0,10);if(state.history[k]===100){n++;d.setDate(d.getDate()-1)}else break}return n}
function calcBestStreak(){let best=0,n=0;const keys=Object.keys(state.history).sort();for(const k of keys){if(state.history[k]===100)n++;else n=0;best=Math.max(best,n)}return best}
function plural(n,a,b,c){return n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function render(){updateDate();renderTasks();renderRoutine();renderStats();document.body.dataset.theme=state.theme}
function updateDate(){const d=new Date();$("#dateLabel").textContent=d.toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});const h=d.getHours();$("#greeting").textContent=h<12?"Доброе утро":h<18?"Добрый день":"Добрый вечер"}
document.querySelectorAll(".nav-item").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("active"));btn.classList.add("active");document.querySelectorAll(".view").forEach(v=>v.classList.remove("active-view"));$("#"+btn.dataset.view+"View").classList.add("active-view")});
function openDialog(){$("#taskDialog").showModal();$("#taskTitle").focus()}
$("#addTaskTop").onclick=openDialog;$("#emptyAdd").onclick=openDialog;
$("#taskForm").addEventListener("submit",e=>{e.preventDefault();state.tasks.push({id:crypto.randomUUID(),title:$("#taskTitle").value.trim(),time:$("#taskTime").value,category:$("#taskCategory").value,done:false});updateHistory();$("#taskDialog").close();e.target.reset();render()});
$("#clearCompleted").onclick=()=>{$("#clearCompleted").dataset.hide=$("#clearCompleted").dataset.hide?"":"1";$("#clearCompleted").textContent=$("#clearCompleted").dataset.hide?"Показать выполненные":"Скрыть выполненные";renderTasks()};
$("#themeToggle").onclick=()=>{state.theme=state.theme==="dark"?"light":"dark";document.documentElement.style.setProperty("--bg",state.theme==="dark"?"#0f1115":"#f4f6f8");document.documentElement.style.setProperty("--surface",state.theme==="dark"?"#171a21":"#fff");document.documentElement.style.setProperty("--surface2",state.theme==="dark"?"#222631":"#eef1f4");document.documentElement.style.setProperty("--text",state.theme==="dark"?"#f3f4f6":"#111827");document.documentElement.style.setProperty("--muted",state.theme==="dark"?"#9ca3af":"#6b7280");save()};
if(state.theme==="dark")$("#themeToggle").click();
render();
