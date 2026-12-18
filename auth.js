import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, DB_URL } from "./firebase-init.js";
import * as data from "./database.js";

const OK = 'fbOk';
const el = (tag, text, props) => Object.assign(document.createElement(tag), { textContent: text || '' }, props);
const btn = (text, fn, cls = 'btn') => el('button', text, { type: 'button', className: cls, onclick: () => Promise.resolve(fn()).catch(showError) });
const box = el('div');
box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg,#fff);color:var(--tx,#111);overflow:auto;padding:24px;display:none';
const inner = el('div'); inner.style.cssText = 'max-width:360px;margin:auto;display:grid;gap:10px';
const msg = el('p');
box.append(inner); document.body.append(box);
const openBtn = btn('☁️ الحساب', () => account());
openBtn.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:900';
document.body.append(openBtn);

const ERR = {
  'auth/invalid-credential': 'البريد أو كلمة السر غير صحيحة',
  'auth/email-already-in-use': 'البريد مسجل من قبل',
  'auth/weak-password': 'كلمة السر 6 أحرف على الأقل',
  'auth/invalid-email': 'البريد غير صحيح',
  'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت'
};
function showError(e) { msg.textContent = ERR[e.code] || 'حدث خطأ: ' + (e.code || e.message); }
const logo = el('img', '', { src: 'icon-192.png', alt: '' }); logo.style.cssText = 'width:96px;height:96px;border-radius:50%;object-fit:cover;margin:0 auto';
function show(title, ...nodes) { msg.textContent = ''; inner.replaceChildren(logo, el('h2', title), ...nodes, msg); box.style.display = 'block'; }
const hide = () => { box.style.display = 'none'; };

function loginForm() {
  const email = el('input', '', { type: 'email', placeholder: 'البريد الإلكتروني', dir: 'ltr' });
  const pass = el('input', '', { type: 'password', placeholder: 'كلمة السر (6 أحرف على الأقل)', dir: 'ltr' });
  show('دخول الخدام', email, pass,
    btn('تسجيل الدخول', () => signInWithEmailAndPassword(auth, email.value.trim(), pass.value), 'btn pri'),
    btn('إنشاء حساب جديد', () => createUserWithEmailAndPassword(auth, email.value.trim(), pass.value)),
    btn('نسيت كلمة السر', async () => { await sendPasswordResetEmail(auth, email.value.trim()); msg.textContent = 'راجع بريدك'; }),
    btn('متابعة بدون حساب الآن', hide));
}

async function account() {
  const u = auth.currentUser;
  if (!u) return loginForm();
  const nodes = [el('p', u.email)];
  show('حسابي', ...nodes, btn('إغلاق', hide), btn('تسجيل الخروج', () => signOut(auth)));
  if (!(await data.isAdmin(u.uid))) return;
  const [pending, members, emails] = await Promise.all([data.listPending(), data.listMembers(), data.memberEmails()]);
  inner.append(el('h3', 'طلبات الانضمام'));
  for (const [id, p] of Object.entries(pending))
    inner.append(el('span', p.email), btn('موافقة', async () => { await data.approve(id, p.email); await account(); }), btn('رفض', async () => { await data.revoke(id); await account(); }));
  inner.append(el('h3', 'الخدام المعتمدون'));
  for (const id of Object.keys(members))
    inner.append(el('span', emails[id] || id), btn('إلغاء الصلاحية', async () => { await data.revoke(id); await account(); }));
}

async function check(u) {
  if (!navigator.onLine) return;
  if ((await data.isAdmin(u.uid)) || (await data.isMember(u.uid))) {
    localStorage.setItem(OK, u.uid); hide();
    await data.saveProfile(u.uid, { email: u.email, lastSeen: Date.now() });
    window.syncNow?.();
  } else {
    localStorage.removeItem(OK);
    await data.requestAccess(u);
    show('في انتظار الموافقة', el('p', 'اطلب من أمين المرحلة الموافقة على ' + u.email),
      btn('تحقق مرة أخرى', () => check(u), 'btn pri'), btn('تسجيل الخروج', () => signOut(auth)));
  }
}

// يضيف رمز الدخول إلى طلبات المزامنة الخاصة بهذه القاعدة فقط
window.fbToken = async url => {
  await auth.authStateReady();
  return auth.currentUser && url.replace(/\/+$/, '') === DB_URL ? auth.currentUser.getIdToken() : null;
};

onAuthStateChanged(auth, u => {
  if (u) check(u).catch(showError);
  else { localStorage.removeItem(OK); loginForm(); }
});
window.addEventListener('online', () => auth.currentUser && check(auth.currentUser).catch(showError));

// وقت الخادم (يُستخدم في الغياب التلقائي بدل ساعة الجهاز)
data.watchServerOffset(o => { if (typeof o === 'number') window.fbSrvOff = o; });
