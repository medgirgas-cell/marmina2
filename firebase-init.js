import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXODvKTjl17byL5OjHCFEWPVX2HeVpweE",
  authDomain: "marmina2-7c1ba.firebaseapp.com",
  databaseURL: "https://marmina2-7c1ba-default-rtdb.firebaseio.com",
  projectId: "marmina2-7c1ba",
  storageBucket: "marmina2-7c1ba.firebasestorage.app",
  messagingSenderId: "429932673985",
  appId: "1:429932673985:web:285de39a1b6771724dcd40"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const DB_URL = firebaseConfig.databaseURL;
