import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBSs1VkfiFxBpUBV-0MuVbYK2ZQ_yhmJuo",
  authDomain: "geo-history-eg.firebaseapp.com",
  projectId: "geo-history-eg",
  storageBucket: "geo-history-eg.firebasestorage.app",
  messagingSenderId: "859935069359",
  appId: "1:859935069359:web:eee0010266401f26a0f05a",
  measurementId: "G-997L506KBX",
};

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);