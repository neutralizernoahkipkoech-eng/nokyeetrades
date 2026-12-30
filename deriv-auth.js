// NOKYEE TRADES — deriv-auth.js — Deriv OAuth PKCE + Balance/Wallet/Cashier + Real Contracts
var DERIV_CLIENT_ID = "359oh8nWKIz7FKyBwYgOD";
var DERIV_PARTNER_LINK="https://t.deriv.link/?t=UHSWM5UXR8CL";
function openDerivPartnerSignup(){connectWithDerivOAuth("signup");}
var DERIV_API = "https://api.derivws.com";
window.derivAccounts = [];
window.derivSelectedAccount = null;
window.derivWs = null;
window.derivWsReady = false;
window.derivReqId = 0;
window.derivPending = {};
window.derivOpenContracts = {};

// Whitelist in Deriv Dashboard exactly:
// http://localhost:5500/  http://127.0.0.1:5500/  https://nokyeetrades.netlify.app/  https://nokyeetrades.vercel.app/
function getRedirectUri(){return window.location.origin+"/";}
function base64UrlEncode(buffer){var bytes=new Uint8Array(buffer),str="";for(var i=0;i<bytes.length;i++)str+=String.fromCharCode(bytes[i]);return btoa(str).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function randomString(length){length=length||64;var chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~",values=crypto.getRandomValues(new Uint8Array(length)),out="";for(var i=0;i<values.length;i++)out+=chars[values[i]%chars.length];return out;}
function setMsg(msg){var el=document.getElementById("tradeMsg");if(el)el.textContent=msg;if(typeof showToast==="function")showToast(msg,msg.indexOf("✅")===0);}
function setChip(text){var el=document.getElementById("userChip");if(el)el.textContent=text;}
function hideGateSafe(){var g=document.getElementById("loginGate");if(g)g.classList.add("hidden");document.body.classList.remove("gate-open");if(typeof hideGate==="function"){try{hideGate();}catch(e){}}}

function syncRealEverywhere(){
  try{
    if(typeof updateBalanceDisplay==="function")updateBalanceDisplay();
    if(typeof syncTradeBalance==="function")syncTradeBalance();
    if(typeof renderMt5Trade==="function"&&typeof mt5Screen!=="undefined"&&mt5Screen==="trade")renderMt5Trade();
    if(typeof renderMt5More==="function"&&typeof mt5Screen!=="undefined"&&mt5Screen==="more")renderMt5More();
    if(typeof renderWallet==="function"){
      var w=document.getElementById("walletDrawer");
      if(w&&!w.classList.contains("hidden"))renderWallet();
    }
  }catch(e){console.log(e);}
}

// ---------- CONNECT ----------
async function connectWithDerivOAuth(mode){
  try{
    localStorage.setItem("nokyee_want_real","1");
    var codeVerifier=randomString(64),state=randomString(32);
    var digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(codeVerifier));
    var redirectUri=getRedirectUri();
    sessionStorage.setItem("deriv_code_verifier",codeVerifier);
    sessionStorage.setItem("deriv_oauth_state",state);
    sessionStorage.setItem("deriv_redirect_uri",redirectUri);
    console.log("DERIV LOGIN redirect_uri =",redirectUri);
    var params=new URLSearchParams({response_type:"code",client_id:DERIV_CLIENT_ID,redirect_uri:redirectUri,scope:"trade account_manage",state:state,code_challenge:base64UrlEncode(digest),code_challenge_method:"S256"});
    params.set("t","UHSWM5UXR8CL");
    if(mode==="signup")params.set("prompt","registration");
    window.location.href="https://auth.deriv.com/oauth2/auth?"+params.toString();
  }catch(e){console.error(e);setMsg("Login failed to start. Try again.");}
}
async function refreshDerivToken(){
  var refresh=localStorage.getItem("deriv_refresh_token");
  if(!refresh)return false;
  try{
    var body=new URLSearchParams({grant_type:"refresh_token",client_id:DERIV_CLIENT_ID,refresh_token:refresh});
    var res=await fetch("https://auth.deriv.com/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body});
    var data=await res.json();
    if(!res.ok||!data.access_token)return false;
    localStorage.setItem("deriv_access_token",data.access_token);
    if(data.refresh_token)localStorage.setItem("deriv_refresh_token",data.refresh_token);
    if(data.expires_in)localStorage.setItem("deriv_token_expiry",String(Date.now()+data.expires_in*1000));
    return true;
  }catch(e){console.error(e);return false;}
}
async function ensureDerivToken(){
  if(getDerivToken()&&!isTokenExpired())return true;
  if(await refreshDerivToken())return true;
  return false;
}

// ---------- ACCOUNTS + BALANCE ----------
async function loadDerivAccounts(force){if(!force&&window._derivAccountsLoaded&&window.derivAccounts&&window.derivAccounts.length){applyDerivBalance();return window.derivAccounts;}if(window._derivAccountsLoading)return null;window._derivAccountsLoading=true;
  if(!(await ensureDerivToken()))return null;
  var token=getDerivToken();if(!token)return null;
  try{
    var res=await fetch(DERIV_API+"/trading/v1/options/accounts",{headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"}});
    var data=await res.json();
    console.log("DERIV ACCOUNTS:",data);
    if(!res.ok){console.error("Deriv accounts failed",data);setMsg("Deriv connected, but balance failed to load.");return null;}
    var list=data.data||data.accounts||data||[];
    if(!Array.isArray(list))list=[list];
    window.derivAccounts=list;
    var previousId=window.derivSelectedAccount?derivAccountId(window.derivSelectedAccount):localStorage.getItem("deriv_account_id");
    var selected=null,real=null,realUsd=null;
    for(var i=0;i<list.length;i++){
      var t=(list[i].account_type||list[i].type||"").toLowerCase();
      var cur=(list[i].currency||"").toUpperCase();
      if(previousId&&derivAccountId(list[i])===previousId)selected=list[i];
      if(t==="real"&&cur==="USD"&&!realUsd)realUsd=list[i];
      if(t==="real"&&!real)real=list[i];
    }
    window.derivSelectedAccount=selected||realUsd||real||list[0]||null;
    if(window.derivSelectedAccount)localStorage.setItem("deriv_account_id",derivAccountId(window.derivSelectedAccount));
    window._derivAccountsLoaded=true;window._derivAccountsLoading=false;applyDerivBalance();return list;
  }catch(e){window._derivAccountsLoading=false;console.error(e);return null;}
}
function selectDerivAccount(id){
  for(var i=0;i<window.derivAccounts.length;i++){
    if(derivAccountId(window.derivAccounts[i])===id){
      window.derivSelectedAccount=window.derivAccounts[i];
      localStorage.setItem("deriv_account_id",id);
      closeDerivWs();
      applyDerivBalance();
      setMsg("✅ Deriv account "+id+" • $"+derivBalance(window.derivSelectedAccount).toFixed(2));
      return;
    }
  }
}
function derivAccountId(a){return a?(a.account_id||a.id||a.loginid||""):"";}
function derivBalance(a){return a?Number(a.balance||0):0;}
function derivCurrency(a){return a?(a.currency||"USD"):"USD";}
function applyDerivBalance(){
  var a=window.derivSelectedAccount;if(!a)return;
  if(typeof syncRealPositions==="function")syncRealPositions();
  var bal=derivBalance(a),cur=derivCurrency(a),id=derivAccountId(a);
  if(typeof setDerivBalance==="function")setDerivBalance(bal);
  try{realBalance=bal;}catch(e){}
  var wantReal=localStorage.getItem("nokyee_want_real")==="1";
  if(wantReal&&typeof mode!=="undefined"&&mode!=="real"&&typeof setMode==="function"){
    setMode("real");
  }
  if(typeof mode!=="undefined"&&mode==="real"){
    try{balance=bal;}catch(e){}
    var b=document.getElementById("balance");
    if(b)b.textContent="$"+bal.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
    var m=document.getElementById("modeLabel");
    if(m)m.textContent="REAL • "+cur+(id?" • "+id:"");
    var rb=document.getElementById("realBtn"),db=document.getElementById("demoBtn");
    if(rb)rb.classList.add("active");
    if(db)db.classList.remove("active");
  }
  setChip("👤 Deriv • "+id+" ▾");
  renderDerivWallet();
  syncRealEverywhere();
}
function renderDerivWallet(){
  var body=document.getElementById("walletBody");if(!body||!window.derivAccounts.length)return;
  var old=document.getElementById("derivWalletBox");if(old)old.remove();
  var html='<div id="derivWalletBox" style="background:#0F1930;border:1px solid #22304F;border-radius:16px;padding:16px;margin-bottom:14px">';
  html+='<h4 style="margin:0 0 10px">🔴 Deriv Real Account</h4>';
  window.derivAccounts.forEach(function(a){
    var id=derivAccountId(a);
    var sel=window.derivSelectedAccount&&id===derivAccountId(window.derivSelectedAccount);
    html+='<div onclick="selectDerivAccount(\''+id+'\')" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #22304F;cursor:pointer"><span>'+id+(sel?' <span style="color:#00C2A8">✓ Active</span>':'')+'<br><small style="color:#64748B">'+(a.account_type||a.type||"")+' • '+derivCurrency(a)+' • Tap to select</small></span><b>$'+derivBalance(a).toLocaleString(undefined,{minimumFractionDigits:2})+'</b></div>';
  });
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">';
  html+='<button class="btn teal" onclick="derivDeposit()">➕ Deposit</button>';
  html+='<button class="btn dark" onclick="derivWithdraw()">➖ Withdraw</button></div>';
  html+='<button class="btn dark" style="width:100%;margin-top:10px" onclick="loadDerivAccounts(true)">🔄 Refresh Balance</button>';
  html+='<small style="color:#64748B;display:block;margin-top:10px;text-align:center">Deposit/Withdraw opens Deriv Cashier securely.</small></div>';
  body.insertAdjacentHTML("afterbegin",html);
}
function derivDeposit(){window.open("https://app.deriv.com/cashier/deposit","_blank");}
function derivWithdraw(){window.open("https://app.deriv.com/cashier/withdrawal","_blank");}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&isDerivLoggedIn())loadDerivAccounts(true);});
setInterval(function(){if(isDerivLoggedIn())loadDerivAccounts(true);},30000);

// ---------- REAL CONTRACTS WEBSOCKET ----------
function closeDerivWs(){
  try{if(window.derivWs)window.derivWs.close();}catch(e){}
  window.derivWs=null;window.derivWsReady=false;
}
function derivWsSend(payload){
  return new Promise(function(resolve,reject){
    if(!window.derivWs||window.derivWs.readyState!==1){reject(new Error("Deriv trade connection not ready"));return;}
    var reqId=++window.derivReqId;
    payload.req_id=reqId;
    window.derivPending[reqId]={resolve:resolve,reject:reject};
    window.derivWs.send(JSON.stringify(payload));
    setTimeout(function(){
      if(window.derivPending[reqId]){
        delete window.derivPending[reqId];
        reject(new Error("Deriv request timed out"));
      }
    },20000);
  });
}
async function connectDerivTradeWs(){
  if(window.derivWs&&window.derivWs.readyState===1&&window.derivWsReady)return true;
  if(!(await ensureDerivToken()))throw new Error("Login with Deriv first");
  if(!window.derivSelectedAccount)await loadDerivAccounts(true);
  var otpRes=await fetch(DERIV_API+"/trading/v1/options/accounts/"+derivAccountId(window.derivSelectedAccount)+"/otp",{method:"POST",headers:{"Authorization":"Bearer "+getDerivToken()}});var otpData=await otpRes.json().catch(function(){return null;});var wsUrl=otpData&&otpData.data&&otpData.data.url;if(!wsUrl)throw new Error((otpData&&otpData.error&&(otpData.error.message||otpData.error.code))||"Deriv OTP failed");
  return new Promise(function(resolve,reject){
    var ws=new WebSocket(wsUrl);
    window.derivWs=ws;window.derivWsReady=false;
    var settled=false;
    ws.onopen=function(){window.derivWsReady=true;settled=true;resolve(true);};
    ws.onmessage=function(event){
      var data=null;try{data=JSON.parse(event.data);}catch(e){return;}
      console.log("DERIV WS:",data);
      if(data.req_id&&window.derivPending[data.req_id]){
        var p=window.derivPending[data.req_id];
        delete window.derivPending[data.req_id];
        if(data.error)p.reject(new Error(data.error.message||data.error.code||"Deriv error"));
        else p.resolve(data);
        return;
      }
      if(data.msg_type==="proposal_open_contract"&&data.proposal_open_contract){
        var c=data.proposal_open_contract;
        window.derivOpenContracts[c.contract_id]=c;
        if(typeof onDerivContractUpdate==="function")onDerivContractUpdate(c);
        if(c.is_sold||c.is_expired)setTimeout(loadDerivAccounts,800);
      }
      if(data.msg_type==="balance"&&data.balance){
        if(window.derivSelectedAccount)window.derivSelectedAccount.balance=Number(data.balance.balance||0);
        applyDerivBalance();
      }
    };
    ws.onerror=function(){if(!settled){settled=true;reject(new Error("Deriv trade connection failed"));}};
    ws.onclose=function(){window.derivWsReady=false;};
  });
}
async function derivProposal(spec){
  await connectDerivTradeWs();
  var payload={
    proposal:1,
    amount:Number(spec.amount),
    basis:"stake",
    contract_type:spec.contract_type,
    currency:derivCurrency(window.derivSelectedAccount),
    underlying_symbol:spec.symbol
  };
  if(spec.duration){payload.duration=Number(spec.duration);payload.duration_unit=spec.duration_unit||"t";}
  if(spec.barrier!==undefined&&spec.barrier!==null)payload.barrier=String(spec.barrier);
  if(spec.multiplier)payload.multiplier=Number(spec.multiplier);
  if(spec.take_profit||spec.stop_loss){
    payload.limit_order={};
    if(spec.take_profit)payload.limit_order.take_profit=Number(spec.take_profit);
    if(spec.stop_loss)payload.limit_order.stop_loss=Number(spec.stop_loss);
  }
  var data=await derivWsSend(payload);
  return data.proposal;
}
async function derivBuyContract(spec){
  var proposal=await derivProposal(spec);
  if(!proposal||!proposal.id)throw new Error("No Deriv proposal returned");
  var data=await derivWsSend({buy:proposal.id,price:Number(proposal.ask_price||spec.amount)});
  var buy=data.buy;
  if(buy&&buy.contract_id){
    derivSubscribeContract(buy.contract_id);
    setTimeout(loadDerivAccounts,800);
  }
  return buy;
}
function derivSubscribeContract(contractId){
  if(!window.derivWs||window.derivWs.readyState!==1)return;
  window.derivWs.send(JSON.stringify({proposal_open_contract:1,contract_id:Number(contractId),subscribe:1}));
}
async function derivSellContract(contractId){
  await connectDerivTradeWs();
  var data=await derivWsSend({sell:Number(contractId),price:0});
  setTimeout(loadDerivAccounts,800);
  return data.sell;
}
async function derivPortfolio(){
  await connectDerivTradeWs();
  var data=await derivWsSend({portfolio:1});
  return (data.portfolio&&data.portfolio.contracts)||[];
}
function derivSubscribeBalance(){
  if(!window.derivWs||window.derivWs.readyState!==1)return;
  window.derivWs.send(JSON.stringify({balance:1,subscribe:1}));
}

// ---------- CALLBACK ----------
async function handleDerivOAuthCallback(){
  console.log("DERIV CALLBACK:",window.location.href);
  var params=new URLSearchParams(window.location.search);
  var code=params.get("code"),returnedState=params.get("state"),error=params.get("error");
  if(error){
    var desc=params.get("error_description")||"";
    console.error("DERIV ERROR:",error,desc);
    alert("Deriv login error:\n"+error+"\n"+desc+"\n\nRedirect sent: "+(sessionStorage.getItem("deriv_redirect_uri")||getRedirectUri()));
    setMsg("Deriv login error: "+error+" "+desc);
    window.history.replaceState({},document.title,window.location.pathname);return;
  }
  if(!code){
    if(await ensureDerivToken()){
      setChip("👤 Deriv • Connected");
      if(localStorage.getItem("nokyee_want_real")==="1"&&typeof setMode==="function")setMode("real");
      var hasUser=localStorage.getItem("nokyee_user");
      if(hasUser&&hasUser!=="Guest")hideGateSafe();
      loadDerivAccounts(true);
    }else if(getDerivToken()&&isTokenExpired()){
      localStorage.removeItem("deriv_access_token");localStorage.removeItem("deriv_token_expiry");
      localStorage.removeItem("nokyee_want_real");
    }
    return;
  }
  if(returnedState!==sessionStorage.getItem("deriv_oauth_state")){
    setMsg("Login security check failed. Try again.");
    window.history.replaceState({},document.title,window.location.pathname);return;
  }
  setMsg("Connecting to Deriv... please wait.");
  var redirectUri=sessionStorage.getItem("deriv_redirect_uri")||getRedirectUri();
  var body=new URLSearchParams({grant_type:"authorization_code",client_id:DERIV_CLIENT_ID,code:code,redirect_uri:redirectUri,code_verifier:sessionStorage.getItem("deriv_code_verifier")||""});
  try{
    var res=await fetch("https://auth.deriv.com/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body});
    var data=await res.json();
    if(!res.ok||!data.access_token){
      alert("Deriv token error:\n"+(data.error||"")+"\n"+(data.error_description||""));
      setMsg("Deriv login failed: "+(data.error_description||data.error||"token exchange failed"));
      window.history.replaceState({},document.title,window.location.pathname);return;
    }
    localStorage.setItem("deriv_access_token",data.access_token);
    if(data.refresh_token)localStorage.setItem("deriv_refresh_token",data.refresh_token);
    if(data.expires_in)localStorage.setItem("deriv_token_expiry",String(Date.now()+data.expires_in*1000));
    localStorage.setItem("nokyee_user","Deriv Trader");
    localStorage.setItem("nokyee_want_real","1");
    sessionStorage.removeItem("deriv_code_verifier");sessionStorage.removeItem("deriv_oauth_state");sessionStorage.removeItem("deriv_redirect_uri");
    window.history.replaceState({},document.title,window.location.pathname);
    try{userName="Deriv Trader";}catch(e){}
    hideGateSafe();
    await loadDerivAccounts(true);
    if(typeof setMode==="function")setMode("real");
    applyDerivBalance();
    syncRealEverywhere();
    setMsg("✅ Connected to Deriv. Real balance: $"+derivBalance(window.derivSelectedAccount).toFixed(2));
  }catch(e){console.error(e);setMsg("Network error during Deriv login.");window.history.replaceState({},document.title,window.location.pathname);}
}

// ---------- LOGOUT / HELPERS ----------
function logoutDeriv(){
  closeDerivWs();
  localStorage.removeItem("deriv_access_token");localStorage.removeItem("deriv_refresh_token");
  localStorage.removeItem("deriv_token_expiry");localStorage.removeItem("nokyee_user");
  localStorage.removeItem("nokyee_want_real");localStorage.removeItem("deriv_account_id");
  window.derivAccounts=[];window.derivSelectedAccount=null;window.derivOpenContracts={};
  try{realBalance=0;}catch(e){}
  setChip("👤 Guest ▾");
  if(typeof setMode==="function")setMode("demo");
  syncRealEverywhere();
  if(typeof showGate==="function")showGate();
  else{var g=document.getElementById("loginGate");if(g)g.classList.remove("hidden");document.body.classList.add("gate-open");}
}
function getDerivToken(){return localStorage.getItem("deriv_access_token")||"";}
function isTokenExpired(){var expiry=parseInt(localStorage.getItem("deriv_token_expiry")||"0",10);return expiry>0&&Date.now()>=expiry;}
function isDerivLoggedIn(){return !!getDerivToken()&&!isTokenExpired();}

window.addEventListener("DOMContentLoaded",handleDerivOAuthCallback);
window.addEventListener("DOMContentLoaded",function(){
  var q=new URLSearchParams(window.location.search);
  if(q.get("deriv")==="signup"&&!q.get("code")){
    window.history.replaceState({},document.title,window.location.pathname);
    if(!isDerivLoggedIn())openDerivPartnerSignup();
  }
});
