// ====== PASTE YOUR DERIV APP ID HERE AFTER HOSTING ======
const DERIV_APP_ID = "";
// ========================================================

let mode = "DEMO";
let demoBalance = Number(localStorage.getItem("demoBalance")) || 100000;
let liveBalance = 0;
let liveCurrency = "KES";
let price = 1000;
let prices = Array.from({length:80}, () => 1000 + (Math.random()-0.5)*10);
let trades = JSON.parse(localStorage.getItem("trades") || "[]");
let volatility = "R_100";
let ws = null;
let mouse = null;
let realFeed = false;
let fallbackTimer = null;
let digitHistory = [];
let lastDigitValue = 0;
let derivAuthorized = false;
let derivLoginId = "";

function money(n, cur) {
  return Number(n).toLocaleString(undefined,{maximumFractionDigits:2}) + " " + (cur || "KES");
}
function currentUser() { return JSON.parse(localStorage.getItem("currentUser") || "null"); }
function getDerivToken() {
  return localStorage.getItem("derivToken") || localStorage.getItem("deriv_access_token");
}
function isLoggedIn() { return !!currentUser() || !!getDerivToken(); }
function updateDerivStatus() {
  const status = document.getElementById("derivStatus");
  const hint = document.getElementById("liveHint");

  if (derivAuthorized && derivLoginId) {
    if (status) {
      status.textContent =
        "Connected: " + derivLoginId + " | " + money(liveBalance, liveCurrency);
    }
    if (hint) hint.textContent = "Connected to Deriv";
  } else if (getDerivToken()) {
    if (status) status.textContent = "Deriv token saved. Authorizing live account...";
    if (hint) hint.textContent = "Authorizing Deriv account...";
  } else {
    if (status) status.textContent = "Not connected. Trading in DEMO mode.";
    if (hint) hint.textContent = "Connect your Deriv to see live balance";
  }
}

function showPage(name) {
  if (!isLoggedIn() && name !== "login" && name !== "register") name = "login";
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById("page-" + name).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(b =>
    b.classList.toggle("active", b.dataset.page === name));
  if (name === "trading") { drawChart(); moveDigitArrow(); }
  if (name === "dashboard") updateDashboard();
}

/* ===== LOGIN / SIGN UP ===== */
function getUsers() { return JSON.parse(localStorage.getItem("users") || "[]"); }
function updateAuthUI() {
  const u = currentUser();
  document.body.classList.toggle("logged-out", !isLoggedIn());
  document.getElementById("authBtn").textContent = isLoggedIn() ? "Logout" : "Login";
  document.getElementById("welcomeUser").textContent = u ? "Welcome, " + u.name : "";
  document.getElementById("accountInfo").textContent =
    u ? "Logged in as " + u.name + " (" + u.email + ")" :
    getDerivToken() ? "Logged in with Deriv." : "Not logged in.";
  updateDerivStatus();
}
function authButton() {
  if (isLoggedIn()) logout();
  else showPage("login");
}
function register() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;
  const msg = document.getElementById("regMsg");
  if (!name || !email || password.length < 4) {
    msg.textContent = "Enter name, email and a password of at least 4 characters.";
    return;
  }
  const users = getUsers();
  if (users.some(u => u.email === email)) {
    msg.textContent = "Account already exists. Please login.";
    return;
  }
  users.push({name, email, password});
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify({name, email}));
  updateAuthUI();
  showPage("dashboard");
}
function login() {
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const msg = document.getElementById("loginMsg");
  const user = getUsers().find(u => u.email === email && u.password === password);
  if (!user) {
    msg.textContent = "Wrong email or password. Sign up first if you are new.";
    return;
  }
  localStorage.setItem("currentUser", JSON.stringify({name:user.name, email:user.email}));
  updateAuthUI();
  showPage("dashboard");
}
function logout() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("derivToken");
  localStorage.removeItem("deriv_access_token");
  localStorage.removeItem("deriv_refresh_token");
  localStorage.removeItem("derivAccount");
  liveBalance = 0;
  liveCurrency = "KES";
  mode = "DEMO";
  derivAuthorized = false;
  derivLoginId = "";
  updateBalance();
  updateAuthUI();
  connectWS(true);
  showPage("login");
}
/* ===== END LOGIN / SIGN UP ===== */

function updateBalance() {
  document.getElementById("demoBal").textContent = money(demoBalance);
  document.getElementById("liveBal").textContent = money(liveBalance, liveCurrency);
  document.getElementById("headerBalance").textContent =
    mode === "DEMO" ? money(demoBalance) : money(liveBalance, liveCurrency);
  document.getElementById("modeLabel").textContent = mode;
  document.getElementById("tradeMode").textContent = mode;
  document.getElementById("demoBtn").classList.toggle("active", mode === "DEMO");
  document.getElementById("liveBtn").classList.toggle("active", mode === "LIVE");
  localStorage.setItem("demoBalance", demoBalance);
}
function updateDashboard() {
  const wins = trades.filter(t => t.includes("WIN")).length;
  const losses = trades.filter(t => t.includes("LOSS")).length;
  const total = wins + losses;
  document.getElementById("winRate").textContent =
    total ? Math.round(wins / total * 100) + "%" : "0%";
  document.getElementById("winLossText").textContent = wins + " wins / " + losses + " losses";
  document.getElementById("totalTrades").textContent = total;
  document.getElementById("dashMarket").textContent =
    document.getElementById("marketName").textContent;
  document.getElementById("dashPrice").textContent = price.toFixed(2);
  document.getElementById("dashDigit").textContent = lastDigitValue;
}
function setMode(m) {
  if (m === "LIVE" && !getDerivToken()) {
    alert("Connect your Deriv account first to use Live.");
    return;
  }
  mode = m;
  updateBalance();
  if (m === "LIVE" && !derivAuthorized) connectWS(true);
}
function connectDeriv() {
  if (typeof connectWithDerivOAuth === "function") {
    connectWithDerivOAuth();
    return;
  }
  if (!DERIV_APP_ID) {
    alert("Deriv App ID not added yet. Host the app on Netlify, create your App ID at api.deriv.com, then paste it at the top of app.js.");
    return;
  }
  window.location.href = "https://oauth.deriv.com/oauth2/authorize?app_id=" + DERIV_APP_ID;
}
function disconnectDeriv() {
  localStorage.removeItem("derivToken");
  localStorage.removeItem("deriv_access_token");
  localStorage.removeItem("deriv_refresh_token");
  localStorage.removeItem("derivAccount");
  liveBalance = 0;
  liveCurrency = "KES";
  mode = "DEMO";
  derivAuthorized = false;
  derivLoginId = "";
  updateBalance();
  updateAuthUI();
  connectWS(true);
  if (!isLoggedIn()) showPage("login");
}
function handleOAuthReturn() {
  const q = new URLSearchParams(window.location.search);
  if (q.get("token1")) {
    localStorage.setItem("derivToken", q.get("token1"));
    localStorage.setItem("derivAccount", q.get("acct1") || "");
    history.replaceState({}, "", window.location.pathname);
  }
  const accessToken = localStorage.getItem("deriv_access_token");
  if (accessToken && !localStorage.getItem("derivToken")) {
    localStorage.setItem("derivToken", accessToken);
  }
}
function setBarrier(d) {
  document.getElementById("barrier").value = d;
  document.querySelectorAll("#barrierDigits button").forEach((b,i) =>
    b.classList.toggle("active", i === d));
  updateSignal();
}
function buildBarrier() {
  document.getElementById("barrierDigits").innerHTML =
    Array.from({length:10}, (_,i) =>
      `<button type="button" class="${i===5?'active':''}" onclick="setBarrier(${i})">${i}</button>`).join("");
}
function moveDigitArrow() {
  const arrow = document.getElementById("digitArrow");
  if (!arrow) return;
  arrow.style.left = ((lastDigitValue + 0.5) * 10) + "%";
}

/* ===== LIVE OVER / UNDER SIGNAL ===== */
function updateSignal() {
  const barrier = Number(document.getElementById("barrier").value);
  const sample = digitHistory.slice(-100);
  const total = sample.length;
  const overCount = sample.filter(d => d > barrier).length;
  const underCount = sample.filter(d => d < barrier).length;
  const overPct = total ? Math.round(overCount / total * 100) : 50;
  const underPct = total ? Math.round(underCount / total * 100) : 50;

  document.getElementById("signalDigit").textContent = lastDigitValue;
  document.getElementById("overBarrierLabel").textContent = barrier;
  document.getElementById("underBarrierLabel").textContent = barrier;
  document.getElementById("overPct").textContent = overPct + "%";
  document.getElementById("underPct").textContent = underPct + "%";
  document.getElementById("overBar").style.width = overPct + "%";
  document.getElementById("underBar").style.width = underPct + "%";
  document.getElementById("signalSample").textContent =
    "Based on last " + total + " digits | Barrier " + barrier +
    " | Equal digits do not win Over or Under";

  const panel = document.getElementById("signalPanel");
  const status = document.getElementById("signalStatus");
  const text = document.getElementById("signalText");
  const overBtn = document.getElementById("overBtn");
  const underBtn = document.getElementById("underBtn");
  panel.classList.remove("good-over", "good-under");
  overBtn.classList.remove("recommended");
  underBtn.classList.remove("recommended");

  let dashText = "WAITING";
  if (total < 20) {
    status.textContent = "⏳ WAITING";
    status.className = "signal-status waiting";
    text.textContent = "Collecting digits. Wait a few seconds for a clear signal.";
  } else if (overPct >= 58 && overPct > underPct) {
    status.textContent = "✅ GOOD FOR OVER " + barrier;
    status.className = "signal-status over";
    text.textContent = "Recent digits are mostly above " + barrier + ". Over is stronger right now.";
    panel.classList.add("good-over");
    overBtn.classList.add("recommended");
    dashText = "GOOD FOR OVER";
  } else if (underPct >= 58 && underPct > overPct) {
    status.textContent = "✅ GOOD FOR UNDER " + barrier;
    status.className = "signal-status under";
    text.textContent = "Recent digits are mostly below " + barrier + ". Under is stronger right now.";
    panel.classList.add("good-under");
    underBtn.classList.add("recommended");
    dashText = "GOOD FOR UNDER";
  } else {
    status.textContent = "⏳ WAITING";
    status.className = "signal-status waiting";
    text.textContent = "No clear advantage yet. Wait for Over or Under to reach 58% or more.";
  }
  document.getElementById("dashSignal").textContent = dashText;
}
/* ===== END SIGNAL ===== */

function onPrice(newPrice) {
  price = Number(newPrice);
  prices.push(price);
  if (prices.length > 80) prices.shift();
  lastDigitValue = Math.abs(Math.floor(price * 100)) % 10;
  digitHistory.push(lastDigitValue);
  if (digitHistory.length > 200) digitHistory.shift();
  document.getElementById("price").textContent = price.toFixed(2);
  document.getElementById("lastDigit").textContent = lastDigitValue;
  document.getElementById("digits").innerHTML =
    Array.from({length:10}, (_,i) =>
      `<span class="${i===lastDigitValue ? 'hot' : ''}">${i}</span>`).join("");
  moveDigitArrow();
  drawChart();
  updateSignal();
  updateDashboard();
}
function startFallback() {
  if (fallbackTimer || realFeed) return;
  fallbackTimer = setInterval(() => {
    if (realFeed) { clearInterval(fallbackTimer); fallbackTimer = null; return; }
    onPrice(price + (Math.random() - 0.5) * 2);
  }, 1000);
}
function connectWS(forceReconnect = false) {
  try {
    if (
      ws &&
      (ws.readyState === WebSocket.OPEN ||
       ws.readyState === WebSocket.CONNECTING) &&
      !forceReconnect
    ) {
      return;
    }

    if (ws) {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      ws.close();
    }

    derivAuthorized = false;
    derivLoginId = "";
    updateDerivStatus();

    const appId = DERIV_APP_ID || "1089";
    ws = new WebSocket("wss://ws.derivws.com/websockets/v3?app_id=" + appId);

    ws.onopen = () => {
      const token = getDerivToken();
      if (token) ws.send(JSON.stringify({authorize: token}));
      ws.send(JSON.stringify({ticks: volatility, subscribe: 1}));
    };

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);

      if (data.msg_type === "tick" && data.tick) {
        realFeed = true;
        onPrice(data.tick.quote);
      }

      if (data.msg_type === "authorize") {
        if (data.error) {
          derivAuthorized = false;
          derivLoginId = "";
          document.getElementById("derivStatus").textContent =
            "Deriv authorization failed: " + data.error.message;
          document.getElementById("liveHint").textContent = "Live authorization failed";
          return;
        }

        if (data.authorize) {
          derivAuthorized = true;
          derivLoginId = data.authorize.loginid || "";
          liveBalance = Number(data.authorize.balance);
          liveCurrency = data.authorize.currency || "USD";
          localStorage.setItem("derivAccount", derivLoginId);
          updateDerivStatus();
          updateBalance();
          ws.send(JSON.stringify({balance: 1, subscribe: 1}));
        }
      }

      if (data.msg_type === "balance" && data.balance) {
        liveBalance = Number(data.balance.balance);
        liveCurrency = data.balance.currency || liveCurrency;
        updateBalance();
        updateDerivStatus();
      }

      if (data.msg_type === "buy") {
        if (data.error) {
          document.getElementById("tradeResult").textContent =
            "Deriv error: " + data.error.message;
        } else if (data.buy) {
          const msg = "LIVE trade placed. Contract ID: " + data.buy.contract_id;
          document.getElementById("tradeResult").textContent = msg;
          trades.unshift(new Date().toLocaleTimeString() + " | " + msg);
          renderTrades();
        }
      }
    };

    ws.onerror = () => startFallback();
    ws.onclose = () => {
      derivAuthorized = false;
      if (!realFeed) startFallback();
    };
  } catch (err) {
    startFallback();
  }
  setTimeout(startFallback, 3000);
}
function changeVolatility() {
  const sel = document.getElementById("volatility");
  volatility = sel.value;
  document.getElementById("marketName").textContent = sel.options[sel.selectedIndex].text;
  prices = Array.from({length:80}, () => 1000 + (Math.random()-0.5)*10);
  digitHistory = [];
  price = 1000;
  realFeed = false;
  onPrice(price);
  startFallback();
  connectWS(true);
}
function renderTrades() {
  const box = document.getElementById("txList");
  box.innerHTML = trades.length
    ? trades.slice(0,10).map(t => `<p>${t}</p>`).join("")
    : "No trades yet.";
  localStorage.setItem("trades", JSON.stringify(trades));
  updateDashboard();
}
function drawChart() {
  const c = document.getElementById("chart"), x = c.getContext("2d");
  x.clearRect(0, 0, c.width, c.height);
  if (prices.length < 2) return;
  const min = Math.min(...prices), max = Math.max(...prices);
  const px = i => i / (prices.length - 1) * c.width;
  const py = p => c.height - ((p - min) / (max - min || 1)) * (c.height - 40) - 20;

  x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    x.beginPath(); x.moveTo(0, c.height*i/5); x.lineTo(c.width, c.height*i/5); x.stroke();
  }

  const grad = x.createLinearGradient(0,0,0,c.height);
  grad.addColorStop(0,"rgba(0,230,118,.35)");
  grad.addColorStop(1,"rgba(0,230,118,0)");
  x.beginPath();
  prices.forEach((p,i) => i === 0 ? x.moveTo(px(i), py(p)) : x.lineTo(px(i), py(p)));
  x.lineTo(c.width, c.height); x.lineTo(0, c.height); x.closePath();
  x.fillStyle = grad; x.fill();

  x.beginPath(); x.strokeStyle = "#00e676"; x.lineWidth = 3; x.lineJoin = "round";
  prices.forEach((p,i) => i === 0 ? x.moveTo(px(i), py(p)) : x.lineTo(px(i), py(p)));
  x.stroke();

  const lx = px(prices.length - 1), ly = py(price);
  x.setLineDash([5,5]); x.strokeStyle = "#8fa3c4"; x.lineWidth = 1;
  x.beginPath(); x.moveTo(0, ly); x.lineTo(c.width, ly); x.stroke();
  x.setLineDash([]);
  x.beginPath(); x.arc(lx, ly, 9, 0, Math.PI*2); x.fillStyle = "rgba(0,230,118,.25)"; x.fill();
  x.beginPath(); x.arc(lx, ly, 6, 0, Math.PI*2); x.fillStyle = "#fff"; x.fill();
  x.beginPath(); x.arc(lx, ly, 3.5, 0, Math.PI*2); x.fillStyle = "#00e676"; x.fill();

  if (mouse) {
    x.setLineDash([4,4]); x.strokeStyle = "#fff"; x.lineWidth = 1;
    x.beginPath(); x.moveTo(mouse.x, 0); x.lineTo(mouse.x, c.height); x.stroke();
    x.beginPath(); x.moveTo(0, mouse.y); x.lineTo(c.width, mouse.y); x.stroke();
    x.setLineDash([]);
    const hoverPrice = min + (1 - (mouse.y - 20) / (c.height - 40)) * (max - min);
    x.fillStyle = "#fff"; x.font = "bold 14px Arial";
    x.fillText(hoverPrice.toFixed(2), Math.min(mouse.x + 12, c.width - 75), Math.max(mouse.y - 12, 18));
  }
}
const chartEl = document.getElementById("chart");
function setMouse(clientX, clientY) {
  const r = chartEl.getBoundingClientRect();
  mouse = {x:(clientX-r.left)*chartEl.width/r.width, y:(clientY-r.top)*chartEl.height/r.height};
  drawChart();
}
chartEl.addEventListener("mousemove", e => setMouse(e.clientX, e.clientY));
chartEl.addEventListener("mouseleave", () => { mouse = null; drawChart(); });
chartEl.addEventListener("touchmove", e => setMouse(e.touches[0].clientX, e.touches[0].clientY));

function placeTrade(type, botStake = null, botBarrier = null) {
  if (!isLoggedIn()) { showPage("login"); return false; }

  const stake = botStake !== null
    ? Number(botStake)
    : Number(document.getElementById("stake").value);

  const barrier = botBarrier !== null
    ? Number(botBarrier)
    : Number(document.getElementById("barrier").value);

  const duration = Number(document.getElementById("duration").value);
  const minimumStake = mode === "LIVE" ? 0.35 : 10;

  if (!stake || stake < minimumStake) {
    alert(
      "Minimum stake is " + minimumStake +
      (mode === "LIVE" ? " " + liveCurrency : " KES")
    );
    return false;
  }

  if (mode === "LIVE") {
    if (!getDerivToken()) {
      alert("Connect your Deriv account first to use Live.");
      return false;
    }

    if (!ws || ws.readyState !== WebSocket.OPEN || !derivAuthorized) {
      connectWS(true);
      alert("Connecting to your Deriv live account. Wait a few seconds, check Settings for your account ID and balance, then try again.");
      return false;
    }

    if (stake > liveBalance) {
      alert("Insufficient live balance. Your balance is " + money(liveBalance, liveCurrency));
      return false;
    }

    document.getElementById("tradeResult").textContent =
      "Placing LIVE " + type + " " + barrier + " on Deriv...";

    ws.send(JSON.stringify({
      buy: 1,
      price: stake,
      parameters: {
        amount: stake,
        basis: "stake",
        contract_type: type === "OVER" ? "DIGITOVER" : "DIGITUNDER",
        currency: liveCurrency,
        duration: duration,
        duration_unit: "t",
        symbol: volatility,
        barrier: String(barrier)
      }
    }));

    return true;
  }

  if (stake > demoBalance) { alert("Insufficient demo balance"); return false; }
  demoBalance -= stake; updateBalance();
  document.getElementById("tradeResult").textContent =
    "DEMO trade running: " + type + " " + barrier + " | Stake " + money(stake);

  setTimeout(() => {
    const digit = lastDigitValue;
    const win = type === "OVER" ? digit > barrier : digit < barrier;
    const payout = win ? Math.round(stake * 1.95) : 0;
    demoBalance += payout; updateBalance();
    const msg = `${type} ${barrier} - ${win ? "WIN +" + money(payout) : "LOSS -" + money(stake)} - Digit ${digit}`;
    trades.unshift(new Date().toLocaleTimeString() + " | " + msg);
    renderTrades();
    document.getElementById("tradeResult").textContent = msg;
    if (typeof botTimer !== "undefined" && botTimer) {
      document.getElementById("botLog").innerHTML =
        `<p>${msg}</p>` + document.getElementById("botLog").innerHTML;
    }
  }, duration * 1000);

  return true;
}

handleOAuthReturn();
buildBarrier();
updateBalance();
renderTrades();
updateAuthUI();
onPrice(price);
startFallback();
connectWS();
showPage(isLoggedIn() ? "dashboard" : "login");