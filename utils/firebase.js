// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";

import { getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "zionai-84f7e.firebaseapp.com",
  projectId: "zionai-84f7e",
  storageBucket: "zionai-84f7e.firebasestorage.app",
  messagingSenderId: "319658095523",
  appId: "1:319658095523:web:3efdee3ce4495bd98be016",
  measurementId: "G-WCKPK43L06"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()