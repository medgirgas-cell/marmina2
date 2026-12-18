import { ref, get, set, remove, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { db } from "./firebase-init.js";

const read = async p => (await get(ref(db, p))).val();
export const isAdmin = async uid => (await read('admins/' + uid)) === true;
export const isMember = async uid => (await read('members/' + uid)) === true;
export const saveProfile = (uid, data) => set(ref(db, 'profiles/' + uid), data);
export const requestAccess = u => set(ref(db, 'pending/' + u.uid), { email: u.email, t: Date.now() });
export const listPending = async () => (await read('pending')) || {};
export const listMembers = async () => (await read('members')) || {};
export const getProfileEmail = async uid => (await read('pending/' + uid))?.email;
export async function approve(uid, email) {
  await set(ref(db, 'members/' + uid), true);
  await set(ref(db, 'memberInfo/' + uid), email);
  await remove(ref(db, 'pending/' + uid));
}
export async function revoke(uid) {
  await remove(ref(db, 'members/' + uid));
  await remove(ref(db, 'pending/' + uid));
}
export const memberEmails = async () => (await read('memberInfo')) || {};

export const watchServerOffset = cb => onValue(ref(db, '.info/serverTimeOffset'), s => cb(s.val()));
