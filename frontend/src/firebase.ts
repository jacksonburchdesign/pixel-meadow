import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBR766H50m5LdZFCxv7dQPdkbpMwyp1k4A",
  authDomain: "pixel-meadow-studio.firebaseapp.com",
  projectId: "pixel-meadow-studio",
  storageBucket: "pixel-meadow-studio.firebasestorage.app",
  messagingSenderId: "838997863513",
  appId: "1:838997863513:web:c1564bd7f03b1c6fe1d548",
  measurementId: "G-DQJCJ3QPTK"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
