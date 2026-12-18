import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyACjKVBsGuRKojZoRYFU8-7jS3xumKKjQI",
  authDomain: "marmina-71e64.firebaseapp.com",
  databaseURL: "https://marmina-71e64-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "marmina-71e64",
  storageBucket: "marmina-71e64.firebasestorage.app",
  messagingSenderId: "318744937784",
  appId: "1:318744937784:web:e2af77f521c5ecef3eadcd"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const DB_URL = firebaseConfig.databaseURL;
