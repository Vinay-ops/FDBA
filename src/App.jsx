
import React, { useEffect, useMemo, useRef, useState } from "react";
import { assignmentQuestions } from "./data";
import { newQuestions } from "./newData";
import "./style.css";

const WEEK_INFO = [
  {week:1,title:"Digital transformation foundations",tag:"Technology · IoT · Cloud · XR"},
  {week:2,title:"Digital business models",tag:"Value proposition · Platforms · Digital mastery"},
  {week:3,title:"Digital capabilities & disruption",tag:"Customer networks · Omni-channel · Microsoft"},
  {week:4,title:"Week 04 materials not received",tag:"Add assignment questions when available"},
  {week:5,title:"AI strategy & business value",tag:"AI-first · ROI · Regularization"},
  {week:6,title:"Generative AI in business",tag:"GPT · GenAI pilots · AI readiness"},
  {week:7,title:"Data, prompting & agentic AI",tag:"RAG · Prompt engineering · Ethics"},
  {week:8,title:"Responsible AI & future-ready business",tag:"Governance · Workforce · Edge AI"}
];
const STORE = "fdb-quiz-arena-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
const shuffle = (arr) => [...arr].sort(() => Math.random() - .5);
const fmt = (n) => Number(n).toFixed(1).replace(/\.0$/,"");

function Icon({name}) {
 const paths = {
  grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  book:<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  spark:<><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z"/><path d="m19 14 1.1 2.1L22 17l-1.9.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
  chart:<><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  arrow:<><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></>,
  close:<><path d="m18 6-12 12M6 6l12 12"/></>,
  menu:<><path d="M4 6h16M4 12h16M4 18h16"/></>,
 };
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]||paths.grid}</svg>;
}

function App(){
 const [store,setStore] = useState(load);
 const [page,setPage] = useState("dashboard");
 const [activeWeek,setActiveWeek] = useState(1);
 const [session,setSession] = useState(null);
 const [answers,setAnswers] = useState({});
 const [index,setIndex] = useState(0);
 const [showSubmit,setShowSubmit] = useState(false);
 const [review,setReview] = useState({});
 const [seconds,setSeconds] = useState(50*60);
 const [showExplanation,setShowExplanation] = useState(false);
 const [mobileNav,setMobileNav] = useState(false);
 const [filter,setFilter] = useState("all");
 const [reviewFilter,setReviewFilter] = useState("all");
 const submittedSessionRef=useRef(null);

 useEffect(()=>{localStorage.setItem(STORE,JSON.stringify(store));},[store]);
 useEffect(()=>{
   if(!session || session.type!=="mock" || session.finished) return;
   const t=setInterval(()=>setSeconds(s=>{if(s<=1){clearInterval(t);finishSession();return 0;}return s-1;}),1000);
   return ()=>clearInterval(t);
 },[session?.id,session?.finished,answers]);

 const stats=store.stats||{attempts:0,best:0,correct:0,wrong:0,skipped:0};
 const completedWeeks=store.completedWeeks||[];
 const history=store.history||[];
 const currentQuestions=session?.questions||[];
 const current=currentQuestions[index];
 const selected=current?answers[current.id]:undefined;
 const answeredCount=Object.keys(answers).filter(id=>currentQuestions.some(q=>q.id===id)).length;
 const correctCount=currentQuestions.filter(q=>answers[q.id]===q.answer).length;
 const wrongCount=currentQuestions.filter(q=>answers[q.id]!==undefined && answers[q.id]!==q.answer).length;
 const skippedCount=currentQuestions.length-answeredCount;
 const score=correctCount*1.5-wrongCount*.5;
 const maxMarks=currentQuestions.length*1.5;

 const weekCounts=useMemo(()=>Object.fromEntries(WEEK_INFO.map(w=>[w.week,assignmentQuestions.filter(q=>q.week===w.week).length])),[]);
 function begin(type,qs,title){
   submittedSessionRef.current=null;
   setAnswers({});setReview({});setIndex(0);setShowSubmit(false);setShowExplanation(false);setSeconds(50*60);
   setSession({id:Date.now(),type,questions:qs,title,finished:false});
   setReviewFilter("all");setPage("quiz");setMobileNav(false);
 }
 function startWeek(w){
   const qs=shuffle(assignmentQuestions.filter(q=>q.week===w));
   if(!qs.length)return;
   begin("week",qs,`Week ${String(w).padStart(2,"0")} practice`);
 }
 function startMock(){
   const qs=shuffle(assignmentQuestions).slice(0,50);
   begin("mock",qs,"Full mock examination");
 }
 function startNew(){
   const qs=shuffle(newQuestions);
   begin("new",qs,"New questions practice");
 }
 function finishSession(){
   if(!session || session.finished || submittedSessionRef.current===session.id)return;
   submittedSessionRef.current=session.id;
   const total=session.questions.length;
   const c=session.questions.filter(q=>answers[q.id]===q.answer).length;
   const w=session.questions.filter(q=>answers[q.id]!==undefined && answers[q.id]!==q.answer).length;
   const s=total-c-w;
   const marks=c*1.5-w*.5;
   const result={id:Date.now(),type:session.type,title:session.title,total,correct:c,wrong:w,skipped:s,score:marks,max:total*1.5,date:new Date().toISOString()};
   const answerReview=session.questions.map((question,questionIndex)=>{
     const selectedAnswer=answers[question.id];
     return {
       question:{...question,options:[...question.options]},
       questionNumber:questionIndex+1,
       selectedAnswer,
       status:selectedAnswer===undefined?"skipped":selectedAnswer===question.answer?"correct":"wrong"
     };
   });
   setStore(old=>{
     const oldStats=old.stats||{attempts:0,best:0,correct:0,wrong:0,skipped:0};
     return {...old,stats:{attempts:oldStats.attempts+1,best:Math.max(oldStats.best,marks),correct:oldStats.correct+c,wrong:oldStats.wrong+w,skipped:oldStats.skipped+s},history:[result,...(old.history||[])].slice(0,30),completedWeeks:session.type==="week"?[...new Set([...(old.completedWeeks||[]),Number(session.questions[0]?.week)])]:(old.completedWeeks||[])};
   });
   setSession(s=>({...s,finished:true,result:{...result,answerReview}}));
   setShowSubmit(false);setPage("result");
 }
 function choose(opt){if(session?.finished)return;setAnswers(a=>({...a,[current.id]:opt}));setShowExplanation(false);}
 function goBack(){if(index>0){setIndex(i=>i-1);setShowExplanation(false);}}
 function goNext(){if(index<currentQuestions.length-1){setIndex(i=>i+1);setShowExplanation(false);}}
 function toggleReview(){setReview(r=>({...r,[current.id]:!r[current.id]}));}
 function nav(p){setPage(p);setMobileNav(false);setSession(null);}
 const timeLabel=`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;

 if(page==="quiz" && session && !session.finished && current){
  return <div className="quiz-shell">
   <header className="quiz-top"><button className="icon-btn" onClick={()=>setShowSubmit(true)}><Icon name="close"/></button><div><b>{session.title}</b><span>{session.type==="mock"?"50-question assessment":`${currentQuestions.length} questions`}</span></div>{session.type==="mock"&&<div className="timer"><Icon name="clock"/>{timeLabel}</div>}</header>
   <div className="quiz-progress"><div style={{width:`${((index+1)/currentQuestions.length)*100}%`}}/></div>
   <main className="quiz-main">
    <div className="quiz-meta"><span className="eyebrow">{session.type==="mock"?"MOCK EXAM":session.type==="new"?"FRESH QUESTION BANK":`WEEK ${String(current.week).padStart(2,"0")}`}</span><span>Question {index+1} of {currentQuestions.length}</span></div>
    <div className="question-card">
     <div className="question-head"><span className="question-number">Q{String(index+1).padStart(2,"0")}</span><button className={`review-btn ${review[current.id]?"marked":""}`} onClick={toggleReview}>⚑ {review[current.id]?"Marked for review":"Mark for review"}</button></div>
     <h1>{current.question}</h1>
     <div className="options">{current.options.map((op,i)=>{
       const isSelected=selected===i;
       const isCorrect=session.type!=="mock" && showExplanation && i===current.answer;
       const isWrong=session.type!=="mock" && showExplanation && isSelected && i!==current.answer;
       return <button key={i} className={`option ${isSelected?"selected":""} ${isCorrect?"correct":""} ${isWrong?"incorrect":""}`} onClick={()=>choose(i)}><span className="option-letter">{String.fromCharCode(65+i)}</span><span>{op}</span>{isSelected&&<span className="option-check">✓</span>}</button>
     })}</div>
     {session.type!=="mock"&&showExplanation&&<div className={`explanation ${selected===current.answer?"good":"bad"}`}><b>{selected===current.answer?"Correct answer":"Not quite — review this"}</b><p>{current.explanation}</p></div>}
     {session.type!=="mock"&&selected!==undefined&&!showExplanation&&<button className="text-action" onClick={()=>setShowExplanation(true)}>Check answer & explanation <Icon name="arrow"/></button>}
    </div>
    <div className="quiz-bottom"><div className="answered-info"><b>{answeredCount}</b> answered <span>·</span> <b>{currentQuestions.length-answeredCount}</b> remaining</div><div className="quiz-actions"><button className="btn btn-quiet" onClick={goBack} disabled={index===0}>Previous</button>{index===currentQuestions.length-1?<button className="btn btn-primary" onClick={()=>setShowSubmit(true)}>Submit quiz</button>:<button className="btn btn-primary" onClick={goNext}>Next question <Icon name="arrow"/></button>}</div></div>
   </main>
   <aside className="question-map"><div className="map-head"><b>Question navigator</b><span>{answeredCount}/{currentQuestions.length}</span></div><div className="number-grid">{currentQuestions.map((q,i)=><button key={q.id} className={`${i===index?"active":""} ${answers[q.id]!==undefined?"done":""} ${review[q.id]?"review":""}`} onClick={()=>{setIndex(i);setShowExplanation(false)}}>{i+1}</button>)}</div><div className="map-legend"><span><i className="dot done-dot"/>Answered</span><span><i className="dot review-dot"/>Review</span><span><i className="dot"/>Unanswered</span></div><button className="btn btn-outline full" onClick={()=>setShowSubmit(true)}>Finish assessment</button></aside>
   {showSubmit&&<div className="modal-backdrop"><div className="modal"><div className="modal-icon">?</div><h2>Submit this assessment?</h2><p>You have answered <b>{answeredCount}</b> of {currentQuestions.length} questions. {skippedCount} will be marked as skipped.</p><div className="modal-stats"><span><b>{answeredCount}</b>Answered</span><span><b>{skippedCount}</b>Skipped</span><span><b>{Object.values(review).filter(Boolean).length}</b>For review</span></div><div className="modal-actions"><button className="btn btn-quiet" onClick={()=>setShowSubmit(false)}>Continue quiz</button><button className="btn btn-primary" onClick={finishSession}>Submit now</button></div></div></div>}
  </div>
 }
 if(page==="result" && session?.finished){
   const r=session.result;
   const visibleReview=(r.answerReview||[]).filter(item=>reviewFilter==="all"||item.status===reviewFilter);
   return <div className="result-page">
    <div className="result-card">
     <div className="result-icon"><Icon name="target"/></div><span className="eyebrow">ASSESSMENT COMPLETE</span><h1>Nice work. Here's your result.</h1><p className="muted">{session.title} · {new Date().toLocaleDateString()}</p>
     <div className="score-circle"><strong>{fmt(r.score)}</strong><span>Final score out of {fmt(r.max)}</span></div>
     <div className="result-grid"><div><b>{r.total}</b><span>Total questions</span></div><div><b className="green">{r.correct}</b><span>Correct</span></div><div><b className="red">{r.wrong}</b><span>Wrong</span></div><div><b>{r.skipped}</b><span>Skipped</span></div><div><b>{r.total?Math.round(r.correct/r.total*100):0}%</b><span>Accuracy</span></div></div>
     <div className="result-note">Scoring: +1.5 correct · −0.5 wrong · 0 skipped</div>
     <div className="modal-actions"><button className="btn btn-quiet" onClick={()=>nav("dashboard")}>Dashboard</button><button className="btn btn-primary" onClick={()=>{setSession(null);nav(session.type==="week"?"weeks":session.type==="new"?"new":"mock")}}>Back to practice</button></div>
    </div>
    <section className="answer-review" aria-labelledby="answer-review-title">
     <div className="answer-review-head"><div><span className="eyebrow">QUESTION-BY-QUESTION</span><h2 id="answer-review-title">Answer Review</h2></div>
      <div className="review-filters" aria-label="Filter answers">
       {["all","correct","wrong","skipped"].map(status=><button key={status} className={reviewFilter===status?"selected":""} aria-pressed={reviewFilter===status} onClick={()=>setReviewFilter(status)}>{status[0].toUpperCase()+status.slice(1)}</button>)}
      </div>
     </div>
     <div className="answer-review-list">
      {visibleReview.map(({question,questionNumber,selectedAnswer,status})=>{
       const correctText=`${String.fromCharCode(65+question.answer)}. ${question.options[question.answer]}`;
       const selectedText=selectedAnswer===undefined?null:`${String.fromCharCode(65+selectedAnswer)}. ${question.options[selectedAnswer]}`;
       return <article className={`answer-review-card ${status}`} key={question.id}>
        <div className="answer-review-question"><span>Question {questionNumber}</span><span className={`answer-status ${status}`}>{status[0].toUpperCase()+status.slice(1)}</span></div>
        <h3>{question.question}</h3>
        <div className="answer-review-details">
         <div className="review-answer"><b>Your Answer</b>{status==="skipped"?<p className="skipped-message">You did not attempt this question.</p>:<p className={status==="correct"?"answer-correct":"answer-wrong"}>{selectedText}</p>}</div>
         <div className="review-answer"><b>Correct Answer</b><p className="answer-correct">{correctText}</p></div>
        </div>
        {question.explanation&&<div className="review-explanation"><b>Explanation</b><p>{question.explanation}</p></div>}
       </article>;
      })}
      {!visibleReview.length&&<div className="answer-review-empty">No questions match this filter.</div>}
     </div>
    </section>
   </div>
 }
 const filteredHistory=history.filter(h=>filter==="all"||h.type===filter);
 return <div className="app-shell">
  <aside className={`sidebar ${mobileNav?"open":""}`}><div className="brand"><div className="brand-mark">F</div><div><b>FDB<span>ARENA</span></b><small>LEARN · PRACTICE · MASTER</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><Icon name="close"/></button></div>
   <div className="nav-label">WORKSPACE</div>
   <nav>
    <button className={page==="dashboard"?"active":""} onClick={()=>nav("dashboard")}><Icon name="grid"/>Overview</button>
    <button className={page==="weeks"?"active":""} onClick={()=>nav("weeks")}><Icon name="book"/>Week-wise practice</button>
    <button className={page==="mock"?"active":""} onClick={()=>nav("mock")}><Icon name="target"/>Mock examination<span className="nav-pill">50 Q</span></button>
    <button className={page==="new"?"active":""} onClick={()=>nav("new")}><Icon name="spark"/>New questions<span className="new-dot"/></button>
   </nav>
   <div className="sidebar-bottom"><div className="syllabus-card"><div className="syllabus-icon"><Icon name="book"/></div><b>Study smarter</b><p>Practice a week, then test your full syllabus knowledge.</p><button onClick={()=>nav("weeks")}>Explore weeks <Icon name="arrow"/></button></div><div className="profile"><div className="avatar">V</div><div><b>FDB Learner</b><small>Quiz workspace</small></div><span className="online-dot"/></div></div>
  </aside>
  {mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)}/>}
  <main className="main-area">
   <header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(true)}><Icon name="menu"/></button><div className="breadcrumbs">FDB Arena <span>/</span> <b>{({dashboard:"Overview",weeks:"Week-wise practice",mock:"Mock examination",new:"New questions",history:"Attempt history"})[page]||"Overview"}</b></div><div className="top-right"><span className="top-date">{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short"})}</span><div className="avatar small-avatar">V</div></div></header>
   <div className="content">
    {page==="dashboard"&&<>
      <section className="welcome-row"><div><span className="eyebrow">YOUR LEARNING SPACE</span><h1>Build your FDB confidence<span>.</span></h1><p>Small practice sessions. Strong exam performance.</p></div><button className="btn btn-primary" onClick={startMock}>Start a mock test <Icon name="arrow"/></button></section>
      <section className="hero-panel"><div className="hero-copy"><span className="hero-kicker">YOUR NEXT MILESTONE</span><h2>Know it. Apply it.<br/>Own the exam.</h2><p>Practice assignment questions week by week, then challenge yourself with a timed 50-question mock.</p><button className="hero-btn" onClick={()=>nav("weeks")}>Continue learning <Icon name="arrow"/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-sheet"><div className="sheet-top"><i/><i/><i/></div><div className="sheet-line wide"/><div className="sheet-line"/><div className="sheet-choice"><i/>Digital transformation</div><div className="sheet-choice selected-choice"><i/>Business value <b>✓</b></div><div className="sheet-choice"><i/>Technology only</div><div className="sheet-progress"><i/></div></div><div className="floating-score"><span>YOUR PROGRESS</span><b>{stats.attempts?`${Math.round(stats.correct/Math.max(1,stats.correct+stats.wrong)*100)}%`:"—"}</b><small>Accuracy</small></div><div className="floating-spark">✳</div></div></section>
      <section className="stats-grid"><div className="stat-card"><div className="stat-icon violet"><Icon name="target"/></div><span>Tests completed</span><b>{stats.attempts}</b><small>All practice & mock attempts</small></div><div className="stat-card"><div className="stat-icon mint"><Icon name="chart"/></div><span>Best score</span><b>{stats.attempts?`${fmt(stats.best)}`:"—"}<small className="stat-unit"> / 75</small></b><small>Across recorded attempts</small></div><div className="stat-card"><div className="stat-icon amber"><Icon name="check"/></div><span>Questions correct</span><b>{stats.correct}</b><small>Keep building consistency</small></div><div className="stat-card"><div className="stat-icon blue"><Icon name="book"/></div><span>Weeks practiced</span><b>{completedWeeks.length}<small className="stat-unit"> / 8</small></b><small>Weeks with a completed quiz</small></div></section>
      <div className="section-heading"><div><span className="eyebrow">YOUR CURRICULUM</span><h2>Pick up where you left off</h2></div><button className="link-btn" onClick={()=>nav("weeks")}>View all weeks <Icon name="arrow"/></button></div>
      <section className="week-grid">{WEEK_INFO.map(w=><WeekCard key={w.week} item={w} count={weekCounts[w.week]} done={completedWeeks.includes(w.week)} onClick={()=>{setActiveWeek(w.week);startWeek(w.week)}}/>)}</section>
      <section className="bottom-grid"><div className="panel recent-panel"><div className="panel-head"><div><h3>Recent attempts</h3><p>Your latest learning activity</p></div><button className="link-btn" onClick={()=>nav("history")}>View history <Icon name="arrow"/></button></div>{history.length?history.slice(0,4).map(h=><HistoryRow key={h.id} item={h}/>):<Empty text="Your attempts will appear here once you complete a quiz."/>}</div><div className="panel mock-promo"><div className="promo-icon"><Icon name="clock"/></div><span className="eyebrow">EXAM SIMULATION</span><h3>Ready for the real test?</h3><p>50 questions · 50 minutes · 75 marks</p><div className="marking"><span><b className="green">+1.5</b> Correct</span><span><b className="red">−0.5</b> Wrong</span><span><b>0</b> Skipped</span></div><button className="btn btn-primary full" onClick={startMock}>Start mock test <Icon name="arrow"/></button></div></section>
    </>}
    {page==="weeks"&&<><div className="page-intro"><span className="eyebrow">STRUCTURED PRACTICE</span><h1>Week-wise practice</h1><p>Work through assignment questions by week. Get feedback and explanations as you go.</p></div><div className="notice"><span>i</span><p><b>Question bank status:</b> 70 assignment questions received across Weeks 01, 02, 03, 05, 06, 07 and 08. Week 04 questions have not been supplied yet.</p></div><section className="week-grid large-week-grid">{WEEK_INFO.map(w=><WeekCard key={w.week} item={w} count={weekCounts[w.week]} done={completedWeeks.includes(w.week)} onClick={()=>{setActiveWeek(w.week);startWeek(w.week)}}/>)}</section></>}
    {page==="mock"&&<><div className="page-intro"><span className="eyebrow">EXAM SIMULATION</span><h1>Mock examination</h1><p>One full-length assessment drawn from the assignment question bank.</p></div><div className="mock-layout"><div className="mock-main panel"><div className="mock-badge">FULL MOCK TEST</div><h2>Test your complete preparation.</h2><p>Questions are randomly selected from the supplied assignment bank. Every attempt gets a fresh shuffled set.</p><div className="mock-facts"><div><Icon name="book"/><b>50</b><span>Questions</span></div><div><Icon name="clock"/><b>50 min</b><span>Time limit</span></div><div><Icon name="target"/><b>75</b><span>Maximum marks</span></div></div><div className="scoring-box"><h4>Marking scheme</h4><div><span>Correct answer</span><b className="green">+1.5 marks</b></div><div><span>Incorrect answer</span><b className="red">−0.5 marks</b></div><div><span>Skipped question</span><b>0 marks</b></div></div><button className="btn btn-primary start-wide" onClick={startMock}>Begin mock examination <Icon name="arrow"/></button></div><div className="mock-side"><div className="panel"><h3>Before you begin</h3><ul className="rules"><li>All 50 questions are selected from the supplied assignment bank.</li><li>Each question has one accepted answer.</li><li>You can navigate between questions and mark them for review.</li><li>Unanswered questions receive zero marks.</li><li>Submitting ends the attempt and saves your result locally.</li></ul></div><div className="panel coverage"><h3>Question bank coverage</h3>{WEEK_INFO.map(w=><div className="coverage-row"><span>Week {String(w.week).padStart(2,"0")}</span><div><i style={{width:`${weekCounts[w.week]/10*100}%`}}/></div><b>{weekCounts[w.week]}</b></div>)}</div></div></div></>}
    {page==="new"&&<><div className="page-intro"><span className="eyebrow">GO BEYOND THE ASSIGNMENTS</span><h1>New questions</h1><p>Fresh, scenario-based MCQs created from the concepts covered in the assignment material.</p></div><div className="new-hero"><div><div className="new-chip"><Icon name="spark"/> FRESH PRACTICE SET</div><h2>Apply concepts in new situations.</h2><p>These questions are newly authored for practice. They are not official assignment questions or a substitute for the missing syllabus.</p><button className="btn btn-light" onClick={startNew}>Start new questions <Icon name="arrow"/></button></div><div className="new-number"><b>{newQuestions.length}</b><span>new questions</span><small>Across supplied topics</small></div></div><div className="section-heading"><div><span className="eyebrow">QUESTION TOPICS</span><h2>Explore by week</h2></div></div><div className="topic-grid">{WEEK_INFO.filter(w=>newQuestions.some(q=>q.week===w.week)).map(w=><button className="topic-card" onClick={()=>begin("new",shuffle(newQuestions.filter(q=>q.week===w.week)),`New questions · Week ${w.week}`)}><span>WEEK {String(w.week).padStart(2,"0")}</span><b>{w.title}</b><small>{newQuestions.filter(q=>q.week===w.week).length} questions <Icon name="arrow"/></small></button>)}</div></>}
    {page==="history"&&<><div className="page-intro"><span className="eyebrow">YOUR PERFORMANCE</span><h1>Attempt history</h1><p>Review your recent practice and mock-test results saved on this device.</p></div><div className="history-filters"><button className={filter==="all"?"selected":""} onClick={()=>setFilter("all")}>All attempts</button><button className={filter==="week"?"selected":""} onClick={()=>setFilter("week")}>Week practice</button><button className={filter==="mock"?"selected":""} onClick={()=>setFilter("mock")}>Mock tests</button><button className={filter==="new"?"selected":""} onClick={()=>setFilter("new")}>New questions</button></div><div className="panel history-list">{filteredHistory.length?filteredHistory.map(h=><HistoryRow key={h.id} item={h}/>):<Empty text="No attempts in this filter yet. Complete a quiz to see your results here."/>}</div></>}
   </div>
  </main>
 </div>;
}

function WeekCard({item,count,done,onClick}){
 const locked=!count;
 return <button className={`week-card ${locked?"locked":""}`} onClick={onClick} disabled={locked}><div className="week-card-top"><span className="week-label">WEEK {String(item.week).padStart(2,"0")}</span>{done?<span className="completed"><Icon name="check"/> Practiced</span>:<span className="week-count">{count?`${count} MCQs`:"Awaiting content"}</span>}</div><h3>{item.title}</h3><p>{item.tag}</p><div className="week-card-bottom"><span>{count?`Start practice`:"Questions not received"}</span>{count>0&&<span className="round-arrow"><Icon name="arrow"/></span>}</div></button>
}
function HistoryRow({item}){
 const date=new Date(item.date);
 return <div className="history-row"><div className={`history-type ${item.type}`}>{item.type==="mock"?<Icon name="target"/>:item.type==="new"?<Icon name="spark"/>:<Icon name="book"/>}</div><div className="history-info"><b>{item.title}</b><small>{date.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})} · {item.total} questions</small></div><div className="history-score"><b>{fmt(item.score)} <small>/ {fmt(item.max)}</small></b><span>{item.correct} correct · {item.wrong} wrong · {item.skipped} skipped</span></div></div>
}
function Empty({text}){return <div className="empty"><div>◌</div><p>{text}</p></div>}
export default App;
