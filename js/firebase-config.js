import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQNwd8pKfsa_c1gPDiRZSm8AgWIHC9FUU",
  authDomain: "authentication-8a32e.firebaseapp.com",
  projectId: "authentication-8a32e",
  storageBucket: "authentication-8a32e.firebasestorage.app",
  messagingSenderId: "756393127674",
  appId: "1:756393127674:web:bbce1baf931ba8af4e6343"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);