// ─── Auth ──────────────────────────────────────────────────────────
const CREDENTIALS = { username: 'akash', password: '22400686' };

// ─── File paths (files/ folder) ────────────────────────────────────
const FILE_PHOTO     = 'files/photo.png';
const FILE_PHOTO_PNG = 'files/photo.jpg';
const FILE_CV        = 'files/cv.pdf';

// ─── Default Data ──────────────────────────────────────────────────
const DEFAULT = {
  profile: {
    name:          'AKASH M',
    email:         'akashmvijesh@gmail.com',
    phone:         '+91 7510237515',
    about:         'Computer Engineering student at Government Polytechnic College Kasaragod, specializing in Python and AI-based application development. I have developed an AI-Powered Career Recommendation System using Flask and SQLite, integrating AI APIs for personalized guidance and dynamic PDF report generation. Passionate about building intelligent backend systems that solve real-world problems.',
    photoOverride: null   // base64 from admin upload; null = use files/photo.png
  },
  education: [
    { id:1, years:'Class 1 – 5',   institution:'Palad L.P. School',                        place:'Palad, Kannur, Kerala',       note:'' },
    { id:2, years:'Class 6 – 7',   institution:'Pattannur U.P. School',                    place:'Kannur, Kerala',              note:'' },
    { id:3, years:'Class 8 – 10',  institution:'Koodali Higher Secondary School',           place:'Koodali, Kannur, Kerala',     note:'' },
    { id:4, years:'Class 11 – 12', institution:'Sivapuram HSS',                            place:'Sivapuram, Kannur, Kerala',   note:'Computer Science · 74%' },
    { id:5, years:'2023 – 2026',   institution:'Government Polytechnic College Kasaragod', place:'Kasaragod, Kerala',          note:'Diploma in Computer Engineering (3 Years)' }
  ],
  projects:    [],
  cv:          null   // base64 from admin upload; null = use files/cv.pdf
};

// ─── Storage Helpers ───────────────────────────────────────────────
function getData(key) {
  const def = JSON.parse(JSON.stringify(DEFAULT[key]));
  try {
    const v = localStorage.getItem('akash_pf_' + key);
    if (v !== null) {
      const stored = JSON.parse(v);
      // For profile: merge so defaults always fill missing fields
      if (key === 'profile') return Object.assign({}, def, stored);
      return stored;
    }
  } catch(e) {}
  return def;
}

function setData(key, value) {
  localStorage.setItem('akash_pf_' + key, JSON.stringify(value));
}

// ─── Photo Resolution ──────────────────────────────────────────────
// Priority: admin upload (base64) → files/photo.jpg → files/photo.png → none
function resolvePhoto(callback) {
  const profile = getData('profile');
  if (profile.photoOverride) {
    callback(profile.photoOverride, 'upload'); return;
  }
  const tryImg = (src, nextFn) => {
    const img = new Image();
    img.onload  = () => callback(src, 'file');
    img.onerror = nextFn;
    img.src = src + '?t=' + Date.now();
  };
  tryImg(FILE_PHOTO, () =>
    tryImg(FILE_PHOTO_PNG, () => callback(null, 'none'))
  );
}

// ─── CV Resolution ─────────────────────────────────────────────────
// Priority: admin upload (base64) → files/cv.pdf → none
function resolveCV(callback) {
  const cv = getData('cv');
  if (cv) { callback(cv, 'upload'); return; }
  fetch(FILE_CV, { method: 'HEAD' })
    .then(r => callback(r.ok ? FILE_CV : null, r.ok ? 'file' : 'none'))
    .catch(()  => callback(null, 'none'));
}

// ─── Auth ──────────────────────────────────────────────────────────
function isLoggedIn() {
  return sessionStorage.getItem('akash_admin') === 'yes';
}
function requireAdmin() {
  if (!isLoggedIn()) { window.location.href = 'login.html'; return false; }
  return true;
}
function doLogout() {
  sessionStorage.removeItem('akash_admin');
  window.location.href = 'index.html';
}

// ─── Nav ───────────────────────────────────────────────────────────
function setupNav(activeId) {
  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) el.classList.add('active');
  }
  const lnk = document.getElementById('navAdmin');
  if (lnk && isLoggedIn()) {
    lnk.href = 'admin.html';
    lnk.textContent = 'Dashboard';
    lnk.className = 'btn-dashboard';
  }
}

// ─── Toast ─────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0'; t.style.transition = 'opacity 0.4s';
    setTimeout(() => t.remove(), 400);
  }, 3000);
}
