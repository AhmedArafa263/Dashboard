import { useState, useEffect } from "react";

// ── localStorage (works on Vercel / any browser) ───────────
function load(key, fb) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fb; }
  catch { return fb; }
}
function save(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

const uid   = () => Math.random().toString(36).slice(2, 9);
const today = () => new Date().toISOString().split("T")[0];
const pct   = (a, b) => (b ? Math.round((a / b) * 100) : 0);
function getLast7() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 6 + i);
    return d.toISOString().split("T")[0];
  });
}
function dayAr(iso) {
  return new Date(iso).toLocaleDateString("ar-EG", { weekday: "short" });
}

const AREAS = [
  { id:"career",  label:"الكاريير",      icon:"⚡", color:"#F59E0B",
    defaultHabits:["راجعت الـ pipeline","بعتت outreach","حضّرت للاجتماعات"],
    defaultGoals:[{l:"أبدأ في loc&more بقوة",s:"weekly"},{l:"٣ qualified leads الأسبوع",s:"weekly"},{l:"أبني AI reputation أول شهر",s:"monthly"}]},
  { id:"ailearn", label:"AI Learning",   icon:"🧠", color:"#8B5CF6",
    defaultHabits:["شغّلت AI tool","حفظت prompt مفيد","جرّبت حاجة جديدة"],
    defaultGoals:[{l:"أخلص الشهر الأول من الـ roadmap",s:"monthly"},{l:"Claude + Perplexity يومياً",s:"weekly"}]},
  { id:"health",  label:"الصحة",         icon:"🏃", color:"#10B981",
    defaultHabits:["اتحركت ٣٠ دقيقة","شربت ٢ لتر مية","نمت ٧+ ساعات"],
    defaultGoals:[{l:"رياضة ٤x أسبوعياً",s:"weekly"},{l:"نوم منتظم قبل ١٢",s:"monthly"}]},
  { id:"finance", label:"المال",          icon:"💰", color:"#06B6D4",
    defaultHabits:["سجّلت المصاريف","راجعت الميزانية"],
    defaultGoals:[{l:"وفّر ٢٠٪ من الدخل",s:"monthly"},{l:"ابني emergency fund",s:"monthly"}]},
  { id:"brand",   label:"Personal Brand", icon:"🌟", color:"#EC4899",
    defaultHabits:["نشرت على LinkedIn","تفاعلت مع connections"],
    defaultGoals:[{l:"٢ posts أسبوعياً",s:"weekly"},{l:"٥٠٠+ connection",s:"monthly"}]},
  { id:"mindset", label:"الذهن",          icon:"🌿", color:"#34D399",
    defaultHabits:["قرأت ١٠ دقايق","كتبت ٣ حاجات ممتنّ ليها"],
    defaultGoals:[{l:"كتاب في الشهر",s:"monthly"},{l:"تأمل يومي",s:"weekly"}]},
];

const MOODS   = [{v:1,e:"😔",l:"صعب",c:"#EF4444"},{v:2,e:"😐",l:"عادي",c:"#F59E0B"},{v:3,e:"🙂",l:"كويس",c:"#84CC16"},{v:4,e:"😊",l:"حلو",c:"#10B981"},{v:5,e:"🚀",l:"ممتاز",c:"#8B5CF6"}];
const ENERGYS = [{v:1,l:"منهك",c:"#EF4444"},{v:2,l:"تعبان",c:"#F97316"},{v:3,l:"ماشي",c:"#F59E0B"},{v:4,l:"نشيط",c:"#10B981"},{v:5,l:"متفجّر",c:"#8B5CF6"}];

function Ring({ p, size=56, sw=5, color="#F59E0B", children }) {
  const r=(size-sw*2)/2, C=2*Math.PI*r;
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#131320" strokeWidth={sw}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw}
          strokeDasharray={C} strokeDashoffset={C*(1-Math.min(p,100)/100)}
          strokeLinecap="round" style={{transition:"stroke-dashoffset .5s ease"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>{children}</div>
    </div>
  );
}
function MBar({ p, color, h=4 }) {
  return <div style={{background:"#0d0d1a",borderRadius:999,height:h,overflow:"hidden"}}><div style={{width:`${Math.min(p,100)}%`,height:"100%",background:color,borderRadius:999,transition:"width .4s ease"}}/></div>;
}
function GCard({ children, style={}, onClick }) {
  return <div onClick={onClick} style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.06)",borderRadius:18,backdropFilter:"blur(8px)",...style}}>{children}</div>;
}
function SLabel({ children }) {
  return <div style={{fontSize:".6rem",fontWeight:700,letterSpacing:".14em",color:"#1e2535",textTransform:"uppercase",marginBottom:".6rem"}}>{children}</div>;
}
function Tag({ children, color="#334155" }) {
  return <span style={{fontSize:".6rem",fontWeight:700,padding:".12rem .44rem",borderRadius:999,background:color+"1a",color,border:`1px solid ${color}28`}}>{children}</span>;
}

// ── TODAY ──────────────────────────────────────────────────
function TodayPage({ td, todayData, setTodayData, habits, tasks, setTasks }) {
  const hour = new Date().getHours();
  const greet = hour<5?"🌙 الليل طويل":hour<12?"☀️ صباح النور":hour<17?"⚡ النهار عامل إيه":"🌙 مساء الخير";
  const todayFmt = new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const dayH = todayData.habits||{};
  const activeH = habits.filter(h=>h.active);
  const doneH = activeH.filter(h=>dayH[h.id]).length;
  const hPct = pct(doneH,activeH.length);
  const mood = MOODS.find(m=>m.v===todayData.mood);
  const energy = ENERGYS.find(e=>e.v===todayData.energy);
  const todayTasks = tasks.filter(t=>!t.done&&(t.dueDate===td||!t.dueDate));
  const toggleH = id => setTodayData(p=>({...p,habits:{...(p.habits||{}),[id]:!(p.habits||{})[id]}}));
  const toggleT = id => setTasks(p=>p.map(t=>t.id===id?{...t,done:!t.done,doneDate:!t.done?td:null}:t));
  const pC={high:"#EF4444",medium:"#F59E0B",low:"#10B981"};

  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"1.1rem"}}>
      <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
        <GCard style={{padding:"1.5rem"}}>
          <div style={{fontSize:".6rem",color:"#1e2535",fontFamily:"monospace",letterSpacing:".1em",marginBottom:".3rem"}}>{todayFmt}</div>
          <div style={{fontSize:"1.6rem",fontWeight:900,color:"#f1f5f9",lineHeight:1.15,marginBottom:"1.2rem"}}>{greet}</div>
          <SLabel>المزاج</SLabel>
          <div style={{display:"flex",gap:".5rem",marginBottom:"1rem"}}>
            {MOODS.map(m=>(
              <button key={m.v} onClick={()=>setTodayData(p=>({...p,mood:m.v}))} style={{flex:1,padding:".55rem .1rem",borderRadius:12,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:".2rem",background:todayData.mood===m.v?m.c+"20":"transparent",border:`1.5px solid ${todayData.mood===m.v?m.c+"70":"rgba(255,255,255,.05)"}`,transition:"all .15s"}}>
                <span style={{fontSize:"1.3rem"}}>{m.e}</span>
                <span style={{fontSize:".55rem",fontWeight:700,color:todayData.mood===m.v?m.c:"#2a3040"}}>{m.l}</span>
              </button>
            ))}
          </div>
          <SLabel>الطاقة</SLabel>
          <div style={{display:"flex",gap:".4rem",marginBottom:"1.1rem"}}>
            {ENERGYS.map(e=>(
              <button key={e.v} onClick={()=>setTodayData(p=>({...p,energy:e.v}))} style={{flex:1,padding:".45rem .1rem",borderRadius:10,cursor:"pointer",background:todayData.energy===e.v?e.c+"20":"transparent",border:`1.5px solid ${todayData.energy===e.v?e.c+"70":"rgba(255,255,255,.05)"}`,color:todayData.energy===e.v?e.c:"#2a3040",fontSize:".62rem",fontWeight:700,transition:"all .15s"}}>{e.l}</button>
            ))}
          </div>
          <SLabel>أهم حاجة اليوم</SLabel>
          <textarea value={todayData.note||""} onChange={e=>setTodayData(p=>({...p,note:e.target.value}))} placeholder="اكتب نيتك أو هدف اليوم..." style={{width:"100%",background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.06)",borderRadius:12,color:"#94a3b8",fontSize:".8rem",padding:".75rem .9rem",resize:"none",minHeight:80,lineHeight:1.6,fontFamily:"Cairo,sans-serif",outline:"none"}}/>
        </GCard>
      </div>
      <div>
        <GCard style={{padding:"1.5rem",height:"100%"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}>
            <SLabel>عادات اليوم</SLabel>
            <div style={{display:"flex",alignItems:"center",gap:".6rem"}}>
              <span style={{fontSize:".7rem",color:"#2a3040",fontFamily:"monospace"}}>{doneH}/{activeH.length}</span>
              <Ring p={hPct} size={42} sw={4} color={hPct===100?"#10B981":"#F59E0B"}>
                <span style={{fontSize:".5rem",fontWeight:900,color:"#f1f5f9"}}>{hPct}%</span>
              </Ring>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:".4rem",maxHeight:340,overflowY:"auto"}}>
            {activeH.length===0&&<div style={{fontSize:".75rem",color:"#1e293b",textAlign:"center",padding:"2rem"}}>روح تاب العادات وضيف 🌱</div>}
            {activeH.map(h=>{
              const area=AREAS.find(a=>a.id===h.areaId);
              const done=!!dayH[h.id];
              return (
                <button key={h.id} onClick={()=>toggleH(h.id)} style={{display:"flex",alignItems:"center",gap:".75rem",padding:".7rem .9rem",background:done?area?.color+"0d":"rgba(255,255,255,.02)",border:`1px solid ${done?(area?.color+"28"):"rgba(255,255,255,.04)"}`,borderRadius:12,cursor:"pointer",textAlign:"right",width:"100%",transition:"all .15s"}}>
                  <div style={{width:"1.4rem",height:"1.4rem",borderRadius:"50%",flexShrink:0,border:`2px solid ${done?(area?.color||"#10B981"):"rgba(255,255,255,.1)"}`,background:done?(area?.color||"#10B981"):"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:".65rem",color:"#fff",transition:"all .2s"}}>{done?"✓":""}</div>
                  <span style={{flex:1,fontSize:".78rem",color:done?"#334155":"#94a3b8",textDecoration:done?"line-through":"none"}}>{h.label}</span>
                  <span style={{fontSize:".8rem"}}>{area?.icon}</span>
                </button>
              );
            })}
          </div>
        </GCard>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
        <GCard style={{padding:"1.5rem"}}>
          <SLabel>مهام اليوم</SLabel>
          <div style={{display:"flex",flexDirection:"column",gap:".35rem",maxHeight:180,overflowY:"auto",marginBottom:".5rem"}}>
            {todayTasks.length===0&&<div style={{fontSize:".72rem",color:"#1e293b",textAlign:"center",padding:"1rem"}}>ما فيش مهام لليوم ✓</div>}
            {todayTasks.map(t=>{
              const area=AREAS.find(a=>a.id===t.areaId);
              return (
                <button key={t.id} onClick={()=>toggleT(t.id)} style={{display:"flex",alignItems:"center",gap:".65rem",padding:".6rem .8rem",background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.04)",borderRadius:11,cursor:"pointer",textAlign:"right",width:"100%"}}>
                  <div style={{width:"1.1rem",height:"1.1rem",borderRadius:4,border:`2px solid ${pC[t.priority]||"#334155"}`,flexShrink:0}}/>
                  <span style={{flex:1,fontSize:".75rem",color:"#94a3b8"}}>{t.label}</span>
                  {area&&<span style={{fontSize:".75rem"}}>{area.icon}</span>}
                </button>
              );
            })}
          </div>
        </GCard>
        <GCard style={{padding:"1.5rem"}}>
          <SLabel>الحالة الآن</SLabel>
          <div style={{display:"flex",flexDirection:"column",gap:".55rem"}}>
            {mood&&(<div style={{display:"flex",alignItems:"center",gap:".6rem"}}><span style={{fontSize:"1.2rem"}}>{mood.e}</span><div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:".2rem"}}><span style={{fontSize:".65rem",color:"#2a3040"}}>المزاج</span><span style={{fontSize:".65rem",fontWeight:700,color:mood.c}}>{mood.l}</span></div><MBar p={mood.v/5*100} color={mood.c}/></div></div>)}
            {energy&&(<div style={{display:"flex",alignItems:"center",gap:".6rem"}}><span style={{fontSize:"1.2rem"}}>⚡</span><div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:".2rem"}}><span style={{fontSize:".65rem",color:"#2a3040"}}>الطاقة</span><span style={{fontSize:".65rem",fontWeight:700,color:energy.c}}>{energy.l}</span></div><MBar p={energy.v/5*100} color={energy.c}/></div></div>)}
            <div style={{display:"flex",alignItems:"center",gap:".6rem"}}><span style={{fontSize:"1.2rem"}}>🔥</span><div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:".2rem"}}><span style={{fontSize:".65rem",color:"#2a3040"}}>عادات اليوم</span><span style={{fontSize:".65rem",fontWeight:700,color:hPct===100?"#10B981":"#F59E0B"}}>{hPct}%</span></div><MBar p={hPct} color={hPct===100?"#10B981":"#F59E0B"}/></div></div>
          </div>
        </GCard>
      </div>
    </div>
  );
}

// ── AREAS ──────────────────────────────────────────────────
function AreasPage({ goals, setGoals, habits, historyData }) {
  const [addGoalArea,setAGA]=useState(null);
  const [gLabel,setGL]=useState("");
  const [gScope,setGS]=useState("weekly");
  const last7=getLast7();
  function areaScore(id){const aH=habits.filter(h=>h.active&&h.areaId===id);if(!aH.length)return 0;const done=last7.reduce((s,d)=>s+aH.filter(h=>(historyData[d]?.habits||{})[h.id]).length,0);return pct(done,aH.length*7);}
  const doAdd=()=>{if(!gLabel.trim()||!addGoalArea)return;setGoals(p=>[...p,{id:uid(),areaId:addGoalArea,label:gLabel,scope:gScope,done:false,createdAt:today()}]);setGL("");setAGA(null);};
  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"1.1rem"}}>
      {AREAS.map(area=>{
        const score=areaScore(area.id);
        const aGoals=goals.filter(g=>g.areaId===area.id);
        const weekly=aGoals.filter(g=>g.scope==="weekly");
        const monthly=aGoals.filter(g=>g.scope==="monthly");
        return (
          <GCard key={area.id} style={{padding:"1.4rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:".85rem",marginBottom:"1rem"}}>
              <div style={{width:"2.8rem",height:"2.8rem",borderRadius:14,background:area.color+"18",border:`1px solid ${area.color}28`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.3rem",flexShrink:0}}>{area.icon}</div>
              <div style={{flex:1}}><div style={{fontSize:".92rem",fontWeight:800,color:"#f1f5f9",marginBottom:".15rem"}}>{area.label}</div><MBar p={score} color={area.color} h={4}/></div>
              <Ring p={score} size={44} sw={4} color={area.color}><span style={{fontSize:".52rem",fontWeight:900,color:"#f1f5f9"}}>{score}%</span></Ring>
            </div>
            <div style={{marginBottom:".65rem"}}>
              {weekly.length>0&&<><div style={{fontSize:".55rem",color:area.color,fontWeight:700,letterSpacing:".1em",marginBottom:".3rem"}}>أسبوعي</div>{weekly.map(g=>(<div key={g.id} style={{display:"flex",alignItems:"center",gap:".55rem",marginBottom:".28rem"}}><button onClick={()=>setGoals(p=>p.map(x=>x.id===g.id?{...x,done:!x.done}:x))} style={{width:"1.1rem",height:"1.1rem",borderRadius:4,border:`2px solid ${g.done?area.color:"rgba(255,255,255,.12)"}`,background:g.done?area.color:"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:".55rem",color:"#fff"}}>{g.done?"✓":""}</button><span style={{fontSize:".72rem",color:g.done?"#2a3040":"#94a3b8",textDecoration:g.done?"line-through":"none",flex:1}}>{g.label}</span><button onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))} style={{background:"none",border:"none",color:"rgba(255,255,255,.08)",cursor:"pointer",fontSize:".7rem"}}>✕</button></div>))}</>}
              {monthly.length>0&&<><div style={{fontSize:".55rem",color:"#8B5CF6",fontWeight:700,letterSpacing:".1em",margin:".4rem 0 .3rem"}}>شهري</div>{monthly.map(g=>(<div key={g.id} style={{display:"flex",alignItems:"center",gap:".55rem",marginBottom:".28rem"}}><button onClick={()=>setGoals(p=>p.map(x=>x.id===g.id?{...x,done:!x.done}:x))} style={{width:"1.1rem",height:"1.1rem",borderRadius:4,border:`2px solid ${g.done?"#8B5CF6":"rgba(255,255,255,.12)"}`,background:g.done?"#8B5CF6":"transparent",cursor:"pointer",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:".55rem",color:"#fff"}}>{g.done?"✓":""}</button><span style={{fontSize:".72rem",color:g.done?"#2a3040":"#94a3b8",textDecoration:g.done?"line-through":"none",flex:1}}>{g.label}</span><button onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))} style={{background:"none",border:"none",color:"rgba(255,255,255,.08)",cursor:"pointer",fontSize:".7rem"}}>✕</button></div>))}</>}
              {aGoals.length===0&&<div style={{fontSize:".68rem",color:"#1e293b",padding:".3rem 0"}}>ما فيش أهداف — ضيف!</div>}
            </div>
            {addGoalArea===area.id?(
              <div style={{background:"rgba(255,255,255,.03)",borderRadius:12,padding:".75rem .85rem"}}>
                <input value={gLabel} onChange={e=>setGL(e.target.value)} placeholder="اكتب الهدف..." autoFocus onKeyDown={e=>e.key==="Enter"&&doAdd()} style={{width:"100%",background:"transparent",border:"none",color:"#e2e8f0",fontSize:".78rem",marginBottom:".5rem",outline:"none",fontFamily:"Cairo,sans-serif"}}/>
                <div style={{display:"flex",gap:".35rem",marginBottom:".5rem"}}>
                  {["weekly","monthly"].map(s=>(<button key={s} onClick={()=>setGS(s)} style={{flex:1,padding:".28rem",borderRadius:8,cursor:"pointer",background:gScope===s?area.color+"20":"transparent",border:`1px solid ${gScope===s?area.color+"50":"rgba(255,255,255,.06)"}`,color:gScope===s?area.color:"#334155",fontSize:".62rem",fontWeight:700}}>{s==="weekly"?"أسبوعي":"شهري"}</button>))}
                </div>
                <div style={{display:"flex",gap:".4rem"}}>
                  <button onClick={doAdd} style={{flex:1,padding:".42rem",borderRadius:9,background:area.color+"20",border:`1px solid ${area.color}40`,color:area.color,fontSize:".7rem",fontWeight:700,cursor:"pointer"}}>إضافة</button>
                  <button onClick={()=>{setAGA(null);setGL("");}} style={{padding:".42rem .75rem",borderRadius:9,background:"transparent",border:"1px solid rgba(255,255,255,.06)",color:"#334155",fontSize:".7rem",cursor:"pointer"}}>إلغاء</button>
                </div>
              </div>
            ):(
              <button onClick={()=>{setAGA(area.id);setGS("weekly");}} style={{width:"100%",padding:".48rem",borderRadius:10,background:"transparent",border:`1px dashed ${area.color}35`,color:area.color,fontSize:".7rem",fontWeight:700,cursor:"pointer"}}>+ هدف</button>
            )}
          </GCard>
        );
      })}
    </div>
  );
}

// ── HABITS ─────────────────────────────────────────────────
function HabitsPage({ habits, setHabits, historyData }) {
  const [showAdd,setSA]=useState(false);
  const [newH,setNH]=useState({label:"",areaId:"career"});
  const last7=getLast7();
  const td=today();
  const streak=id=>{let s=0,d=new Date();while(s<365){const k=d.toISOString().split("T")[0];if((historyData[k]?.habits||{})[id]){s++;d.setDate(d.getDate()-1);}else break;}return s;};
  const weekRate=id=>{const done=last7.filter(d=>(historyData[d]?.habits||{})[id]).length;return pct(done,7);};
  const addH=()=>{if(!newH.label.trim())return;setHabits(p=>[...p,{id:uid(),...newH,active:true,createdAt:today()}]);setNH({label:"",areaId:"career"});setSA(false);};
  const grouped=AREAS.map(a=>({...a,list:habits.filter(h=>h.areaId===a.id&&h.active)})).filter(a=>a.list.length>0);
  return (
    <div style={{display:"flex",flexDirection:"column",gap:"1.1rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:".6rem",letterSpacing:".14em",color:"#1e2535",textTransform:"uppercase",fontWeight:700,marginBottom:".2rem"}}>متابعة العادات</div><div style={{fontSize:".75rem",color:"#2a3040"}}>{habits.filter(h=>h.active).length} عادة — آخر ٧ أيام</div></div>
        <button onClick={()=>setSA(!showAdd)} style={{padding:".48rem 1.1rem",borderRadius:999,background:"#F59E0B15",border:"1px solid #F59E0B40",color:"#F59E0B",fontSize:".75rem",fontWeight:700,cursor:"pointer"}}>+ عادة جديدة</button>
      </div>
      {showAdd&&(
        <GCard style={{padding:"1.2rem",maxWidth:500}}>
          <div style={{display:"flex",gap:".75rem",alignItems:"flex-end",flexWrap:"wrap"}}>
            <div style={{flex:"1 1 180px"}}><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>اسم العادة</div><input value={newH.label} onChange={e=>setNH(p=>({...p,label:e.target.value}))} placeholder="العادة الجديدة..." autoFocus onKeyDown={e=>e.key==="Enter"&&addH()} style={{width:"100%",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,color:"#e2e8f0",padding:".55rem .75rem",fontSize:".8rem",outline:"none",fontFamily:"Cairo,sans-serif"}}/></div>
            <div><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>المجال</div><div style={{display:"flex",flexWrap:"wrap",gap:".3rem"}}>{AREAS.map(a=>(<button key={a.id} onClick={()=>setNH(p=>({...p,areaId:a.id}))} style={{padding:".28rem .55rem",borderRadius:8,cursor:"pointer",background:newH.areaId===a.id?a.color+"20":"transparent",border:`1px solid ${newH.areaId===a.id?a.color+"60":"rgba(255,255,255,.06)"}`,color:newH.areaId===a.id?a.color:"#2a3040",fontSize:".65rem",fontWeight:700}}>{a.icon} {a.label}</button>))}</div></div>
            <div style={{display:"flex",gap:".4rem"}}><button onClick={addH} style={{padding:".55rem 1.1rem",borderRadius:10,background:"#F59E0B18",border:"1px solid #F59E0B40",color:"#F59E0B",fontSize:".78rem",fontWeight:700,cursor:"pointer"}}>إضافة</button><button onClick={()=>setSA(false)} style={{padding:".55rem .85rem",borderRadius:10,background:"transparent",border:"1px solid rgba(255,255,255,.06)",color:"#334155",fontSize:".78rem",cursor:"pointer"}}>إلغاء</button></div>
          </div>
        </GCard>
      )}
      <GCard style={{padding:"1.2rem 1.4rem"}}>
        <div style={{display:"grid",gridTemplateColumns:"220px 80px 80px repeat(7,1fr)",gap:".5rem",alignItems:"center",marginBottom:".75rem",paddingBottom:".65rem",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700}}>العادة</div>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700,textAlign:"center"}}>Streak</div>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700,textAlign:"center"}}>أسبوعي</div>
          {last7.map(d=>(<div key={d} style={{textAlign:"center",fontSize:".58rem",color:d===td?"#F59E0B":"#1e2535",fontWeight:d===td?700:400}}>{dayAr(d)}</div>))}
        </div>
        {grouped.map(area=>(
          <div key={area.id} style={{marginBottom:"1rem"}}>
            <div style={{display:"flex",alignItems:"center",gap:".4rem",marginBottom:".5rem"}}><span>{area.icon}</span><span style={{fontSize:".65rem",fontWeight:700,color:area.color}}>{area.label}</span></div>
            {area.list.map(h=>{
              const s=streak(h.id),r=weekRate(h.id);
              return (
                <div key={h.id} style={{display:"grid",gridTemplateColumns:"220px 80px 80px repeat(7,1fr)",gap:".5rem",alignItems:"center",marginBottom:".38rem"}}>
                  <div style={{display:"flex",alignItems:"center",gap:".55rem"}}><button onClick={()=>setHabits(p=>p.map(x=>x.id===h.id?{...x,active:false}:x))} style={{background:"none",border:"none",color:"rgba(255,255,255,.06)",cursor:"pointer",fontSize:".7rem",flexShrink:0}}>✕</button><span style={{fontSize:".78rem",color:"#94a3b8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{h.label}</span></div>
                  <div style={{textAlign:"center",fontSize:".72rem",color:s>0?"#F59E0B":"#1e293b",fontWeight:700}}>{s>0?`🔥${s}`:"-"}</div>
                  <div style={{textAlign:"center"}}><div style={{fontSize:".68rem",fontWeight:700,color:r>=70?"#10B981":r>=40?"#F59E0B":"#EF4444",fontFamily:"monospace",marginBottom:".15rem"}}>{r}%</div><MBar p={r} color={r>=70?"#10B981":r>=40?"#F59E0B":"#EF4444"} h={3}/></div>
                  {last7.map(d=>{const done=(historyData[d]?.habits||{})[h.id];const isT=d===td;return(<div key={d} style={{display:"flex",justifyContent:"center"}}><div style={{width:"1.6rem",height:"1.6rem",borderRadius:7,background:done?area.color+"cc":"rgba(255,255,255,.03)",border:`1px solid ${isT?area.color+"40":"rgba(255,255,255,.04)"}`,transition:"background .2s"}}/></div>);})}
                </div>
              );
            })}
          </div>
        ))}
        {habits.filter(h=>h.active).length===0&&(<div style={{textAlign:"center",padding:"3rem",color:"#1e2535"}}><div style={{fontSize:"2rem",marginBottom:".5rem"}}>🌱</div><div style={{fontSize:".8rem"}}>ابدأ بإضافة أول عادة</div></div>)}
      </GCard>
    </div>
  );
}

// ── TASKS ──────────────────────────────────────────────────
function TasksPage({ tasks, setTasks }) {
  const [showAdd,setSA]=useState(false);
  const [filter,setF]=useState("active");
  const [newT,setNT]=useState({label:"",areaId:"career",priority:"medium",dueDate:""});
  const td=today();
  const addT=()=>{if(!newT.label.trim())return;setTasks(p=>[...p,{id:uid(),...newT,done:false,createdAt:today()}]);setNT({label:"",areaId:"career",priority:"medium",dueDate:""});setSA(false);};
  const vis=tasks.filter(t=>{if(filter==="today")return !t.done&&(t.dueDate===td||!t.dueDate);if(filter==="done")return t.done;if(filter==="active")return !t.done;return t.areaId===filter&&!t.done;});
  const pC={high:"#EF4444",medium:"#F59E0B",low:"#10B981"};
  const pL={high:"عاجل",medium:"عادي",low:"مش عاجل"};
  const pending=tasks.filter(t=>!t.done).length;
  const doneT=tasks.filter(t=>t.done).length;
  const overdue=tasks.filter(t=>!t.done&&t.dueDate&&t.dueDate<td).length;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div style={{display:"flex",gap:"1.5rem",alignItems:"center"}}>
          <div><div style={{fontSize:".6rem",letterSpacing:".14em",color:"#1e2535",textTransform:"uppercase",fontWeight:700,marginBottom:".15rem"}}>المهام</div><div style={{fontSize:".72rem",color:"#2a3040"}}>{pending} باقية · {doneT} منجزة {overdue>0&&`· ⚠️ ${overdue} متأخرة`}</div></div>
          <div style={{display:"flex",gap:".35rem",flexWrap:"wrap"}}>
            {[{k:"active",l:"نشط"},{k:"today",l:"اليوم"},{k:"done",l:"منجز"},...AREAS.map(a=>({k:a.id,l:a.icon+" "+a.label}))].map(f=>(<button key={f.k} onClick={()=>setF(f.k)} style={{padding:".28rem .65rem",borderRadius:999,cursor:"pointer",background:filter===f.k?"rgba(255,255,255,.08)":"transparent",border:`1px solid ${filter===f.k?"rgba(255,255,255,.18)":"rgba(255,255,255,.06)"}`,color:filter===f.k?"#f1f5f9":"#2a3040",fontSize:".65rem",fontWeight:700,whiteSpace:"nowrap"}}>{f.l}</button>))}
          </div>
        </div>
        <button onClick={()=>setSA(!showAdd)} style={{padding:".48rem 1.1rem",borderRadius:999,background:"#10B98115",border:"1px solid #10B98140",color:"#10B981",fontSize:".75rem",fontWeight:700,cursor:"pointer"}}>+ مهمة جديدة</button>
      </div>
      {showAdd&&(
        <GCard style={{padding:"1.2rem"}}>
          <div style={{display:"flex",gap:".75rem",alignItems:"flex-end",flexWrap:"wrap"}}>
            <div style={{flex:"1 1 220px"}}><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>المهمة</div><input value={newT.label} onChange={e=>setNT(p=>({...p,label:e.target.value}))} placeholder="اكتب المهمة..." autoFocus onKeyDown={e=>e.key==="Enter"&&addT()} style={{width:"100%",background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,color:"#e2e8f0",padding:".55rem .75rem",fontSize:".8rem",outline:"none",fontFamily:"Cairo,sans-serif"}}/></div>
            <div><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>المجال</div><div style={{display:"flex",gap:".28rem"}}>{AREAS.map(a=>(<button key={a.id} onClick={()=>setNT(p=>({...p,areaId:a.id}))} style={{padding:".32rem .5rem",borderRadius:8,cursor:"pointer",background:newT.areaId===a.id?a.color+"20":"transparent",border:`1px solid ${newT.areaId===a.id?a.color+"60":"rgba(255,255,255,.06)"}`,color:newT.areaId===a.id?a.color:"#2a3040",fontSize:".7rem"}}>{a.icon}</button>))}</div></div>
            <div><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>الأولوية</div><div style={{display:"flex",gap:".3rem"}}>{["high","medium","low"].map(p=>(<button key={p} onClick={()=>setNT(x=>({...x,priority:p}))} style={{padding:".32rem .55rem",borderRadius:8,cursor:"pointer",background:newT.priority===p?pC[p]+"20":"transparent",border:`1px solid ${newT.priority===p?pC[p]+"60":"rgba(255,255,255,.06)"}`,color:newT.priority===p?pC[p]:"#2a3040",fontSize:".65rem",fontWeight:700}}>{pL[p]}</button>))}</div></div>
            <div><div style={{fontSize:".6rem",color:"#2a3040",fontWeight:700,marginBottom:".3rem"}}>الموعد</div><input type="date" value={newT.dueDate} onChange={e=>setNT(p=>({...p,dueDate:e.target.value}))} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",borderRadius:10,color:"#64748b",padding:".5rem .65rem",fontSize:".72rem",fontFamily:"Cairo,sans-serif",outline:"none"}}/></div>
            <div style={{display:"flex",gap:".4rem"}}><button onClick={addT} style={{padding:".55rem 1.1rem",borderRadius:10,background:"#10B98118",border:"1px solid #10B98140",color:"#10B981",fontSize:".78rem",fontWeight:700,cursor:"pointer"}}>إضافة</button><button onClick={()=>setSA(false)} style={{padding:".55rem .85rem",borderRadius:10,background:"transparent",border:"1px solid rgba(255,255,255,.06)",color:"#334155",fontSize:".78rem",cursor:"pointer"}}>إلغاء</button></div>
          </div>
        </GCard>
      )}
      <GCard style={{padding:"1.2rem 1.4rem"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr auto auto auto",gap:".75rem",alignItems:"center",paddingBottom:".6rem",borderBottom:"1px solid rgba(255,255,255,.05)",marginBottom:".75rem"}}>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700}}>المهمة</div>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700}}>المجال</div>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700}}>الأولوية</div>
          <div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700}}>الموعد</div>
        </div>
        {vis.map(t=>{const area=AREAS.find(a=>a.id===t.areaId);const od=t.dueDate&&t.dueDate<td&&!t.done;return(<div key={t.id} style={{display:"grid",gridTemplateColumns:"1fr auto auto auto",gap:".75rem",alignItems:"center",padding:".6rem .3rem",borderBottom:"1px solid rgba(255,255,255,.03)"}}><div style={{display:"flex",alignItems:"center",gap:".7rem"}}><button onClick={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,done:!x.done,doneDate:!x.done?td:null}:x))} style={{width:"1.3rem",height:"1.3rem",borderRadius:5,border:`2px solid ${t.done?"#10B981":(area?.color||"#334155")}`,background:t.done?"#10B981":"transparent",flexShrink:0,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:".6rem",color:"#fff"}}>{t.done?"✓":""}</button><span style={{fontSize:".8rem",color:t.done?"#334155":"#94a3b8",textDecoration:t.done?"line-through":"none"}}>{t.label}</span></div><Tag color={area?.color||"#334155"}>{area?.icon} {area?.label}</Tag><Tag color={pC[t.priority]}>{pL[t.priority]}</Tag><div style={{display:"flex",alignItems:"center",gap:".4rem"}}>{t.dueDate&&<Tag color={od?"#EF4444":"#334155"}>{od?"⚠️ ":""}{t.dueDate}</Tag>}<button onClick={()=>setTasks(p=>p.filter(x=>x.id!==t.id))} style={{background:"none",border:"none",color:"rgba(255,255,255,.06)",cursor:"pointer",fontSize:".75rem"}}>✕</button></div></div>);})}
        {vis.length===0&&<div style={{textAlign:"center",padding:"3rem",color:"#1e2535"}}><div style={{fontSize:"1.6rem",marginBottom:".5rem"}}>✓</div><div style={{fontSize:".8rem"}}>ما فيش مهام هنا</div></div>}
      </GCard>
    </div>
  );
}

// ── REVIEW ─────────────────────────────────────────────────
function ReviewPage({ habits, historyData, goals, tasks }) {
  const [scope,setScope]=useState("weekly");
  const last7=getLast7();
  const td=today();
  const totalH=habits.filter(h=>h.active).length;
  const doneW=last7.reduce((s,d)=>s+habits.filter(h=>h.active&&(historyData[d]?.habits||{})[h.id]).length,0);
  const overallP=pct(doneW,totalH*7);
  const moodTrend=last7.map(d=>({d,mood:historyData[d]?.mood||null,energy:historyData[d]?.energy||null}));
  const avgMood=+(moodTrend.filter(x=>x.mood).reduce((s,x)=>s+(x.mood||0),0)/(moodTrend.filter(x=>x.mood).length||1)).toFixed(1);
  const avgEnergy=+(moodTrend.filter(x=>x.energy).reduce((s,x)=>s+(x.energy||0),0)/(moodTrend.filter(x=>x.energy).length||1)).toFixed(1);
  const doneTasks=tasks.filter(t=>t.done&&t.doneDate&&last7.includes(t.doneDate)).length;
  const areaScores=AREAS.map(area=>{const aH=habits.filter(h=>h.active&&h.areaId===area.id);if(!aH.length)return{...area,score:0,days:last7.map(()=>0)};const days=last7.map(d=>pct(aH.filter(h=>(historyData[d]?.habits||{})[h.id]).length,aH.length));return{...area,score:Math.round(days.reduce((s,v)=>s+v,0)/7),days};});
  const sGoals=goals.filter(g=>g.scope===(scope==="weekly"?"weekly":"monthly"));
  const sD=sGoals.filter(g=>g.done).length;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:"1.1rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontSize:".6rem",letterSpacing:".14em",color:"#1e2535",textTransform:"uppercase",fontWeight:700,marginBottom:".2rem"}}>المراجعة</div><div style={{fontSize:".75rem",color:"#2a3040"}}>تحليل أدائك وتقدمك</div></div>
        <div style={{display:"flex",gap:".4rem"}}>{["weekly","monthly"].map(s=>(<button key={s} onClick={()=>setScope(s)} style={{padding:".35rem .85rem",borderRadius:999,cursor:"pointer",background:scope===s?"#8B5CF618":"transparent",border:`1px solid ${scope===s?"#8B5CF650":"rgba(255,255,255,.06)"}`,color:scope===s?"#8B5CF6":"#2a3040",fontSize:".68rem",fontWeight:700}}>{s==="weekly"?"أسبوعية":"شهرية"}</button>))}</div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:"1rem"}}>
        {[{l:"الأداء الكلي",v:`${overallP}%`,sub:overallP>70?"🏆 ممتاز":overallP>40?"✅ كويس":"💪 استمر",c:overallP>70?"#10B981":overallP>40?"#F59E0B":"#EF4444"},{l:"متوسط المزاج",v:avgMood,sub:"من ٥",c:MOODS.find(m=>m.v===Math.round(avgMood))?.c||"#64748b"},{l:"متوسط الطاقة",v:avgEnergy,sub:"من ٥",c:ENERGYS.find(e=>e.v===Math.round(avgEnergy))?.c||"#64748b"},{l:"مهام منجزة",v:doneTasks,sub:"الأسبوع",c:"#10B981"}].map(k=>(<GCard key={k.l} style={{padding:"1.3rem"}}><div style={{fontSize:".6rem",color:"#1e2535",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",marginBottom:".4rem"}}>{k.l}</div><div style={{fontSize:"2rem",fontWeight:900,color:k.c,fontFamily:"monospace",lineHeight:1,marginBottom:".3rem"}}>{k.v}</div><div style={{fontSize:".65rem",color:"#2a3040"}}>{k.sub}</div></GCard>))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.1rem"}}>
        <GCard style={{padding:"1.4rem"}}>
          <SLabel>مزاجك وطاقتك آخر ٧ أيام</SLabel>
          <div style={{display:"flex",gap:".5rem",alignItems:"flex-end",height:90}}>
            {moodTrend.map(({d,mood,energy})=>{const mC=MOODS.find(m=>m.v===mood)?.c;const eC=ENERGYS.find(e=>e.v===energy)?.c;const isT=d===td;return(<div key={d} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:".2rem"}}><div style={{width:"100%",display:"flex",gap:"2px",alignItems:"flex-end",height:72,justifyContent:"center"}}><div style={{width:"45%",borderRadius:4,background:mC?mC+"90":"rgba(255,255,255,.06)",height:mood?`${mood/5*60+8}px`:"8px",transition:"height .3s"}}/><div style={{width:"45%",borderRadius:4,background:eC?eC+"60":"rgba(255,255,255,.04)",height:energy?`${energy/5*60+8}px`:"8px",transition:"height .3s"}}/></div><span style={{fontSize:".55rem",color:isT?"#F59E0B":"#1e2535",fontWeight:isT?700:400}}>{dayAr(d)}</span></div>);})}
          </div>
          <div style={{display:"flex",gap:"1rem",marginTop:".6rem"}}><div style={{display:"flex",alignItems:"center",gap:".3rem"}}><div style={{width:"10px",height:"10px",borderRadius:3,background:"#EC4899aa"}}/><span style={{fontSize:".6rem",color:"#2a3040"}}>مزاج</span></div><div style={{display:"flex",alignItems:"center",gap:".3rem"}}><div style={{width:"10px",height:"10px",borderRadius:3,background:"#8B5CF660"}}/><span style={{fontSize:".6rem",color:"#2a3040"}}>طاقة</span></div></div>
        </GCard>
        <GCard style={{padding:"1.4rem"}}>
          <SLabel>الأداء بالمجال — الأسبوع</SLabel>
          <div style={{display:"flex",flexDirection:"column",gap:".65rem"}}>
            {areaScores.sort((a,b)=>b.score-a.score).map(area=>(<div key={area.id} style={{display:"flex",alignItems:"center",gap:".75rem"}}><span style={{fontSize:"1rem",flexShrink:0}}>{area.icon}</span><div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:".25rem"}}><span style={{fontSize:".72rem",color:"#64748b"}}>{area.label}</span><span style={{fontSize:".7rem",fontWeight:900,color:area.color,fontFamily:"monospace"}}>{area.score}%</span></div><MBar p={area.score} color={area.color} h={5}/></div><div style={{display:"flex",gap:"2px"}}>{area.days.map((v,i)=>(<div key={i} style={{width:"8px",height:"8px",borderRadius:2,background:v>0?area.color+"bb":"rgba(255,255,255,.05)"}}/>))}</div></div>))}
          </div>
        </GCard>
      </div>
      <GCard style={{padding:"1.4rem"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1rem"}}><SLabel>أهداف {scope==="weekly"?"الأسبوع":"الشهر"}</SLabel><span style={{fontSize:".68rem",color:"#2a3040",fontFamily:"monospace"}}>{sD}/{sGoals.length} منجز</span></div>
        {sGoals.length===0&&<div style={{fontSize:".75rem",color:"#1e293b",textAlign:"center",padding:"1.5rem"}}>ما فيش أهداف — روح تاب المجالات وضيف</div>}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:".5rem"}}>
          {sGoals.map(g=>{const area=AREAS.find(a=>a.id===g.areaId);return(<div key={g.id} style={{display:"flex",alignItems:"center",gap:".65rem",padding:".65rem .9rem",background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.05)",borderRadius:12}}><div style={{width:"1rem",height:"1rem",borderRadius:4,background:g.done?(area?.color||"#10B981"):"transparent",border:`2px solid ${g.done?(area?.color||"#10B981"):"rgba(255,255,255,.12)"}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:".55rem",color:"#fff"}}>{g.done?"✓":""}</div><span style={{flex:1,fontSize:".75rem",color:g.done?"#2a3040":"#94a3b8",textDecoration:g.done?"line-through":"none"}}>{g.label}</span>{area&&<span style={{fontSize:".8rem"}}>{area.icon}</span>}</div>);})}
        </div>
      </GCard>
      <GCard style={{padding:"1.4rem",background:"linear-gradient(135deg,rgba(139,92,246,.07),rgba(6,11,22,.5))"}}>
        <div style={{fontSize:".6rem",color:"#8B5CF6",fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",marginBottom:".5rem"}}>سؤال المراجعة</div>
        <div style={{fontSize:".88rem",color:"#64748b",lineHeight:1.7}}>
          {overallP>70?"أسبوع قوي 🏆 — إيه الحاجة اللي ساعدتك تنجز كتير؟ كيف تكررها الأسبوع الجاي؟":overallP>40?"أداء كويس — إيه الحاجة الواحدة اللي لو غيّرتها هتحسّن أسبوعك الجاي؟":"أسبوع صعب — مش مشكلة. إيه أصغر عادة واحدة تقدر تلتزم بيها الأسبوع الجاي؟"}
        </div>
      </GCard>
    </div>
  );
}

// ── ROOT ───────────────────────────────────────────────────
export default function LifeOS() {
  const [ready,setReady]=useState(false);
  const [page,setPage]=useState("today");
  const [habits,setHR]=useState([]);
  const [goals,setGR]=useState([]);
  const [tasks,setTR]=useState([]);
  const [history,setHist]=useState({});
  const [todayData,setTD]=useState({});
  const td=today();

  useEffect(()=>{
    const h=load("lo:habits",[]);
    const g=load("lo:goals",[]);
    const t=load("lo:tasks",[]);
    const hist=load("lo:history",{});
    let sH=h,sG=g;
    if(!h.length){sH=AREAS.flatMap(a=>a.defaultHabits.map(l=>({id:uid(),label:l,areaId:a.id,active:true,createdAt:td})));save("lo:habits",sH);}
    if(!g.length){sG=AREAS.flatMap(a=>a.defaultGoals.map(x=>({id:uid(),label:x.l,areaId:a.id,scope:x.s,done:false,createdAt:td})));save("lo:goals",sG);}
    setHR(sH);setGR(sG);setTR(t);setHist(hist);setTD(hist[td]||{});setReady(true);
  },[]);

  const setTodayData=upd=>{
    const next=typeof upd==="function"?upd(todayData):upd;
    setTD(next);
    const nh={...history,[td]:next};
    setHist(nh);
    save("lo:history",nh);
  };
  const setHabits=v=>{setHR(v);save("lo:habits",v);};
  const setGoals=v=>{setGR(v);save("lo:goals",v);};
  const setTasks=v=>{setTR(v);save("lo:tasks",v);};

  const hPct=pct(habits.filter(h=>h.active&&(todayData.habits||{})[h.id]).length,habits.filter(h=>h.active).length);
  const mood=MOODS.find(m=>m.v===todayData.mood);

  const NAV=[{id:"today",icon:"☀️",label:"اليوم"},{id:"areas",icon:"🌐",label:"المجالات"},{id:"habits",icon:"🔥",label:"العادات"},{id:"tasks",icon:"✓",label:"المهام"},{id:"review",icon:"📊",label:"المراجعة"}];

  if(!ready)return(<div style={{background:"#060610",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Cairo,sans-serif",direction:"rtl"}}><div style={{textAlign:"center",color:"#1e2535"}}><div style={{fontSize:"3rem",marginBottom:".7rem"}}>🌿</div><div>جاري التحميل...</div></div></div>);

  return (
    <div style={{display:"flex",height:"100vh",background:"#060610",color:"#e2e8f0",fontFamily:"Cairo,sans-serif",direction:"rtl",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.07);border-radius:4px}
        input,textarea,button{font-family:Cairo,sans-serif}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(.25)}
        .nb{transition:all .18s}.nb:hover{background:rgba(255,255,255,.05)!important}
        .fade{animation:fd .22s ease}
        @keyframes fd{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
      `}</style>

      {/* SIDEBAR */}
      <aside style={{width:220,flexShrink:0,background:"rgba(255,255,255,.02)",borderLeft:"1px solid rgba(255,255,255,.05)",display:"flex",flexDirection:"column",padding:"1.5rem .9rem",gap:".3rem"}}>
        <div style={{padding:".5rem .8rem 1.4rem"}}>
          <div style={{fontSize:".48rem",color:"rgba(255,255,255,.1)",fontFamily:"monospace",letterSpacing:".18em",textTransform:"uppercase",marginBottom:".2rem"}}>LIFE OS</div>
          <div style={{fontSize:"1.1rem",fontWeight:900,color:"#f1f5f9"}}>Dashboard</div>
        </div>
        {NAV.map(n=>{const active=page===n.id;return(<button key={n.id} className="nb" onClick={()=>setPage(n.id)} style={{display:"flex",alignItems:"center",gap:".75rem",padding:".7rem .9rem",borderRadius:12,cursor:"pointer",background:active?"rgba(255,255,255,.07)":"transparent",border:`1px solid ${active?"rgba(255,255,255,.1)":"transparent"}`,textAlign:"right",transition:"all .18s"}}><span style={{fontSize:"1rem",filter:active?"none":"grayscale(1) opacity(.35)"}}>{n.icon}</span><span style={{fontSize:".8rem",fontWeight:active?700:600,color:active?"#f1f5f9":"#2a3040"}}>{n.label}</span>{active&&<div style={{marginRight:"auto",width:4,height:4,borderRadius:"50%",background:"#F59E0B"}}/>}</button>);})}
        <div style={{marginTop:"auto",padding:".85rem .8rem",background:"rgba(255,255,255,.03)",borderRadius:14,border:"1px solid rgba(255,255,255,.05)"}}>
          <div style={{display:"flex",alignItems:"center",gap:".6rem",marginBottom:".6rem"}}>{mood?<span style={{fontSize:"1.2rem"}}>{mood.e}</span>:<span style={{fontSize:"1.2rem",opacity:.3}}>😐</span>}<div><div style={{fontSize:".6rem",color:"rgba(255,255,255,.15)",marginBottom:".05rem"}}>حالتك</div><div style={{fontSize:".72rem",fontWeight:700,color:mood?.c||"#2a3040"}}>{mood?.l||"مش مسجّل"}</div></div></div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:".3rem"}}><span style={{fontSize:".6rem",color:"rgba(255,255,255,.15)"}}>عادات اليوم</span><span style={{fontSize:".6rem",fontWeight:700,color:hPct===100?"#10B981":"#F59E0B",fontFamily:"monospace"}}>{hPct}%</span></div>
          <div style={{background:"rgba(255,255,255,.06)",borderRadius:999,height:3,overflow:"hidden"}}><div style={{width:`${hPct}%`,height:"100%",background:hPct===100?"#10B981":"#F59E0B",borderRadius:999,transition:"width .4s ease"}}/></div>
          <div style={{fontSize:".55rem",color:"rgba(255,255,255,.08)",marginTop:".5rem",fontFamily:"monospace"}}>{new Date().toLocaleDateString("ar-EG",{day:"numeric",month:"long"})}</div>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{flex:1,overflow:"auto",padding:"2rem 2.2rem"}}>
        <div style={{marginBottom:"1.5rem"}}>
          <div style={{fontSize:".58rem",color:"rgba(255,255,255,.12)",fontFamily:"monospace",letterSpacing:".15em",textTransform:"uppercase",marginBottom:".25rem"}}>{NAV.find(n=>n.id===page)?.icon} {page.toUpperCase()}</div>
          <div style={{fontSize:"1.5rem",fontWeight:900,color:"#f1f5f9"}}>{NAV.find(n=>n.id===page)?.label}</div>
        </div>
        <div className="fade" key={page}>
          {page==="today"  &&<TodayPage  td={td} todayData={todayData} setTodayData={setTodayData} habits={habits} tasks={tasks} setTasks={setTasks}/>}
          {page==="areas"  &&<AreasPage  goals={goals} setGoals={setGoals} habits={habits} historyData={history}/>}
          {page==="habits" &&<HabitsPage habits={habits} setHabits={setHabits} historyData={history}/>}
          {page==="tasks"  &&<TasksPage  tasks={tasks} setTasks={setTasks}/>}
          {page==="review" &&<ReviewPage habits={habits} historyData={history} goals={goals} tasks={tasks}/>}
        </div>
      </main>
    </div>
  );
}
