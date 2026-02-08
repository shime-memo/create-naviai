#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const projectName = "NaviAI";
const root = path.join(process.cwd(), projectName);

if (!fs.existsSync(root)) fs.mkdirSync(root, { recursive: true });
["src","src/components","src/utils","public"].forEach(dir => {
  const d = path.join(root, dir);
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

// package.json
const pkg = {
  "name": "naviai",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "dependencies": {
    "react":"^18.2.0",
    "react-dom":"^18.2.0",
    "react-scripts":"5.0.1",
    "firebase":"^10.0.0",
    "chart.js":"^4.4.0"
  },
  "browserslist": {
    "production":[">0.2%","not dead","not op_mini all"],
    "development":["last 1 chrome version","last 1 firefox version","last 1 safari version"]
  }
};
fs.writeFileSync(path.join(root,"package.json"), JSON.stringify(pkg,null,2),"utf8");

// .gitignore
fs.writeFileSync(path.join(root,".gitignore"),"node_modules\nbuild\n","utf8");

// public/index.html
fs.writeFileSync(path.join(root,"public/index.html"),
`<!DOCTYPE html>
<html lang="ja">
<head><meta charset="UTF-8"><title>NaviAI</title></head>
<body><div id="root"></div></body>
</html>`,"utf8");

// src/firebase.js
fs.writeFileSync(path.join(root,"src/firebase.js"),
`import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);`,"utf8");

// src/App.js
fs.writeFileSync(path.join(root,"src/App.js"),
`import React, { useState, useEffect } from "react";
import { auth, provider } from "./firebase";
import ProblemCard from "./components/ProblemCard";
import Streak from "./components/Streak";
import Ranking from "./components/Ranking";

function App() {
  const [user,setUser] = useState(null);
  useEffect(()=>{auth.onAuthStateChanged(u=>setUser(u));},[]);
  const login=()=>auth.signInWithPopup(provider).catch(e=>console.error(e));
  return (
    <div style={{padding:20,fontFamily:"sans-serif"}}>
      <h2>🌍 NaviAI Dashboard</h2>
      {!user && <button onClick={login}>Googleログイン</button>}
      {user && <>
        <Streak user={user} />
        <ProblemCard user={user} />
        <Ranking />
      </>}
    </div>
  );
}
export default App;`,"utf8");

// src/utils/praise.js
fs.writeFileSync(path.join(root,"src/utils/praise.js"),
`export function getPraise() {
  const phrases = [
    "今日もよく頑張りました！💪",
    "すごい集中力ですね✨",
    "成長してますよ！🚀"
  ];
  return phrases[Math.floor(Math.random()*phrases.length)];
}`,"utf8");

// src/utils/problems.js
fs.writeFileSync(path.join(root,"src/utils/problems.js"),
`const verbs=["run","eat","see","go","make","play","read","write"];
const nouns=["dog","apple","book","car","game","house","cat","pen"];
export function generateProblem(){
  const v=verbs[Math.floor(Math.random()*verbs.length)];
  const n=nouns[Math.floor(Math.random()*nouns.length)];
  return {
    question:\`Translate to Japanese: "\${v} the \${n}"\`,
    answer:\`\${v} \${n}\`
  };
}`,"utf8");

// src/components/ProblemCard.js
fs.writeFileSync(path.join(root,"src/components/ProblemCard.js"),
`import React,{useState} from "react";
import { db } from "../firebase";
import { getPraise } from "../utils/praise";
import { generateProblem } from "../utils/problems";
import { doc,setDoc,getDoc } from "firebase/firestore";

export default function ProblemCard({user}) {
  const [problem,setProblem]=useState(generateProblem());
  const [answer,setAnswer]=useState("");
  const submit=async()=>{
    const correct=problem.answer.toLowerCase().includes(answer.trim().toLowerCase());
    alert(correct?getPraise():"もう一度挑戦してね");
    const userRef=doc(db,"users",user.uid);
    const snap=await getDoc(userRef);
    const prev=snap.exists()?snap.data().progress||0:0;
    await setDoc(userRef,{progress:prev+(correct?10:2)},{merge:true});
    setAnswer("");setProblem(generateProblem());
  };
  return (
    <div style={{marginTop:20}}>
      <p>{problem.question}</p>
      <input value={answer} onChange={e=>setAnswer(e.target.value)} />
      <button onClick={submit}>Submit</button>
    </div>
  );
}`,"utf8");

// src/components/Streak.js
fs.writeFileSync(path.join(root,"src/components/Streak.js"),
`import React,{useEffect,useState} from "react";
import { db } from "../firebase";
import { doc,getDoc } from "firebase/firestore";

export default function Streak({user}) {
  const [streak,setStreak]=useState(0);
  useEffect(()=>{
    (async()=>{
      const snap=await getDoc(doc(db,"users",user.uid));
      if(snap.exists()) setStreak(snap.data().progress||0);
    })();
  },[user]);
  return <div>🔥 Streak: {streak}</div>;
}`,"utf8");

// src/components/Ranking.js
fs.writeFileSync(path.join(root,"src/components/Ranking.js"),
`import React,{useEffect,useState} from "react";
import { db } from "../firebase";
import { collection,getDocs,query,orderBy,limit } from "firebase/firestore";

export default function Ranking() {
  const [rank,setRank]=useState([]);
  useEffect(()=>{
    (async()=>{
      const q=query(collection(db,"users"),orderBy("progress","desc"),limit(10));
      const snap=await getDocs(q);
      setRank(snap.docs.map(d=>({name:d.id,progress:d.data().progress})));
    })();
  },[]);
  return <ul>{rank.map((r,i)=><li key={i}>{r.name}: {r.progress}</li>)}</ul>;
}`,"utf8");

console.log("✅ NaviAI project generated at",root);
console.log("cd",projectName,"&& npm install && npm start");
