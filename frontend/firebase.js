import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "rent-seva.firebaseapp.com",
  projectId: "rent-seva",
  storageBucket: "rent-seva.firebasestorage.app",
  messagingSenderId: "975420205580",
  appId: "1:975420205580:web:09d61665c916edc1669c29"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth=getAuth(app)
console.log(auth)

export {app,auth}