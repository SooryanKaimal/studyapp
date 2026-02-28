import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyArA05OUdx9G8i2npOMW0nwGyZpA6EhUX8",
  authDomain: "sooryan-f3c11.firebaseapp.com",
  projectId: "sooryan-f3c11",
  storageBucket: "sooryan-f3c11.firebasestorage.app",
  messagingSenderId: "178757393192",
  appId: "1:178757393192:web:b044edb4614e1df2cb0e1d",
  measurementId: "G-S81C2Z7EFC"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);