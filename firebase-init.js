import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBKIQtGnmE7yNXm4JIA4Z2YdDJA4K_-jSw",
  authDomain: "marmina2-68d3c.firebaseapp.com",
  databaseURL: "https://marmina2-68d3c-default-rtdb.firebaseio.com",
  projectId: "marmina2-68d3c",
  storageBucket: "marmina2-68d3c.firebasestorage.app",
  messagingSenderId: "188973188312",
  appId: "1:188973188312:web:db892e5661ffb37e46c3ad"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const DB_URL = firebaseConfig.databaseURL;
