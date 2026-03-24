// ══════════════════════════════════════════════════════════
//  HITL PVT LTD — LMS App (LocalStorage Backend)
//  ✅ Works instantly — no Firebase setup needed!
//  Students can sign up, log in, and see classes & updates.
// ══════════════════════════════════════════════════════════

// ── Database helpers (localStorage) ──────────────────────
const DB = {
  get: (key) => JSON.parse(localStorage.getItem('hitl_' + key) || 'null'),
  set: (key, val) => localStorage.setItem('hitl_' + key, JSON.stringify(val)),
};

// Seed demo classes and updates on first load
function seedData() {
  if (!DB.get('seeded')) {
    DB.set('classes', [
      { id: 'c1', name: 'Web Development', code: 'HITL-CS-101', instructor: 'Prof. Sharma', schedule: 'Mon, Wed 10:00 AM', createdAt: Date.now() },
      { id: 'c2', name: 'Data Structures & Algorithms', code: 'HITL-CS-102', instructor: 'Prof. Reddy', schedule: 'Tue, Thu 11:00 AM', createdAt: Date.now() },
      { id: 'c3', name: 'Database Management', code: 'HITL-CS-103', instructor: 'Prof. Nair', schedule: 'Fri 9:00 AM', createdAt: Date.now() },
      { id: 'c4', name: 'Machine Learning Basics', code: 'HITL-AI-201', instructor: 'Prof. Rao', schedule: 'Mon, Wed 2:00 PM', createdAt: Date.now() },
    ]);
    DB.set('updates', [
      { id: 'u1', title: 'Welcome to HITL LMS!', description: 'The HITL Learning Portal is now live. All students can access their class schedules, updates, and resources here.', type: 'info', createdAt: Date.now() },
      { id: 'u2', title: 'Mid-Term Exam Schedule Released', description: 'Mid-term examinations will be held from 15th April. Check with your respective faculty for subject-wise timings.', type: 'notice', createdAt: Date.now() - 86400000 },
      { id: 'u3', title: 'Holiday Notice — Tomorrow', description: 'Classes are suspended tomorrow due to a public holiday. Regular schedule resumes the day after.', type: 'urgent', createdAt: Date.now() - 172800000 },
    ]);
    DB.set('seeded', true);
  }
}

// ── Session ───────────────────────────────────────────────
function getSession()      { return DB.get('session'); }
function setSession(user)  { DB.set('session', user); }
function clearSession()    { localStorage.removeItem('hitl_session'); }

// ── On page load ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  seedData();
  const user = getSession();
  if (user) {
    loadDashboard(user);
    showPage('dashboard');
  } else {
    showPage('landing');
  }
});

// ══════════════════ NAVIGATION ══════════════════

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
}

function switchTab(tab) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  event.currentTarget.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  const titles = { home: 'Home', classes: 'My Classes', updates: 'Updates', profile: 'My Profile' };
  document.getElementById('topbar-title').textContent = titles[tab] || tab;
}

// ══════════════════ SIGNUP ══════════════════

function handleSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const roll  = document.getElementById('signup-roll').value.trim();
  const pass  = document.getElementById('signup-password').value;

  const errEl = document.getElementById('signup-error');
  const sucEl = document.getElementById('signup-success');
  errEl.classList.add('hidden');
  sucEl.classList.add('hidden');

  if (!name || !email || !roll || !pass) return showError(errEl, 'Please fill in all fields.');
  if (!email.includes('@'))              return showError(errEl, 'Please enter a valid email address.');
  if (pass.length < 6)                  return showError(errEl, 'Password must be at least 6 characters.');

  const students = DB.get('students') || {};
  const existing = Object.values(students).find(s => s.email === email);
  if (existing) return showError(errEl, 'This email is already registered. Try logging in.');

  setLoading('signup-btn', true);

  setTimeout(() => {
    const uid = 'uid_' + Date.now();
    students[uid] = {
      uid, name, email, roll, password: pass,
      joinedAt: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    DB.set('students', students);

    sucEl.textContent = '✅ Account created! Redirecting…';
    sucEl.classList.remove('hidden');

    setTimeout(() => {
      setSession(students[uid]);
      loadDashboard(students[uid]);
      showPage('dashboard');
      setLoading('signup-btn', false);
    }, 1000);
  }, 800);
}

// ══════════════════ LOGIN ══════════════════

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;

  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');

  if (!email || !pass) return showError(errEl, 'Please enter your email and password.');

  setLoading('login-btn', true);

  setTimeout(() => {
    const students = DB.get('students') || {};
    const user = Object.values(students).find(s => s.email === email && s.password === pass);

    if (!user) {
      showError(errEl, 'Invalid email or password. Please try again.');
      setLoading('login-btn', false);
      return;
    }

    setSession(user);
    loadDashboard(user);
    showPage('dashboard');
    setLoading('login-btn', false);
  }, 800);
}

// ══════════════════ LOGOUT ══════════════════

function handleLogout() {
  clearSession();
  showPage('landing');
}

// ══════════════════ DASHBOARD ══════════════════

function loadDashboard(user) {
  const initial = (user.name || user.email || 'S')[0].toUpperCase();
  ['user-avatar', 'profile-avatar'].forEach(id => document.getElementById(id).textContent = initial);
  document.getElementById('user-name').textContent      = user.name  || 'Student';
  document.getElementById('profile-name').textContent   = user.name  || '—';
  document.getElementById('profile-email').textContent  = user.email || '—';
  document.getElementById('profile-roll').textContent   = user.roll  || '—';
  document.getElementById('profile-joined').textContent = user.joinedAt || '—';

  const greet = getGreeting();
  document.getElementById('welcome-msg').textContent  = `${greet}, ${(user.name || 'Student').split(' ')[0]}! 👋`;
  document.getElementById('today-date').textContent   = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

  loadClasses();
  loadUpdates();
}

function loadClasses() {
  const classes = DB.get('classes') || [];
  document.getElementById('class-count').textContent = classes.length;
  renderClasses(classes);
}

function renderClasses(classes) {
  const grid = document.getElementById('classes-grid');
  if (classes.length === 0) { grid.innerHTML = emptyState('📚', 'No classes posted yet.'); return; }
  const emojis = ['📘', '📗', '📙', '🔬', '💻', '🎨', '🧮', '🌍', '🧬', '📐'];
  grid.innerHTML = classes.map((c, i) => `
    <div class="class-card">
      <div class="class-emoji">${emojis[i % emojis.length]}</div>
      <div class="class-name">${esc(c.name)}</div>
      <div class="class-code">${esc(c.code)}</div>
      <div class="class-instructor">👤 ${esc(c.instructor)}</div>
      <div class="class-tag">📅 ${esc(c.schedule)}</div>
    </div>`).join('');
}

function loadUpdates() {
  const updates = DB.get('updates') || [];
  document.getElementById('update-count').textContent = updates.length;
  if (updates.length === 0) document.getElementById('updates-badge').style.display = 'none';
  renderUpdates(updates);
}

function renderUpdates(updates) {
  const typeMap = {
    urgent: { icon: '🚨', cls: 'urgent' },
    notice: { icon: '📌', cls: 'notice' },
    info:   { icon: '📢', cls: 'info'   },
  };
  const makeCard = (u) => {
    const t    = typeMap[u.type] || typeMap.info;
    const date = u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—';
    return `
      <div class="update-item ${t.cls}">
        <div class="update-icon">${t.icon}</div>
        <div class="update-body">
          <div class="update-title">${esc(u.title)}</div>
          <div class="update-desc">${esc(u.description || '')}</div>
          <div class="update-meta">Posted: ${date} &nbsp;·&nbsp; HITL PVT LTD</div>
        </div>
      </div>`;
  };
  document.getElementById('home-updates-list').innerHTML = updates.slice(0, 3).map(makeCard).join('');
  document.getElementById('updates-list').innerHTML      = updates.map(makeCard).join('');
}

// ══════════════════ HELPERS ══════════════════

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function showError(el, msg) {
  el.textContent = '⚠️ ' + msg;
  el.classList.remove('hidden');
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  const sp  = btn.querySelector('span');
  const ld  = btn.querySelector('.btn-loader');
  if (loading) { sp.style.display = 'none'; ld.classList.remove('hidden'); btn.disabled = true; }
  else         { sp.style.display = '';     ld.classList.add('hidden');    btn.disabled = false; }
}

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function emptyState(icon, msg) {
  return `<div class="empty-state"><span class="empty-icon">${icon}</span><p>${msg}</p></div>`;
}
