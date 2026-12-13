import { useEffect, useMemo, useState } from "react";

const TASKS = [
  { id: "counter", number: "01", title: "Counter Studio", subtitle: "Events + useState", description: "Change values through clicks and observe React re-render the interface.", concepts: ["onClick", "useState", "Functional updates"] },
  { id: "login", number: "02", title: "Login / Logout", subtitle: "Conditional rendering", description: "Switch between a sign-in view and a dashboard using state.", concepts: ["Forms", "Conditions", "Multiple state values"] },
  { id: "employees", number: "03", title: "Employee Manager", subtitle: "Connected CRUD", description: "Create, search, filter and delete employee records stored in SQLite.", concepts: ["Forms", "map()", "filter()", "API + database"] },
  { id: "tabs", number: "04", title: "Dashboard Tabs", subtitle: "Props + components", description: "Use a parent component to control the content shown by child panels.", concepts: ["useState", "Props", "Parent-child communication"] },
  { id: "password", number: "05", title: "Password Studio", subtitle: "Live input state", description: "Inspect password strength and toggle visibility as you type.", concepts: ["onChange", "Conditions", "Derived values"] },
  { id: "characters", number: "06", title: "Character Analyzer", subtitle: "Controlled textarea", description: "Calculate characters, words, lines and reading time instantly.", concepts: ["Controlled input", "String methods", "Live calculations"] },
  { id: "clock", number: "07", title: "Digital Clock", subtitle: "useEffect + cleanup", description: "Create a live clock with an interval and clean it up correctly.", concepts: ["useEffect", "setInterval", "Cleanup"] }
];

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function App() {
  const [active, setActive] = useState("home");
  const [completed, setCompleted] = useState([]);
  const [apiStatus, setApiStatus] = useState("checking");
  const [toast, setToast] = useState("");
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    let alive = true;
    Promise.all([api("/api/health"), api("/api/progress")])
      .then(([health, progress]) => {
        if (!alive) return;
        setApiStatus(health.database === "connected" ? "connected" : "warning");
        setCompleted(progress.completed || []);
      })
      .catch(() => alive && setApiStatus("offline"));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentTask = TASKS.find(task => task.id === active);
  const progressPercent = Math.round((completed.length / TASKS.length) * 100);

  async function toggleComplete(taskId) {
    const nextValue = !completed.includes(taskId);
    setCompleted(old => nextValue ? [...old, taskId] : old.filter(id => id !== taskId));
    try {
      await api(`/api/progress/${taskId}`, {
        method: "PUT",
        body: JSON.stringify({ completed: nextValue })
      });
      setToast(nextValue ? "Progress saved to SQLite." : "Completion status updated.");
    } catch (error) {
      setCompleted(old => nextValue ? old.filter(id => id !== taskId) : [...old, taskId]);
      setToast(error.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setActive("home")}>
          <span className="brand-mark">R</span>
          <span><b>REACT LAB</b><small>DAY 02 · LEARNING STUDIO</small></span>
        </button>
        <div className="nav-caption">WORKSPACE</div>
        <button className={`nav-link ${active === "home" ? "selected" : ""}`} onClick={() => setActive("home")}>
          <span className="nav-icon">⌂</span> Overview
        </button>
        <div className="nav-caption task-caption">PRACTICAL TASKS</div>
        <nav className="task-nav">
          {TASKS.map(task => (
            <button key={task.id} className={`nav-link ${active === task.id ? "selected" : ""}`} onClick={() => setActive(task.id)}>
              <span className="nav-number">{task.number}</span><span className="nav-title">{task.title}</span>
              {completed.includes(task.id) && <span className="tick">✓</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-progress">
            <div className="mini-progress-top"><span>YOUR PROGRESS</span><b>{completed.length}/7</b></div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${progressPercent}%` }} /></div>
            <small>Progress is saved in the project database.</small>
          </div>
          <div className="api-indicator">
            <span className={`status-dot ${apiStatus}`} />
            <span>{apiStatus === "connected" ? "Backend + SQLite connected" : apiStatus === "checking" ? "Connecting to backend…" : "Backend connection unavailable"}</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">React Lab <span>/</span> <b>{currentTask?.title || "Overview"}</b></div>
          <div className="topbar-actions">
            <span className="day-pill">DAY 02 <i>•</i> HOOKS & EVENTS</span>
            <button className="theme-button" onClick={() => setTheme(value => value === "dark" ? "light" : "dark")} title="Toggle theme">{theme === "dark" ? "☼" : "☾"}</button>
          </div>
        </header>

        <div className="page-content">
          {currentTask ? (
            <TaskView
              task={currentTask}
              completed={completed.includes(currentTask.id)}
              onToggleComplete={() => toggleComplete(currentTask.id)}
              onNavigate={setActive}
              apiStatus={apiStatus}
            />
          ) : (
            <Home
              completed={completed}
              progressPercent={progressPercent}
              onOpen={setActive}
              apiStatus={apiStatus}
            />
          )}
        </div>
      </main>
      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  );
}

function Home({ completed, progressPercent, onOpen, apiStatus }) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> INTERACTIVE FULL-STACK LEARNING</div>
          <h1>Understand React.<br /><em>Build with confidence.</em></h1>
          <p>Seven practical applications connected through one learning workspace. Learn each concept by interacting with a working feature—not by memorising isolated code.</p>
          <button className="primary-button" onClick={() => onOpen("counter")}>Start Day 02 <span>↗</span></button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="hero-core"><span>R</span><small>REACT</small></div>
          <div className="orbit-label label-one">useState</div><div className="orbit-label label-two">useEffect</div><div className="orbit-label label-three">Events</div>
        </div>
        <div className="hero-footer"><span>01 — 07</span><span>LEARN BY BUILDING</span><span>2026 · REACT FUNDAMENTALS</span></div>
      </section>

      <section className="stats-row">
        <StatCard label="PRACTICALS" value="07" detail="Hands-on applications" />
        <StatCard label="CORE CONCEPTS" value="08+" detail="Hooks, events and props" />
        <StatCard label="COMPLETED" value={`${completed.length}/7`} detail="Saved in SQLite database" />
        <StatCard label="PROGRESS" value={`${progressPercent}%`} detail="Your learning journey" />
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><div className="eyebrow">YOUR LEARNING PATH</div><h2>Explore the practicals</h2><p>Open a practical. Experiment. Understand the flow. Mark it complete.</p></div>
          <span className="section-count">07 MODULES</span>
        </div>
        <div className="task-grid">
          {TASKS.map(task => (
            <button key={task.id} className="task-card" onClick={() => onOpen(task.id)}>
              <div className="task-card-head"><span className="task-index">TASK {task.number}</span><span className="card-arrow">↗</span></div>
              <h3>{task.title}</h3><div className="task-subtitle">{task.subtitle}</div>
              <p>{task.description}</p>
              <div className="task-card-bottom"><span>{completed.includes(task.id) ? "✓ COMPLETED" : "OPEN PRACTICAL"}</span><span>Explore →</span></div>
            </button>
          ))}
        </div>
      </section>

      <section className="concept-strip">
        <div><div className="eyebrow">THE LEARNING FLOW</div><h2>One concept leads to the next.</h2><p>Start with a click event, store changing data with state, display the right UI, pass information between components, and use effects when your component interacts with the outside world.</p></div>
        <div className="concept-flow">
          {["User event", "State update", "React render", "Updated UI"].map((item, index) => <div className="concept-flow-item" key={item}><span>0{index + 1}</span><b>{item}</b>{index < 3 && <i>→</i>}</div>)}
        </div>
      </section>
      <div className="connection-note"><span className={`status-dot ${apiStatus}`} /> {apiStatus === "connected" ? "Live connection verified: React frontend ↔ Express API ↔ SQLite database." : "The project is checking its local API connection."}</div>
    </>
  );
}

function StatCard({ label, value, detail }) {
  return <div className="stat-card"><span>{label}</span><b>{value}</b><small>{detail}</small></div>;
}

function TaskView({ task, completed, onToggleComplete, onNavigate, apiStatus }) {
  const index = TASKS.findIndex(item => item.id === task.id);
  return (
    <>
      <div className="task-heading">
        <div><div className="eyebrow">PRACTICAL {task.number} <span className="muted">/ 07</span></div><h1>{task.title}</h1><p>{task.description}</p><div className="tag-list">{task.concepts.map(concept => <span key={concept}>{concept}</span>)}</div></div>
        <div className="task-heading-actions"><button className="outline-button" onClick={() => onNavigate("home")}>← Overview</button><button className={`complete-button ${completed ? "is-complete" : ""}`} onClick={onToggleComplete}>{completed ? "✓ Completed" : "Mark complete"}</button></div>
      </div>
      <div className="workspace-grid">
        <div className="workspace-main"><Demo id={task.id} apiStatus={apiStatus} /></div>
        <aside className="learning-aside">
          <div className="aside-card"><div className="eyebrow">CONCEPT TO NOTICE</div><h3>{conceptNotes[task.id].title}</h3><p>{conceptNotes[task.id].body}</p></div>
          <div className="aside-card flow-card"><div className="eyebrow">HOW IT FLOWS</div>{conceptNotes[task.id].flow.map((line, i) => <div className="flow-step" key={line}><span>{String(i + 1).padStart(2, "0")}</span><b>{line}</b></div>)}</div>
          <div className="aside-card"><div className="eyebrow">TRY THIS</div><p>{conceptNotes[task.id].try}</p></div>
        </aside>
      </div>
      <div className="bottom-navigation">
        <button className="outline-button" disabled={index === 0} onClick={() => onNavigate(TASKS[index - 1].id)}>← Previous practical</button>
        <span>DAY 02 · {task.number} OF 07</span>
        <button className="primary-button compact" disabled={index === TASKS.length - 1} onClick={() => onNavigate(TASKS[index + 1].id)}>Next practical →</button>
      </div>
    </>
  );
}

const conceptNotes = {
  counter: { title: "State is the source of truth.", body: "useState gives a component a value that can change. Calling its setter asks React to render the component again with the new value. Use a functional update when the next value depends on the previous value.", flow: ["Click an action", "Call setCount()", "React re-renders"], try: "Change the step size, increment several times, then decrement. Notice the displayed value and history update together." },
  login: { title: "Conditions decide what appears.", body: "A boolean state can decide whether React renders the login form or the dashboard. The form submit event updates the state. This is a learning simulation only, not production authentication.", flow: ["Submit the form", "Validate the fields", "Update login state", "Render dashboard"], try: "Submit with empty fields first. Then enter a sample name and email. Log out to return to the form." },
  employees: { title: "React state + a real database.", body: "The form sends data to an Express API. The API validates it and stores it in SQLite. The React list is refreshed from the API. map() renders rows and filter() handles searching.", flow: ["Fill employee form", "POST to Express API", "Insert into SQLite", "Refresh React list"], try: "Add an employee, refresh the browser, and confirm the record remains. Then delete it and observe the database-backed list update." },
  tabs: { title: "Parent and child communicate with props.", body: "The parent owns activeTab state. It passes the selected tab and callback to child components. The child sends an event back through the callback; the parent updates state.", flow: ["Parent stores active tab", "Child receives props", "Click calls parent callback", "Selected panel changes"], try: "Switch between Overview, Activity and Settings. Change the notification toggle in Settings." },
  password: { title: "Derive information from state.", body: "The input value is controlled by React state. Visibility is a separate boolean state. Strength is calculated from the current value, so you do not need another state variable for a value that can be derived.", flow: ["Type in input", "Update password state", "Calculate strength", "Render feedback"], try: "Use a sample password only. Test a short value and then a longer value with mixed character types. Do not enter a real password." },
  characters: { title: "Controlled inputs keep UI in sync.", body: "The textarea value comes from state and onChange updates that state. Character, word and line counts are derived from the current text, so the metrics update on every keystroke.", flow: ["Type text", "Update text state", "Calculate metrics", "Render live counts"], try: "Paste a paragraph with multiple lines. Observe how spaces, words, lines and the character limit are counted." },
  clock: { title: "Effects need cleanup.", body: "useEffect starts an interval after the component renders. The interval updates time state every second. The cleanup function clears the interval when the component unmounts, preventing a timer leak.", flow: ["Component mounts", "Start interval", "Update time each second", "Clear interval on cleanup"], try: "Switch between 12-hour and 24-hour time. Navigate away from the clock and return; the old interval is cleaned up." }
};

function Demo({ id, apiStatus }) {
  switch (id) {
    case "counter": return <CounterDemo />;
    case "login": return <LoginDemo />;
    case "employees": return <EmployeeDemo apiStatus={apiStatus} />;
    case "tabs": return <TabsDemo />;
    case "password": return <PasswordDemo />;
    case "characters": return <CharacterDemo />;
    case "clock": return <ClockDemo />;
    default: return null;
  }
}

function DemoPanel({ label, children, className = "" }) {
  return <section className={`demo-panel ${className}`}><div className="demo-panel-label">{label}</div>{children}</section>;
}

function CounterDemo() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState([0]);
  function updateCount(updater) {
    // Calculate once from the latest rendered value, then update both pieces of UI state.
    const next = updater(count);
    setCount(next);
    setHistory(old => [...old.slice(-5), next]);
  }
  return <div className="demo-columns">
    <DemoPanel label="INTERACTIVE COUNTER" className="counter-panel">
      <div className="counter-value">{count}</div><div className="sub-label">CURRENT VALUE</div>
      <div className="counter-actions"><button className="outline-button" onClick={() => updateCount(value => value - step)}>− Decrease</button><button className="primary-button" onClick={() => updateCount(value => value + step)}>＋ Increase</button></div>
      <div className="field-row"><label htmlFor="counter-step">STEP SIZE</label><input id="counter-step" type="number" min="1" max="100" value={step} onChange={event => setStep(Math.max(1, Math.min(100, Number(event.target.value) || 1)))} /></div>
      <button className="text-button" onClick={() => updateCount(() => 0)}>↺ Reset counter</button>
    </DemoPanel>
    <DemoPanel label="RECENT STATE UPDATES">
      <div className="history-list">{history.slice().reverse().map((value, index) => <div className="history-row" key={`${history.length}-${index}`}><span>Update {history.length - index}</span><b>{value}</b></div>)}</div>
      <div className="tip-box">React state updates trigger a re-render. The functional form <code>setCount(value =&gt; value + step)</code> uses the latest value.</div>
    </DemoPanel>
  </div>;
}

function LoginDemo() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a name and a valid email address.");
      return;
    }
    setError("");
    setLoggedIn(true);
  }
  return <div className="demo-columns">
    <DemoPanel label="CONDITIONAL INTERFACE">
      {!loggedIn ? <form onSubmit={submit} className="demo-form">
        <div className="demo-title">Welcome back.</div><p className="muted-copy">Use sample details to enter the demo dashboard.</p>
        <label>YOUR NAME<input value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Alex Morgan" /></label>
        <label>EMAIL ADDRESS<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="alex@example.com" /></label>
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button" type="submit">Sign in →</button>
        <small className="form-note">Demo only. No credentials are sent to or stored by the server.</small>
      </form> : <div className="signed-in">
        <span className="success-pill">● DEMO SESSION ACTIVE</span><div className="demo-title">Hello, {name}.</div><p className="muted-copy">The dashboard is visible because <code>loggedIn</code> is true.</p>
        <div className="profile-summary"><span className="profile-avatar">{name.trim().slice(0, 1).toUpperCase()}</span><div><b>{name}</b><small>{email}</small></div></div>
        <button className="outline-button" onClick={() => setLoggedIn(false)}>Log out</button>
      </div>}
    </DemoPanel>
    <DemoPanel label="STATE INSPECTOR">
      <div className="state-inspector"><div><span>loggedIn</span><b className={loggedIn ? "state-true" : "state-false"}>{String(loggedIn)}</b></div><div><span>name</span><b>{name || '""'}</b></div><div><span>email</span><b>{email || '""'}</b></div></div>
      <div className="tip-box">The expression <code>{'{loggedIn ? <Dashboard /> : <LoginForm />}'}</code> selects which component appears.</div>
    </DemoPanel>
  </div>;
}

function EmployeeDemo({ apiStatus }) {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEmployees() {
    setLoading(true);
    try {
      const result = await api("/api/employees");
      setEmployees(result.employees);
      setError("");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadEmployees(); }, []);

  async function addEmployee(event) {
    event.preventDefault();
    if (!name.trim() || !role.trim()) return;
    try {
      await api("/api/employees", { method: "POST", body: JSON.stringify({ name, role, department }) });
      setName(""); setRole("");
      await loadEmployees();
    } catch (err) { setError(err.message); }
  }
  async function deleteEmployee(id) {
    try {
      await api(`/api/employees/${id}`, { method: "DELETE" });
      await loadEmployees();
    } catch (err) { setError(err.message); }
  }

  const visibleEmployees = useMemo(() => employees.filter(employee =>
    `${employee.name} ${employee.role}`.toLowerCase().includes(query.toLowerCase()) &&
    (filter === "All" || employee.department === filter)
  ), [employees, query, filter]);

  return <div className="employee-layout">
    <DemoPanel label={`EMPLOYEE DIRECTORY · ${employees.length} RECORDS`}>
      <div className="directory-tools"><input aria-label="Search employees" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search name or role…" /><button className="text-button" onClick={loadEmployees}>↻ Refresh</button></div>
      <div className="filter-tabs">{["All", "Engineering", "Design", "Analytics"].map(item => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
      {loading ? <div className="empty-state">Loading employee records…</div> : error ? <div className="error-box">{error}</div> : visibleEmployees.length ? <div className="employee-list">{visibleEmployees.map(employee => <div className="employee-row" key={employee.id}>
        <span className="employee-avatar">{employee.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()}</span>
        <div className="employee-details"><b>{employee.name}</b><small>{employee.role} · {employee.department}</small></div>
        <button className="delete-button" onClick={() => deleteEmployee(employee.id)} aria-label={`Delete ${employee.name}`}>×</button>
      </div>)}</div> : <div className="empty-state">No employees match this search or filter.</div>}
      <div className="database-foot"><span className={`status-dot ${apiStatus}`} /> Records are loaded from SQLite through Express.</div>
    </DemoPanel>
    <DemoPanel label="ADD EMPLOYEE">
      <form className="demo-form" onSubmit={addEmployee}>
        <label>FULL NAME<input value={name} onChange={event => setName(event.target.value)} placeholder="Employee name" maxLength="70" required /></label>
        <label>JOB ROLE<input value={role} onChange={event => setRole(event.target.value)} placeholder="e.g. UI Developer" maxLength="70" required /></label>
        <label>DEPARTMENT<select value={department} onChange={event => setDepartment(event.target.value)}><option>Engineering</option><option>Design</option><option>Analytics</option></select></label>
        <button className="primary-button" type="submit">＋ Add to database</button>
      </form>
      <div className="tip-box">Try adding a record and refreshing the page. The record remains because it is saved in the SQLite database file.</div>
    </DemoPanel>
  </div>;
}

function TabsDemo() {
  const [activeTab, setActiveTab] = useState("overview");
  const [notifications, setNotifications] = useState(true);
  const content = {
    overview: { title: "Your workspace at a glance", text: "The overview panel is selected by the parent component.", metric: "84%", metricLabel: "Weekly learning goal" },
    activity: { title: "Recent learning activity", text: "You explored state, events and component updates in the practical workspace.", metric: "12", metricLabel: "Practice actions" },
    settings: { title: "Personalise your workspace", text: "This child panel receives the notification setting and its update callback through props.", metric: notifications ? "ON" : "OFF", metricLabel: "Notifications" }
  };
  return <div className="demo-columns">
    <DemoPanel label="PARENT-CONTROLLED TAB VIEW">
      <div className="filter-tabs large-tabs">{["overview", "activity", "settings"].map(tab => <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>{tab[0].toUpperCase() + tab.slice(1)}</button>)}</div>
      <TabPanel data={content[activeTab]} activeTab={activeTab} notifications={notifications} onNotificationsChange={setNotifications} />
    </DemoPanel>
    <DemoPanel label="COMPONENT COMMUNICATION">
      <div className="component-tree"><div className="tree-node parent-node">Parent · Dashboard</div><div className="tree-branch"><span>props ↓</span></div><div className="tree-node child-node">Child · TabPanel</div><div className="tree-branch"><span>callback ↑</span></div><div className="tree-node parent-node">Parent updates state</div></div>
      <div className="tip-box">The parent passes data and a function as props. The child calls the function when the user interacts with it.</div>
    </DemoPanel>
  </div>;
}

function TabPanel({ data, activeTab, notifications, onNotificationsChange }) {
  return <div className="tab-panel-content">
    <span className="success-pill">{activeTab.toUpperCase()} PANEL</span><h3>{data.title}</h3><p>{data.text}</p>
    <div className="metric-tile"><b>{data.metric}</b><small>{data.metricLabel}</small></div>
    {activeTab === "settings" && <label className="toggle-row">Enable notifications <input type="checkbox" checked={notifications} onChange={event => onNotificationsChange(event.target.checked)} /></label>}
  </div>;
}

function PasswordDemo() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const checks = [
    { label: "At least 8 characters", pass: password.length >= 8 },
    { label: "Contains uppercase and lowercase", pass: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "Contains a number", pass: /\d/.test(password) },
    { label: "Contains a symbol", pass: /[^A-Za-z0-9]/.test(password) }
  ];
  const score = checks.filter(check => check.pass).length;
  const strength = password.length === 0 ? "Not tested" : score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
  return <div className="demo-columns">
    <DemoPanel label="PASSWORD STRENGTH CHECKER">
      <div className="demo-form">
        <label>TYPE A SAMPLE PASSWORD<div className="password-input"><input type={visible ? "text" : "password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="Try a sample password…" /><button onClick={() => setVisible(value => !value)} type="button">{visible ? "Hide" : "Show"}</button></div></label>
      </div>
      <div className="strength-heading"><span>STRENGTH</span><b>{strength}</b></div>
      <div className="strength-bars">{[1, 2, 3, 4].map(number => <span key={number} className={score >= number ? `filled level-${score}` : ""} />)}</div>
      <div className="check-list">{checks.map(check => <div key={check.label}><span className={check.pass ? "check-pass" : ""}>{check.pass ? "✓" : "○"}</span>{check.label}</div>)}</div>
      <p className="form-note">Educational check only. Do not type or reuse a real password.</p>
    </DemoPanel>
    <DemoPanel label="WHAT REACT IS TRACKING">
      <div className="state-inspector"><div><span>password length</span><b>{password.length}</b></div><div><span>visibility</span><b>{visible ? "text" : "password"}</b></div><div><span>checks passed</span><b>{score}/4</b></div></div>
      <div className="tip-box">Strength is derived from the password state. It does not need a separate useState variable.</div>
    </DemoPanel>
  </div>;
}

function CharacterDemo() {
  const [text, setText] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text.length ? text.split(/\r\n|\r|\n/).length : 0;
  const limit = 500;
  return <div className="demo-columns">
    <DemoPanel label="LIVE TEXT WORKSPACE">
      <textarea className="writing-area" value={text} onChange={event => setText(event.target.value)} maxLength={limit} placeholder="Start typing or paste a paragraph here…" />
      <div className="character-footer"><span>{text.length}/{limit} characters</span><span className={text.length > 450 ? "warning-text" : ""}>{limit - text.length} remaining</span></div>
      <div className="limit-track"><span style={{ width: `${text.length / limit * 100}%` }} /></div>
      <button className="text-button" onClick={() => setText("")}>Clear text ↺</button>
    </DemoPanel>
    <DemoPanel label="LIVE TEXT ANALYTICS">
      <div className="analytics-grid"><div><b>{text.length}</b><span>Characters</span></div><div><b>{words}</b><span>Words</span></div><div><b>{lines}</b><span>Lines</span></div><div><b>{Math.ceil(words / 200)}</b><span>Reading min.</span></div></div>
      <div className="tip-box">These values are calculated from the current text state. React updates the metrics whenever onChange updates the textarea value.</div>
    </DemoPanel>
  </div>;
}

function ClockDemo() {
  const [now, setNow] = useState(() => new Date());
  const [format, setFormat] = useState("12");
  const [showSeconds, setShowSeconds] = useState(true);
  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);
  const time = now.toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit",
    ...(showSeconds ? { second: "2-digit" } : {}),
    hour12: format === "12"
  });
  return <div className="demo-columns">
    <DemoPanel label="LIVE LOCAL CLOCK" className="clock-panel">
      <div className="clock-date">{now.toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</div>
      <div className="clock-time">{time}</div>
      <div className="clock-zone">LOCAL DEVICE TIME · INDIA</div>
      <div className="clock-controls"><button className={format === "12" ? "active" : ""} onClick={() => setFormat("12")}>12-hour</button><button className={format === "24" ? "active" : ""} onClick={() => setFormat("24")}>24-hour</button><label><input type="checkbox" checked={showSeconds} onChange={event => setShowSeconds(event.target.checked)} /> Seconds</label></div>
    </DemoPanel>
    <DemoPanel label="EFFECT LIFECYCLE">
      <div className="lifecycle-list"><div><span className="lifecycle-dot" /><b>Mount</b><small>Component appears on screen.</small></div><div><span className="lifecycle-dot" /><b>Effect</b><small>setInterval starts the clock.</small></div><div><span className="lifecycle-dot" /><b>Update</b><small>State refreshes every second.</small></div><div><span className="lifecycle-dot final" /><b>Cleanup</b><small>clearInterval runs when you leave this task.</small></div></div>
      <div className="tip-box">Navigate to another practical and return. The interval is cleaned up on unmount and a fresh one starts on mount.</div>
    </DemoPanel>
  </div>;
}

export default App;
