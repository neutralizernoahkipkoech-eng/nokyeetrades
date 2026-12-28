// NOKYEE AUTH + ACADEMY — Email/Password, Academy for new accounts
var academyLessons=[
 {title:"What is a Candlestick?",icon:"🕯️",time:"1 min",visual:'<div class="acadVisual"><div class="candleDemo"><div class="cdCol"><span class="cdLabel up">GREEN = UP</span><div class="cdCandle upC"><i></i></div><small>Close higher than Open</small></div><div class="cdArrow">→</div><div class="cdCol"><span class="cdLabel down">RED = DOWN</span><div class="cdCandle downC"><i></i></div><small>Close lower than Open</small></div></div><div class="acadCaption">BUY wins on <b class="up">green</b> • SELL wins on <b class="down">red</b></div></div>',body:"<p>Each candle is one time period: <b>1m 5m 15m 1H 4H 1D</b>.</p><p>When countdown hits <b>00:00</b>, candle closes. Draw rectangles/arrows to plan before you trade.</p>"},
 {title:"BUY, SELL & Market Insight",icon:"📈",time:"1 min",visual:'<div class="acadVisual"><div class="signalDemo"><div class="sigBox buyBox">▲ BUY<span>72% UPTREND</span></div><div class="sigBox waitBox">WAIT<span>52% No edge</span></div><div class="sigBox sellBox">▼ SELL<span>71% DOWNTREND</span></div></div></div>',body:"<p><b>Market Insight</b> analyzes trend + RSI. WAIT = no direction, professionals wait. You do not have to trade every candle.</p><p>Use top bar: <b>SELL | 0.01 | BUY</b>. Tap 0.01 to edit stake, SL and TP.</p>"},
 {title:"Stake, TP & SL",icon:"🎯",time:"1 min",visual:'<div class="acadVisual"><div class="riskBar"><span></span></div><div class="riskLabels"><span>Stake $5</span><span>Balance $10,000</span></div><div class="riskCards"><div><small>Take Profit</small><b class="up">+$10</b></div><div><small>Stop Loss</small><b class="down">-$5</b></div><div><small>Risk</small><b>0.05%</b></div></div></div>',body:"<p><b>Stake</b> start $5. <b>TP</b> target, <b>SL</b> max loss. Set before BUY/SELL.</p>"},
 {title:"How to Manage Risk",icon:"🛡️",time:"2 min",visual:'<div class="acadVisual"><div class="riskCards"><div><small>Per Trade</small><b class="up">Max 2%</b></div><div><small>Per Day</small><b class="down">Stop -5%</b></div><div><small>Win Goal</small><b>+3% Stop</b></div></div><div class="acadCaption">Protect capital first</div></div>',body:"<p><b>2% Rule:</b> max 2% per trade.</p><p><b>Daily limit:</b> lose 5% stop, win 3% consider stopping. No revenge trading.</p><p><b>Plan:</b> draw, check Insight, set stake/TP/SL, click once. Check Trade + History after.</p>"},
 {title:"Demo, Real, Copy & Wallet",icon:"💰",time:"1 min",visual:'<div class="acadVisual"><div class="signalDemo"><div class="sigBox buyBox">DEMO<span>$10,000</span></div><div class="sigBox waitBox">⇄ Switch<span>More tab</span></div><div class="sigBox sellBox">REAL<span>Deriv</span></div></div></div>',body:"<p>You start <b>Demo $10,000</b> after Academy. Balance shows under <b>Trade</b> at bottom.</p><p>Switch Demo ⇄ Real, Wallet, Copy NOKYEE and Academy replay are in <b>More</b> tab. Quotes has Forex, Gold, Crypto and Stocks.</p>"}
];
var academyStep=0,pendingUser=null,authMode="register",pendingIsNew=false;
function getUsers(){try{return JSON.parse(localStorage.getItem("nokyee_users")||"{}");}catch(e){return {};}}
function saveUsers(u){localStorage.setItem("nokyee_users",JSON.stringify(u));}
function hashPass(p){var h=0;for(var i=0;i<p.length;i++){h=((h<<5)-h)+p.charCodeAt(i);h|=0;}return "h"+h;}
function setAuthMode(m,btn){
  authMode=m;
  var tabs=document.querySelectorAll(".authTab");
  for(var i=0;i<tabs.length;i++)tabs[i].classList.toggle("active",tabs[i]===btn);
  document.getElementById("nameField").style.display=(m==="register"?"block":"none");
  document.getElementById("authBtn").textContent=(m==="register"?"Start Academy →":"Login to Trading →");
  document.getElementById("authTitle").innerHTML=(m==="register"?'Learn first.<br><span>Trade smart.</span>':'Welcome back.<br><span>Trade smart.</span>');
  document.getElementById("authMsg").textContent="";
}
function authError(msg){var e=document.getElementById("authMsg");if(e){e.textContent=msg;e.style.color="#FF5C6C";}}
function startJourney(){
  var name=document.getElementById("loginName").value.trim();
  var email=document.getElementById("loginEmail").value.trim().toLowerCase();
  var pass=document.getElementById("loginPass").value;
  if(!email||email.indexOf("@")===-1||email.indexOf(".")===-1)return authError("Enter a valid email");
  if(!pass||pass.length<6)return authError("Password must be at least 6 characters");
  var users=getUsers();
  if(authMode==="register"){
    if(!name)return authError("Enter your name");
    if(users[email])return authError("Account exists. Click Login tab above.");
    pendingUser={name:name,email:email,pass:hashPass(pass),academyDone:false};
    pendingIsNew=true;
    document.getElementById("loginGate").classList.add("hidden");
    showAcademy(true);
  }else{
    var u=users[email];
    if(!u)return authError("No account with this email. Create account first.");
    if(u.pass!==hashPass(pass))return authError("Wrong password");
    pendingUser=u;
    pendingIsNew=false;
    if(!u.academyDone){
      document.getElementById("loginGate").classList.add("hidden");
      showAcademy(true);
    }else{
      createAccountAndEnter();
    }
  }
}
function createAccountAndEnter(){
  if(!pendingUser)return;
  var users=getUsers();
  pendingUser.academyDone=true;
  users[pendingUser.email]=pendingUser;
  saveUsers(users);
  localStorage.setItem("nokyee_email",pendingUser.email);
  localStorage.setItem("nokyee_user",pendingUser.name);
  document.getElementById("loginName").value=pendingUser.name;
  if(pendingIsNew){
    // Only NEW account gets fresh $10,000 Demo
    var bal=document.getElementById("loginBal");if(bal)bal.value="10000";
    if(typeof _origLoginDemo==="function")_origLoginDemo();
  }else{
    // Returning user: keep saved balance/positions, just enter
    try{userName=pendingUser.name;}catch(e){}
    if(typeof hideGate==="function")hideGate();
    if(typeof updateBalanceDisplay==="function")updateBalanceDisplay();
    if(typeof renderPositions==="function")renderPositions();
    if(typeof syncTradeBalance==="function")syncTradeBalance();
  }
  pendingIsNew=false;
  hideAcademy();
  document.getElementById("loginGate").classList.add("hidden");
  setTimeout(function(){if(typeof fitChart==="function")fitChart();if(typeof resubscribeAllTicks==="function")resubscribeAllTicks();},400);
  setTimeout(function(){if(typeof fitChart==="function")fitChart();},1200);
  document.body.classList.remove("gate-open");
  if(typeof showToast==="function")showToast("✅ Welcome "+pendingUser.name+(typeof money==="function"?" • "+money(balance):""),true);
}
function showAcademy(force){
  academyStep=0;
  var a=document.getElementById("academyGate");
  if(a)a.classList.remove("hidden");
  document.body.classList.add("gate-open");
  renderLesson();
}
function hideAcademy(){var a=document.getElementById("academyGate");if(a)a.classList.add("hidden");document.body.classList.remove("gate-open");}
function renderLesson(){
  var box=document.getElementById("academyBody");if(!box)return;
  var l=academyLessons[academyStep],pct=Math.round((academyStep+1)/academyLessons.length*100),dots="";
  for(var i=0;i<academyLessons.length;i++)dots+='<span class="acadDot'+(i===academyStep?" active":"")+'"></span>';
  var who=pendingUser?pendingUser.name:(typeof userName!=="undefined"?userName:"");
  box.innerHTML='<div class="acadProgress"><div style="width:'+pct+'%"></div></div><small class="muted">Welcome '+who+' • Lesson '+(academyStep+1)+' of '+academyLessons.length+' • '+l.time+'</small><h2>'+l.icon+' '+l.title+'</h2>'+l.visual+'<div class="acadText">'+l.body+'</div><div class="acadDots">'+dots+'</div><div class="acadNav">'+(academyStep>0?'<button class="btn dark" onclick="prevLesson()">← Back</button>':'<span></span>')+'<button class="btn teal big" onclick="nextLesson()">'+(academyStep===academyLessons.length-1?"Choose Risk Profile →":"Next →")+'</button></div>';
}
function nextLesson(){academyStep++;if(academyStep>=academyLessons.length){finishAcademy();return;}renderLesson();}
function prevLesson(){if(academyStep>0){academyStep--;renderLesson();}}
function resetAcademy(){pendingUser=null;pendingIsNew=false;showAcademy(true);}
var _origLoginDemo=window.loginDemo;
var _origLogout=window.logoutToGate;
window.logoutToGate=function(){
  localStorage.removeItem("nokyee_want_real");
  if(typeof _origLogout==="function")_origLogout();
  pendingUser=null;pendingIsNew=false;
  document.body.classList.add("gate-open");
  var p=document.getElementById("loginPass");if(p)p.value="";
  if(typeof syncTradeBalance==="function")syncTradeBalance();
};
window.addEventListener("load",function(){
  setTimeout(function(){
    var gate=document.getElementById("loginGate");
    if(gate&&!gate.classList.contains("hidden"))document.body.classList.add("gate-open");
  },400);
});
// RISK PROFILE
var selectedRisk=localStorage.getItem("nokyee_risk_profile")||"balanced";
var RISK_PROFILES={
  conservative:{stake:2,tp:4,sl:2,label:"Conservative"},
  balanced:{stake:5,tp:10,sl:5,label:"Balanced"},
  aggressive:{stake:10,tp:20,sl:10,label:"Aggressive"}
};
if(!RISK_PROFILES[selectedRisk])selectedRisk="balanced";
function selectRiskProfile(name,btn){
  selectedRisk=name;
  var cards=document.querySelectorAll(".riskCard");
  for(var i=0;i<cards.length;i++)cards[i].classList.toggle("active",cards[i]===btn);
}
function showSetup(){
  hideAcademy();
  // Preselect risk chosen on landing page
  selectedRisk=localStorage.getItem("nokyee_risk_profile")||selectedRisk;
  if(!RISK_PROFILES[selectedRisk])selectedRisk="balanced";
  var names=["conservative","balanced","aggressive"];
  var cards=document.querySelectorAll(".riskCard");
  for(var i=0;i<cards.length;i++)cards[i].classList.toggle("active",names[i]===selectedRisk);
  var s=document.getElementById("setupGate");
  if(s)s.classList.remove("hidden");
  document.body.classList.add("gate-open");
}
function finishSetup(){
  var r=RISK_PROFILES[selectedRisk];
  localStorage.setItem("nokyee_risk_profile",selectedRisk);
  var s=document.getElementById("setupGate");
  if(s)s.classList.add("hidden");
  createAccountAndEnter();
  setTimeout(function(){
    document.getElementById("stake").value=r.stake;
    document.getElementById("tp").value=r.tp;
    document.getElementById("sl").value=r.sl;
    if(typeof updateRisk==="function")updateRisk();
    if(typeof syncOrderBar==="function")syncOrderBar();
    if(typeof showToast==="function")showToast("✅ "+r.label+" • Stake $"+r.stake,true);
    var msg=document.getElementById("tradeMsg");
    if(msg)msg.textContent="🎓 Academy done • "+r.label+" profile • Check Insight, then BUY or SELL.";
    showGuide();
  },300);
}
function finishAcademy(){
  if(pendingUser){showSetup();return;}
  hideAcademy();
  if(typeof showToast==="function")showToast("🎓 Academy complete",true);
}
function skipAcademy(){
  if(confirm("Skip Academy? You can replay from More tab anytime.")){
    if(pendingUser)showSetup();else hideAcademy();
  }
}
// GUIDED FIRST TRADE
var guideStep=1;
function showGuide(){
  if(localStorage.getItem("nokyee_first_trade_done"))return;
  guideStep=1;updateGuide();
  var g=document.getElementById("firstTradeGuide");
  if(g)g.classList.remove("hidden");
}
function hideGuide(){
  var g=document.getElementById("firstTradeGuide");
  if(g)g.classList.add("hidden");
  document.body.classList.remove("guide-insight","guide-draw","guide-trade");
}
function updateGuide(){
  for(var i=1;i<=3;i++){
    var el=document.getElementById("fg"+i);
    if(el)el.classList.toggle("active",i===guideStep);
  }
  document.body.classList.toggle("guide-insight",guideStep===1);
  document.body.classList.toggle("guide-draw",guideStep===2);
  document.body.classList.toggle("guide-trade",guideStep===3);
}
function guideNext(){
  if(guideStep<3){guideStep++;updateGuide();}
  else hideGuide();
}
setInterval(function(){
  if(localStorage.getItem("nokyee_first_trade_done"))return;
  var hasTrade=false;
  try{hasTrade=(typeof positions!=="undefined"&&positions.length>0);}catch(e){}
  var t=document.getElementById("totalTrades");
  if(t&&parseInt(t.textContent)>0)hasTrade=true;
  if(hasTrade){
    localStorage.setItem("nokyee_first_trade_done","1");
    hideGuide();
    if(typeof showToast==="function")showToast("🎉 First trade done! Check Trade tab.",true);
  }
},1000);