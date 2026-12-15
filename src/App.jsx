import React, { useEffect, useMemo, useState } from 'react'
import {
  Home, CheckSquare, Code2, BookOpen, ClipboardList, Rocket, Heart,
  CalendarDays, Plus, Search, Bell, Cloud, Sparkles, Clock3, Droplets,
  Moon, Sun, ChevronRight, Trash2, Pencil, X, Download, Upload, Menu,
  CircleCheck, Target, Coffee, Github, ExternalLink, Play, Pause, RotateCcw
} from 'lucide-react'

const STORE = 'rajis-universe-v1'
const initial = {
  tasks: [],
  assignments: [],
  problems: [],
  lessons: [],
  projects: [],
  habits: { water: 0, breakfast: false, lunch: false, dinner: false, movement: false, skincare: false },
  waterGoal: 8,
  focusSeconds: 25 * 60,
  focusCategory: 'DSA',
}
const today = () => new Date().toISOString().slice(0, 10)
const uid = () => Math.random().toString(36).slice(2, 10)
const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
const schedule = {
  Monday: 'Java Full Stack', Tuesday: 'MERN Stack', Wednesday: 'Java Full Stack',
  Thursday: 'MERN Stack', Friday: 'Java Full Stack', Saturday: 'MERN + Projects',
  Sunday: 'Revision + Projects'
}
const quoteList = [
  'Small steps still move you forward. ☁️',
  'You are allowed to grow at your own pace. 🦋',
  'Build a life you are excited to wake up to.',
  'Consistency is a quiet kind of magic. ✨',
  'Dream softly. Work steadily. Rest well.'
]

function loadData() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(STORE) || '{}') } }
  catch { return initial }
}
function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>
}
function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()}>
    <div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>
    {children}
  </div></div>
}
function Empty({ text }) { return <div className="empty"><Cloud size={25}/><span>{text}</span></div> }

export default function App() {
  const [data, setData] = useState(loadData)
  const [page, setPage] = useState('Home')
  const [mobileNav, setMobileNav] = useState(false)
  const [modal, setModal] = useState(null)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [seconds, setSeconds] = useState(25 * 60)
  const [timerOn, setTimerOn] = useState(false)
  const [timerMode, setTimerMode] = useState('Focus')

  useEffect(() => { localStorage.setItem(STORE, JSON.stringify(data)) }, [data])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    if (!timerOn) return
    const t = setInterval(() => setSeconds(s => {
      if (s <= 1) { setTimerOn(false); setToast(`${timerMode} session complete! Take a little break 🌷`); return 0 }
      return s - 1
    }), 1000)
    return () => clearInterval(t)
  }, [timerOn, timerMode])

  const update = (key, value) => setData(d => ({ ...d, [key]: value }))
  const addItem = (key, item) => update(key, [...data[key], { id: uid(), createdAt: today(), ...item }])
  const patchItem = (key, id, patch) => update(key, data[key].map(x => x.id === id ? { ...x, ...patch } : x))
  const removeItem = (key, id) => update(key, data[key].filter(x => x.id !== id))
  const doneTasks = data.tasks.filter(t => t.done).length
  const todayTasks = data.tasks.filter(t => !t.date || t.date === today())
  const progress = todayTasks.length ? Math.round(todayTasks.filter(t => t.done).length / todayTasks.length * 100) : 0
  const nav = [
    ['Home', Home], ['My Tasks', CheckSquare], ['DSA Tracker', Code2],
    ['Development', BookOpen], ['Assignments', ClipboardList], ['Projects', Rocket],
    ['Self-care', Heart], ['Focus Room', Clock3]
  ]
  const filteredTasks = data.tasks.filter(t => `${t.title} ${t.category}`.toLowerCase().includes(query.toLowerCase()))
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'rajis-universe-backup.json'; a.click()
    URL.revokeObjectURL(a.href); setToast('Your backup is ready 💙')
  }
  const importData = e => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = () => { try { setData({ ...initial, ...JSON.parse(reader.result) }); setToast('Backup imported successfully!') } catch { setToast('That file could not be imported.') } }
    reader.readAsText(file)
  }

  const navClick = name => { setPage(name); setMobileNav(false); setQuery('') }
  const openTask = item => setModal({ type: 'task', item })
  const submitTask = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    const item = { title: f.get('title'), category: f.get('category'), date: f.get('date'), priority: f.get('priority'), done: false }
    if (modal.item) patchItem('tasks', modal.item.id, item); else addItem('tasks', item)
    setModal(null); setToast('Task saved to your universe ✨')
  }
  const addAssignment = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    addItem('assignments', { title: f.get('title'), subject: f.get('subject'), deadline: f.get('deadline'), priority: f.get('priority'), status: 'Pending' })
    setModal(null); setToast('Assignment added 📚')
  }
  const addProblem = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    addItem('problems', { title: f.get('title'), topic: f.get('topic'), difficulty: f.get('difficulty'), status: 'Not Started', link: f.get('link') })
    setModal(null); setToast('DSA problem added 💻')
  }
  const addLesson = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    addItem('lessons', { title: f.get('title'), track: f.get('track'), link: f.get('link'), practiced: false, watched: false })
    setModal(null); setToast('Learning item added 📖')
  }
  const addProject = e => {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    addItem('projects', { title: f.get('title'), stack: f.get('stack'), github: f.get('github'), next: f.get('next'), progress: 0 })
    setModal(null); setToast('Project added 🚀')
  }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'show' : ''}`}>
      <div className="brand">
        <div className="brand-mark">🦋</div>
        <div><strong>Raji's Universe</strong><small>dream · plan · grow</small></div>
        <button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X size={18}/></button>
      </div>
      <div className="nav-label">YOUR LITTLE SPACE</div>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => navClick(name)}><Icon size={18}/><span>{name}</span>{name === 'Assignments' && data.assignments.filter(a => a.status !== 'Submitted').length > 0 && <i>{data.assignments.filter(a => a.status !== 'Submitted').length}</i>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="sidebar-note"><Sparkles size={16}/><p>One little step at a time. You're doing better than you think.</p></div>
        <button className="nav-item" onClick={exportData}><Download size={17}/> Export backup</button>
        <label className="nav-item import-btn"><Upload size={17}/> Import backup<input type="file" accept="application/json" onChange={importData}/></label>
      </div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main">
      <header className="topbar">
        <button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button>
        <div className="breadcrumb">My Universe <ChevronRight size={14}/> <b>{page}</b></div>
        <div className="top-actions"><span className="date-pill"><CalendarDays size={15}/> {new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span><button className="icon-btn" title="Notifications" onClick={() => setToast('You are all caught up for now 💙')}><Bell size={18}/></button><div className="avatar">R</div></div>
      </header>
      <div className="content">
        {page === 'Home' && <HomePage data={data} todayTasks={todayTasks} progress={progress} doneTasks={doneTasks} onNavigate={navClick} onAdd={() => setModal({type:'task'})} onToggle={(id, done) => patchItem('tasks',id,{done})} />}
        {page === 'My Tasks' && <section><PageHeading eyebrow="A little progress every day" title="My Tasks ☁️" desc="Keep your day gentle, focused and achievable." action={<button className="primary-btn" onClick={() => setModal({type:'task'})}><Plus size={17}/> Add task</button>}/><div className="toolbar"><div className="searchbox"><Search size={16}/><input placeholder="Search your tasks..." value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="muted">{filteredTasks.length} tasks</span></div><div className="card list-card">{filteredTasks.length ? filteredTasks.map(t=><TaskRow key={t.id} item={t} onToggle={v=>patchItem('tasks',t.id,{done:v})} onEdit={()=>openTask(t)} onDelete={()=>removeItem('tasks',t.id)}/>) : <Empty text="No tasks yet. Add your first little win!"/>}</div></section>}
        {page === 'DSA Tracker' && <section><PageHeading eyebrow="Apna College DSA Sheet" title="DSA Garden 💻" desc="Track problems, approaches and revisions. Your daily target: 3.5 hours." action={<button className="primary-btn" onClick={()=>setModal({type:'problem'})}><Plus size={17}/> Add problem</button>}/><StatsRow items={[[data.problems.length,'Problems added'],[data.problems.filter(p=>p.status==='Solved').length,'Solved'],[data.problems.filter(p=>p.status==='Needs Revision').length,'Need revision']]}/><div className="card list-card">{data.problems.length ? data.problems.map(p=><div className="data-row" key={p.id}><div className="row-icon blue"><Code2 size={18}/></div><div className="row-main"><b>{p.title}</b><small>{p.topic || 'General'} · {p.difficulty}</small>{p.link && <a href={p.link} target="_blank" rel="noreferrer">Open problem <ExternalLink size={12}/></a>}</div><select value={p.status} onChange={e=>patchItem('problems',p.id,{status:e.target.value})}><option>Not Started</option><option>In Progress</option><option>Solved</option><option>Needs Revision</option></select><button className="icon-btn danger" onClick={()=>removeItem('problems',p.id)}><Trash2 size={16}/></button></div>) : <Empty text="Your DSA garden is waiting for its first problem 🌱"/>}</div></section>}
        {page === 'Development' && <section><PageHeading eyebrow="Learn · practise · build" title="Development Studio 📚" desc={`Today's suggested focus: ${schedule[dayName] || 'Java Full Stack'}. Alternate Java and MERN throughout the week.`} action={<button className="primary-btn" onClick={()=>setModal({type:'lesson'})}><Plus size={17}/> Add lesson</button>}/><div className="two-cards"><div className="track-card java"><span className="track-icon">☁️</span><h3>Java Full Stack</h3><p>Coder Army · YouTube</p><b>Monday · Wednesday · Friday</b><a href="https://www.youtube.com/@CoderArmy" target="_blank" rel="noreferrer">Open channel <ExternalLink size={13}/></a></div><div className="track-card mern"><span className="track-icon">🦋</span><h3>MERN Stack</h3><p>Apna College · YouTube</p><b>Tuesday · Thursday · Saturday</b><a href="https://www.youtube.com/@ApnaCollegeOfficial" target="_blank" rel="noreferrer">Open channel <ExternalLink size={13}/></a></div></div><div className="card list-card"><div className="card-title"><h3>My learning queue</h3><span className="muted">{data.lessons.length} items</span></div>{data.lessons.length ? data.lessons.map(l=><div className="data-row" key={l.id}><div className="row-icon lilac"><BookOpen size={18}/></div><div className="row-main"><b>{l.title}</b><small>{l.track}</small>{l.link && <a href={l.link} target="_blank" rel="noreferrer">Open resource <ExternalLink size={12}/></a>}</div><label className="mini-check"><input type="checkbox" checked={l.watched} onChange={e=>patchItem('lessons',l.id,{watched:e.target.checked})}/> Watched</label><label className="mini-check"><input type="checkbox" checked={l.practiced} onChange={e=>patchItem('lessons',l.id,{practiced:e.target.checked})}/> Practised</label><button className="icon-btn danger" onClick={()=>removeItem('lessons',l.id)}><Trash2 size={16}/></button></div>) : <Empty text="Add a video or topic you're learning next."/>}</div></section>}
        {page === 'Assignments' && <section><PageHeading eyebrow="College life, organised" title="Assignments 📚" desc="Capture every class assignment and its deadline. Finish these before development time." action={<button className="primary-btn" onClick={()=>setModal({type:'assignment'})}><Plus size={17}/> Add assignment</button>}/><StatsRow items={[[data.assignments.filter(a=>a.status!=='Submitted').length,'Pending'],[data.assignments.filter(a=>a.status==='Submitted').length,'Submitted'],[data.assignments.filter(a=>a.deadline && a.deadline < today() && a.status!=='Submitted').length,'Overdue']]}/><div className="card list-card">{data.assignments.length ? data.assignments.map(a=><div className="data-row" key={a.id}><div className="row-icon peach"><ClipboardList size={18}/></div><div className="row-main"><b>{a.title}</b><small>{a.subject || 'No subject'} · Due {a.deadline || 'No date'} · {a.priority}</small></div><select value={a.status} onChange={e=>patchItem('assignments',a.id,{status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Completed</option><option>Submitted</option></select><button className="icon-btn danger" onClick={()=>removeItem('assignments',a.id)}><Trash2 size={16}/></button></div>) : <Empty text="No assignments added yet. Add today's class work here."/>}</div></section>}
        {page === 'Projects' && <section><PageHeading eyebrow="Turn ideas into something real" title="Project Atelier 🚀" desc="Keep your portfolio moving, one feature at a time." action={<button className="primary-btn" onClick={()=>setModal({type:'project'})}><Plus size={17}/> Add project</button>}/><div className="project-grid">{data.projects.length ? data.projects.map(p=><div className="card project-card" key={p.id}><div className="project-top"><span className="row-icon lilac"><Rocket size={18}/></span><button className="icon-btn danger" onClick={()=>removeItem('projects',p.id)}><Trash2 size={16}/></button></div><h3>{p.title}</h3><p>{p.stack || 'Technology stack not added'}</p><div className="progress-line"><span style={{width:`${p.progress}%`}}/></div><div className="progress-meta"><span>{p.progress}% complete</span><input aria-label="Project progress" type="range" min="0" max="100" value={p.progress} onChange={e=>patchItem('projects',p.id,{progress:Number(e.target.value)})}/></div><small>Next: {p.next || 'Add your next milestone'}</small>{p.github && <a href={p.github} target="_blank" rel="noreferrer"><Github size={14}/> GitHub</a>}</div>) : <Empty text="Your next big idea belongs here ✨"/>}</div></section>}
        {page === 'Self-care' && <section><PageHeading eyebrow="Your wellbeing matters too" title="Soft Life Corner 🪻" desc="Care for the person behind all those goals."/><div className="care-grid"><div className="card water-card"><div className="card-title"><div><span className="eyebrow">HYDRATION</span><h3>Water garden 💧</h3></div><Droplets color="#5C9BCB"/></div><div className="water-number">{data.habits.water}<small> / {data.waterGoal} glasses</small></div><div className="progress-line"><span style={{width:`${Math.min(100,data.habits.water/data.waterGoal*100)}%`}}/></div><div className="water-actions"><button className="secondary-btn" onClick={()=>update('habits',{...data.habits,water:Math.max(0,data.habits.water-1)})}>−</button><button className="primary-btn" onClick={()=>update('habits',{...data.habits,water:data.habits.water+1})}>+ Add a glass</button><button className="secondary-btn" onClick={()=>update('habits',{...data.habits,water:0})}>Reset</button></div><Field label="Daily goal (glasses)"><input type="number" min="1" max="20" value={data.waterGoal} onChange={e=>update('waterGoal',Number(e.target.value))}/></Field></div><div className="card habit-card"><span className="eyebrow">DAILY CHECK-IN</span><h3>Little care rituals 🌷</h3>{[['breakfast','Had breakfast','🥣'],['lunch','Had lunch','🍓'],['dinner','Had dinner','🍲'],['movement','Moved / stretched','🧘'],['skincare','Skincare','🫧']].map(([k,label,emoji])=><label className="habit-row" key={k}><span>{emoji} {label}</span><input type="checkbox" checked={!!data.habits[k]} onChange={e=>update('habits',{...data.habits,[k]:e.target.checked})}/></label>)}</div></div><div className="soft-note"><Moon size={18}/> Be gentle with yourself. Rest is part of the plan, not a reward you have to earn.</div></section>}
        {page === 'Focus Room' && <section><PageHeading eyebrow="One thing at a time" title="Focus Room ☁️" desc="Choose a focus session, put distractions aside and begin."/><div className="focus-card"><div className="focus-orbit">✦</div><span className="eyebrow">{timerMode} SESSION</span><div className="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</div><div className="timer-modes"><button className={timerMode==='Focus'?'selected':''} onClick={()=>{setTimerMode('Focus');setTimerOn(false);setSeconds(25*60)}}>25 min focus</button><button className={timerMode==='Break'?'selected':''} onClick={()=>{setTimerMode('Break');setTimerOn(false);setSeconds(5*60)}}>5 min break</button><button className={timerMode==='Deep Work'?'selected':''} onClick={()=>{setTimerMode('Deep Work');setTimerOn(false);setSeconds(50*60)}}>50 min deep work</button></div><div className="focus-controls"><button className="primary-btn" onClick={()=>setTimerOn(!timerOn)}>{timerOn?<Pause size={17}/>:<Play size={17}/>} {timerOn?'Pause':'Start focus'}</button><button className="secondary-btn" onClick={()=>{setTimerOn(false);setSeconds(timerMode==='Break'?5*60:timerMode==='Deep Work'?50*60:25*60)}}><RotateCcw size={17}/> Reset</button></div><p>Little by little, a little becomes a lot. 🦋</p></div></section>}
      </div>
      <footer>Made with a little sparkle for Raji's Universe <span>♡</span></footer>
    </main>
    {modal && <Modal title={modal.type==='task'?(modal.item?'Edit task':'Add a little task'):modal.type==='assignment'?'Add class assignment':modal.type==='problem'?'Add DSA problem':modal.type==='lesson'?'Add learning item':'Add a project'} onClose={()=>setModal(null)}>
      {modal.type==='task' && <form onSubmit={submitTask}><Field label="Task name"><input name="title" required defaultValue={modal.item?.title}/></Field><div className="form-grid"><Field label="Category"><select name="category" defaultValue={modal.item?.category||'DSA'}><option>DSA</option><option>Java</option><option>MERN</option><option>Assignment</option><option>Project</option><option>Health</option><option>Personal</option></select></Field><Field label="Priority"><select name="priority" defaultValue={modal.item?.priority||'Medium'}><option>Low</option><option>Medium</option><option>High</option></select></Field></div><Field label="Date"><input type="date" name="date" defaultValue={modal.item?.date||today()}/></Field><button className="primary-btn full">Save task</button></form>}
      {modal.type==='assignment' && <form onSubmit={addAssignment}><Field label="Assignment name"><input name="title" required placeholder="e.g. DBMS worksheet"/></Field><Field label="Subject"><input name="subject" placeholder="Subject name"/></Field><div className="form-grid"><Field label="Deadline"><input type="date" name="deadline"/></Field><Field label="Priority"><select name="priority"><option>Medium</option><option>High</option><option>Low</option></select></Field></div><button className="primary-btn full">Save assignment</button></form>}
      {modal.type==='problem' && <form onSubmit={addProblem}><Field label="Problem name"><input name="title" required placeholder="e.g. Two Sum"/></Field><div className="form-grid"><Field label="Topic"><input name="topic" placeholder="Arrays"/></Field><Field label="Difficulty"><select name="difficulty"><option>Easy</option><option>Medium</option><option>Hard</option></select></Field></div><Field label="Problem URL (optional)"><input name="link" type="url" placeholder="https://..."/></Field><button className="primary-btn full">Add problem</button></form>}
      {modal.type==='lesson' && <form onSubmit={addLesson}><Field label="Lesson / topic"><input name="title" required placeholder="e.g. Spring Boot REST API"/></Field><Field label="Learning track"><select name="track"><option>Java Full Stack · Coder Army</option><option>MERN Stack · Apna College</option></select></Field><Field label="Video / resource URL"><input name="link" type="url" placeholder="https://..."/></Field><button className="primary-btn full">Add to learning queue</button></form>}
      {modal.type==='project' && <form onSubmit={addProject}><Field label="Project name"><input name="title" required placeholder="e.g. Smart Health Band"/></Field><Field label="Tech stack"><input name="stack" placeholder="React, Java, Spring Boot..."/></Field><Field label="GitHub URL"><input name="github" type="url" placeholder="https://github.com/..."/></Field><Field label="Next milestone"><input name="next" placeholder="Build authentication"/></Field><button className="primary-btn full">Create project</button></form>}
    </Modal>}
    {toast && <div className="toast"><Sparkles size={16}/>{toast}</div>}
  </div>
}

function PageHeading({eyebrow,title,desc,action}) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{desc}</p></div>{action}</div>
}
function StatsRow({items}) {
  return <div className="stats-row">{items.map(([n,l])=><div className="card stat" key={l}><b>{n}</b><span>{l}</span></div>)}</div>
}
function TaskRow({item,onToggle,onEdit,onDelete}) {
  return <div className={`task-row ${item.done?'is-done':''}`}><input type="checkbox" checked={item.done} onChange={e=>onToggle(e.target.checked)}/><div className="row-main"><b>{item.title}</b><small>{item.category} · {item.date || 'No date'} · {item.priority}</small></div><button className="icon-btn" onClick={onEdit}><Pencil size={15}/></button><button className="icon-btn danger" onClick={onDelete}><Trash2 size={15}/></button></div>
}
function HomePage({data,todayTasks,progress,doneTasks,onNavigate,onAdd,onToggle}) {
  const quote = quoteList[new Date().getDate()%quoteList.length]
  const pending = data.assignments.filter(a=>a.status!=='Submitted')
  return <section>
    <div className="hero">
      <div className="hero-copy"><span className="eyebrow">YOUR LITTLE CORNER OF THE WORLD</span><h1>Welcome back, Raji! <span>☁️</span></h1><p>A new day, a new chance to move closer to your dreams.</p><div className="quote">“{quote}”</div><div className="hero-date"><Sun size={15}/> {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div></div>
      <div className="hero-art"><div className="moon">☾</div><div className="butterfly">🦋</div><div className="cloud cloud-a"/><div className="cloud cloud-b"/><div className="star s1">✦</div><div className="star s2">✧</div><div className="hero-orbit">✧</div></div>
    </div>
    <div className="section-title"><div><span className="eyebrow">A GENTLE PLAN FOR TODAY</span><h2>Your daily overview</h2></div><button className="text-btn" onClick={()=>onNavigate('My Tasks')}>View all tasks <ChevronRight size={15}/></button></div>
    <div className="overview-grid">
      <div className="card overview-card"><div className="overview-top"><span className="row-icon blue"><Target size={18}/></span><span className="muted">Today's tasks</span></div><div className="big-number">{doneTasks}<small> / {todayTasks.length}</small></div><div className="progress-line"><span style={{width:`${progress}%`}}/></div><small className="muted">{progress}% of your tasks completed</small></div>
      <div className="card overview-card"><div className="overview-top"><span className="row-icon lilac"><Code2 size={18}/></span><span className="muted">DSA garden</span></div><div className="big-number">{data.problems.filter(p=>p.status==='Solved').length}<small> solved</small></div><small className="muted">Daily focus target: 3.5 hours</small><button className="card-link" onClick={()=>onNavigate('DSA Tracker')}>Open DSA tracker <ChevronRight size={14}/></button></div>
      <div className="card overview-card"><div className="overview-top"><span className="row-icon peach"><ClipboardList size={18}/></span><span className="muted">Assignments</span></div><div className="big-number">{pending.length}<small> pending</small></div><small className="muted">Keep deadlines in sight</small><button className="card-link" onClick={()=>onNavigate('Assignments')}>View assignments <ChevronRight size={14}/></button></div>
      <div className="card overview-card"><div className="overview-top"><span className="row-icon mint"><BookOpen size={18}/></span><span className="muted">Today's learning</span></div><div className="big-number">{schedule[dayName] || 'Java'}</div><small className="muted">Alternating Java & MERN plan</small><button className="card-link" onClick={()=>onNavigate('Development')}>Open learning studio <ChevronRight size={14}/></button></div>
    </div>
    <div className="home-bottom">
      <div className="card today-card"><div className="card-title"><div><span className="eyebrow">YOUR CHECKLIST</span><h3>Little wins for today</h3></div><button className="icon-btn" onClick={onAdd}><Plus size={18}/></button></div>{todayTasks.length ? todayTasks.slice(0,5).map(t=><TaskRow key={t.id} item={t} onToggle={v=>onToggle(t.id,v)} onEdit={()=>{}} onDelete={()=>{}}/>) : <Empty text="Add your first task to get started."/>}<button className="card-link" onClick={()=>onNavigate('My Tasks')}>Manage all tasks <ChevronRight size={14}/></button></div>
      <div className="right-stack"><div className="card schedule-card"><span className="eyebrow">TODAY'S RHYTHM</span><h3>{schedule[dayName] || 'Your learning day'}</h3><p>College · 9:00 AM – 6:00 PM</p><div className="schedule-line"><span>Morning</span><b>DSA focus</b></div><div className="schedule-line"><span>After college</span><b>Assignments first</b></div><div className="schedule-line"><span>Then</span><b>{schedule[dayName] || 'Development'}</b></div></div><div className="card self-note"><Heart size={19}/><h3>A note to yourself</h3><p>Your worth is not measured by today's checklist. Eat well, breathe and make room for joy. 💙</p><button className="card-link" onClick={()=>onNavigate('Self-care')}>Visit soft life corner <ChevronRight size={14}/></button></div></div>
    </div>
  </section>
}