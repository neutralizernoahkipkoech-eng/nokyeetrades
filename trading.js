// NOKYEE TRADES — Terminal + Digits + Multiplier + Real Deriv + Nairobi EAT
var APP_ID="1089";
function M(id,name,price,group){return{id:id,name:name,price:price,base:price,chg:0,dayOpen:price,group:group};}
var MARKETS=[
 M("R_100","Volatility 100",1000,"📊 Volatility Indices"),M("R_75","Volatility 75",750,"📊 Volatility Indices"),M("R_50","Volatility 50",500,"📊 Volatility Indices"),M("R_25","Volatility 25",250,"📊 Volatility Indices"),M("R_10","Volatility 10",100,"📊 Volatility Indices"),
 M("BOOM1000","Boom 1000",12450,"💥 Boom & Crash"),M("BOOM500","Boom 500",6200,"💥 Boom & Crash"),M("CRASH1000","Crash 1000",8450,"💥 Boom & Crash"),M("CRASH500","Crash 500",4300,"💥 Boom & Crash"),
 M("stpRNG","Step Index",7420,"🪜 Step & Jump"),M("JD100","Jump 100",520,"🪜 Step & Jump"),M("JD75","Jump 75",390,"🪜 Step & Jump"),M("JD50","Jump 50",260,"🪜 Step & Jump"),M("JD25","Jump 25",130,"🪜 Step & Jump"),M("JD10","Jump 10",52,"🪜 Step & Jump"),
 M("frxEURUSD","EUR/USD",1.0845,"💱 Forex"),M("frxGBPUSD","GBP/USD",1.2720,"💱 Forex"),M("frxUSDJPY","USD/JPY",155.40,"💱 Forex"),M("frxAUDUSD","AUD/USD",0.6590,"💱 Forex"),M("frxUSDCAD","USD/CAD",1.3680,"💱 Forex"),M("frxUSDCHF","USD/CHF",0.8840,"💱 Forex"),M("frxNZDUSD","NZD/USD",0.6120,"💱 Forex"),M("frxEURGBP","EUR/GBP",0.8520,"💱 Forex"),M("frxGBPJPY","GBP/JPY",197.60,"💱 Forex"),
 M("frxXAUUSD","Gold",2650,"🥇 Metals"),M("frxXAGUSD","Silver",31.20,"🥇 Metals"),M("frxXPTUSD","Platinum",985,"🥇 Metals"),M("frxXPDUSD","Palladium",1040,"🥇 Metals"),
 M("cryBTCUSD","BTC/USD",97000,"₿ Crypto"),M("cryETHUSD","ETH/USD",3400,"₿ Crypto"),M("cryLTCUSD","LTC/USD",104,"₿ Crypto"),M("cryXRPUSD","XRP/USD",2.35,"₿ Crypto"),
 M("OTC_SPC","US 500",5980,"🏛️ Stock Indices"),M("OTC_NDX","US Tech 100",21250,"🏛️ Stock Indices"),M("OTC_DJI","Wall Street 30",43900,"🏛️ Stock Indices"),M("OTC_FTSE","UK 100",8260,"🏛️ Stock Indices"),M("OTC_GDAXI","Germany 40",19450,"🏛️ Stock Indices"),M("OTC_N225","Japan 225",39100,"🏛️ Stock Indices"),M("OTC_HSI","Hong Kong 50",19850,"🏛️ Stock Indices"),M("OTC_AS51","Australia 200",8420,"🏛️ Stock Indices")
];
var symbol="BOOM1000",granularity=(parseInt(localStorage.getItem("nokyee_tf")||"60",10)||60),ws=null,candles=[],balance=10000,demoBalance=10000,realBalance=0,mode="demo",isLive=false,simTimer=null,lastPrice=12450,positions=[],posId=0,userName="Guest",currentSignal="WAIT",currentConf=0;
var totalWins=0,totalLosses=0,totalRealized=0,lastRender=0,equityPeak=10000,wsRetry=0,copyLossToday=0,weekdayWasOpen=null;
var nokyeeTrader={name:"NOKYEE",win:71,followers:12400,roi:"+186%",risk:"Medium",trades:1842,copying:false,pnl:0,wins:0,losses:0};
var walletTx=[];try{walletTx=JSON.parse(localStorage.getItem("nokyee_tx")||"[]");}catch(e){walletTx=[];}
function el(id){return document.getElementById(id);}
function safe(fn){try{fn();}catch(e){console.log(e);}}
function disp(s){return s.replace(/^frx/,"").replace(/^cry/,"").replace(/^OTC_/,"");}
function money(n){return "$"+Number(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});}
function cleanName(n){n=(n||"").trim().replace(/Neutralizer/gi,"").replace(/\s+/g," ").trim();return n.split(" ").slice(0,2).join(" ")||"Trader";}
function showGate(){var g=el("loginGate");if(g)g.classList.remove("hidden");document.body.classList.add("gate-open");}
function hideGate(){var g=el("loginGate");if(g)g.classList.add("hidden");document.body.classList.remove("gate-open");}
function logoutToGate(){if(typeof logoutDeriv==="function"){logoutDeriv();return;}localStorage.removeItem("nokyee_user");userName="Guest";positions=[];mode="demo";balance=demoBalance;nokyeeTrader.copying=false;showGate();}
function toggleSettings(){el("settingsDrawer").classList.toggle("hidden");}
function toggleWallet(){var w=el("walletDrawer");if(w)w.classList.toggle("hidden");renderWallet();if(mode==="real"&&typeof loadDerivAccounts==="function")loadDerivAccounts(true);}
function resetDemo(){demoBalance=10000;if(mode==="demo")balance=10000;positions=positions.filter(function(p){return p.real;});totalWins=0;totalLosses=0;totalRealized=0;copyLossToday=0;equityPeak=10000;nokyeeTrader.pnl=0;nokyeeTrader.wins=0;nokyeeTrader.losses=0;if(el("stake"))el("stake").value=5;addTx("Reset Demo",0,"Balance $10,000");updateStats();updateBalanceDisplay();renderPositions();renderCopy();renderWallet();updateRisk();saveState();updateMultiLines();showToast("✅ Demo reset to $10,000",true);}
function loadState(){try{var b=localStorage.getItem("nokyee_balance");if(b)demoBalance=parseFloat(b)||10000;balance=demoBalance;var u=localStorage.getItem("nokyee_user");if(u)userName=cleanName(u);var p=localStorage.getItem("nokyee_positions");if(p)positions=JSON.parse(p)||[];positions=positions.filter(function(x){return x.open;});if(positions.length)posId=Math.max.apply(null,positions.map(function(x){return x.id;}));}catch(e){positions=[];}}
function saveState(){try{if(mode==="demo"){demoBalance=balance;localStorage.setItem("nokyee_balance",String(demoBalance));}localStorage.setItem("nokyee_user",userName);localStorage.setItem("nokyee_positions",JSON.stringify(positions.filter(function(p){return !p.real;})));}catch(e){}}
function saveTx(){try{localStorage.setItem("nokyee_tx",JSON.stringify(walletTx.slice(0,50)));}catch(e){}}
function addTx(type,amount,note){walletTx.unshift({type:type,amount:amount,note:note||"",time:Date.now(),balanceAfter:balance});saveTx();}
function showToast(msg,ok){var t=el("toast");if(!t)return;t.textContent=msg;t.classList.remove("hidden");t.style.borderColor=ok?"#00D68F":"#FF5C6C";clearTimeout(t._h);t._h=setTimeout(function(){t.classList.add("hidden");},3200);}
function setDerivBalance(bal){realBalance=Number(bal)||0;if(mode==="real"){balance=realBalance;updateBalanceDisplay();}}
setInterval(function(){if(window.derivSelectedAccount&&typeof derivBalance==="function"){var b=derivBalance(window.derivSelectedAccount);if(b!==realBalance)setDerivBalance(b);}},2000);
function marketType(id){id=id||symbol;if(id.indexOf("frx")===0||id.indexOf("OTC_")===0)return "weekday";return "24/7";}
function is24_7(id){return marketType(id)==="24/7";}
function isMarketOpen(id){
  id=id||symbol;
  if(marketType(id)==="weekday"){
    var now=new Date(),d=now.getUTCDay(),h=now.getUTCHours();
    if(d===6)return false;
    if(d===0&&h<22)return false;
    if(d===5&&h>=22)return false;
  }
  return true;
}
function marketBadge(id){id=id||symbol;if(!isMarketOpen(id))return "🔴 CLOSED • Opens Mon 01:00 EAT";if(/^R_/.test(id))return "🔢 Digits • 24/7 LIVE";return is24_7(id)?"🟢 24/7 LIVE":"🟢 LIVE • Weekday EAT";}
function supportsDigits(id){id=id||symbol;return /^R_/.test(id)||id==="stpRNG"||/^JD/.test(id);}
function supportsMultiplier(id){id=id||symbol;return !/^R_/.test(id)&&!supportsDigits(id);}
function nairobiNow(){return new Date().toLocaleTimeString("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});}
function resubscribeAllTicks(){
  if(!ws||ws.readyState!==1)return;
  try{ws.send(JSON.stringify({forget_all:["ticks","candles"]}));}catch(e){}
  setTimeout(function(){
    if(!ws||ws.readyState!==1)return;
    loadCandles();
    for(var i=0;i<MARKETS.length;i++)if(isMarketOpen(MARKETS[i].id))ws.send(JSON.stringify({ticks:MARKETS[i].id,subscribe:1}));
  },300);
}
function checkMarketHours(){
  var open=isMarketOpen("frxEURUSD");
  if(weekdayWasOpen===null){weekdayWasOpen=open;return;}
  if(open!==weekdayWasOpen){
    weekdayWasOpen=open;
    showToast(open?"🟢 Weekday markets OPEN • Nairobi EAT":"🔴 Weekday markets CLOSED • Opens Mon 01:00 EAT",open);
    resubscribeAllTicks();
    buildHistory();renderMarkets();
    if(typeof renderQuotes==="function"&&typeof mt5Screen!=="undefined"&&mt5Screen==="quotes")renderQuotes();
    if(typeof syncTradeType==="function")syncTradeType();
  }
  updatePriceLine();
}
setInterval(checkMarketHours,15000);
var digitHistory=[],lastDigit=null,pendingDigit=null;
function recordDigit(price){
  if(!supportsDigits())return;
  var s=Number(price).toFixed(dec(symbol));
  lastDigit=parseInt(s.slice(-1),10);
  digitHistory.push(lastDigit);
  if(digitHistory.length>100)digitHistory.shift();
  if(typeof renderDigits==="function")renderDigits();
  if(pendingDigit&&!pendingDigit.real){pendingDigit.ticksLeft--;if(pendingDigit.ticksLeft<=0)settleDigitTrade(lastDigit);}
}
function digitStats(){
  var counts=[0,0,0,0,0,0,0,0,0,0];
  digitHistory.forEach(function(d){counts[d]++;});
  var total=digitHistory.length||1;
  return counts.map(function(c){return Math.round(c/total*100);});
}
function digitPayout(type,barrier){
  if(type==="OVER")return barrier>=8?4.5:barrier>=5?1.95:1.25;
  if(type==="UNDER")return barrier<=1?4.5:barrier<=4?1.95:1.25;
  return 1.95;
}
function showConfirm(msg){return new Promise(function(res){var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px";o.innerHTML='<div style="background:#121A2E;border:1px solid #22304F;border-radius:18px;padding:22px;max-width:340px;width:100%;color:#fff"><div style="font-weight:900;font-size:17px;margin-bottom:12px">Confirm Trade</div><div style="white-space:pre-line;color:#C7D2E8;line-height:1.6;margin-bottom:20px"></div><div style="display:flex;gap:10px"><button id="cfNo" style="flex:1;padding:14px;border-radius:12px;border:1px solid #22304F;background:#16203A;color:#fff;font-weight:800">Cancel</button><button id="cfYes" style="flex:1;padding:14px;border-radius:12px;border:0;background:#00D68F;color:#04120B;font-weight:900">Confirm</button></div></div>';o.querySelector("div div:nth-child(2)").textContent=msg;document.body.appendChild(o);o.querySelector("#cfNo").onclick=function(){o.remove();res(false);};o.querySelector("#cfYes").onclick=function(){o.remove();res(true);};o.onclick=function(e){if(e.target===o){o.remove();res(false);};};});}
async function placeDigitTrade(type,barrier){if(!isLive||!navigator.onLine){alert("No connection. Trading paused until live feed returns.");return;}
  if(type!=="OVER"&&type!=="UNDER")return;
  if(!supportsDigits()){showToast("Digits: Volatility / Step / Jump only",false);return;}
  if(pendingDigit){showToast("Wait for digit result…",false);return;}
  var stake=parseFloat(el("digitStake")?el("digitStake").value:5)||5;
  if(stake<1){showToast("Stake minimum $1",false);return;}
  if(stake>balance){showToast("Stake > balance",false);return;}
  if(mode==="real"){
    if(!(await showConfirm("🔴 REAL Digits "+type+" "+barrier+"\n"+getMarket().name+" • Stake $"+stake+"\nContinue?")))return;
    pendingDigit={type:type,barrier:barrier,stake:stake,ticksLeft:5,symbol:symbol,real:true};
    showToast("🔴 Sending Real Digits to Deriv…",true);
    if(typeof renderDigits==="function")renderDigits();
    try{
      var buy=await derivBuyContract({amount:stake,contract_type:type==="OVER"?"DIGITOVER":"DIGITUNDER",symbol:symbol,duration:5,duration_unit:"t",barrier:barrier});
      pendingDigit.contractId=buy.contract_id;
      posId++;positions.push({id:posId,dir:type,symbol:symbol,entry:lastPrice,stake:stake,mult:1,tp:0,sl:0,open:true,real:true,digits:true,contractId:buy.contract_id,livePnl:0,time:Date.now()});
      showToast("✅ REAL Digits "+type+" "+barrier+" • Contract "+buy.contract_id,true);
      renderPositions();saveState();
    }catch(e){
      pendingDigit=null;
      showToast("❌ Deriv: "+e.message,false);
      if(typeof renderDigits==="function")renderDigits();
    }
    return;
  }
  balance-=stake;demoBalance=balance;
  pendingDigit={type:type,barrier:barrier,stake:stake,ticksLeft:5,symbol:symbol};
  showToast("🔢 "+type+" "+barrier+" • $"+stake+" • 5 ticks",true);
  updateBalanceDisplay();saveState();
  if(typeof renderDigits==="function")renderDigits();
}
function settleDigitTrade(digit){
  var p=pendingDigit;pendingDigit=null;
  var won=p.type==="OVER"?digit>p.barrier:digit<p.barrier;
  var payout=won?p.stake*digitPayout(p.type,p.barrier):0;
  var pnl=payout-p.stake;
  balance+=payout;demoBalance=balance;totalRealized+=pnl;
  if(won)totalWins++;else totalLosses++;
  addTx(won?"Digits Win":"Digits Loss",pnl,p.type+" "+p.barrier+" • Digit "+digit+" • "+disp(p.symbol));
  showToast((won?"✅ WIN ":"❌ LOSS ")+"Digit "+digit+" • "+(pnl>=0?"+":"")+money(pnl),won);
  updateStats();updateBalanceDisplay();saveState();
  if(typeof renderDigits==="function")renderDigits();
}
async function syncRealPositions(){
  if(window._realSyncing||Date.now()-(window._realSyncT||0)<15000)return;
  if(typeof derivPortfolio!=="function")return;
  window._realSyncing=true;window._realSyncT=Date.now();
  try{
    var contracts=await derivPortfolio();
    contracts.forEach(function(c){
      var exists=positions.some(function(x){return x.contractId==c.contract_id;});
      if(!exists){
        posId++;
        positions.push({id:posId,dir:/DOWN|PUT|UNDER/.test(c.contract_type||"")?"SELL":"BUY",symbol:c.underlying_symbol||c.symbol||symbol,entry:Number(c.entry_tick||0)||lastPrice,stake:Number(c.buy_price||0),mult:100,tp:0,sl:0,open:true,real:true,multi:/MULT/.test(c.contract_type||""),digits:/DIGIT/.test(c.contract_type||""),contractId:c.contract_id,livePnl:0,time:(c.purchase_time||0)*1000||Date.now()});
      }
      if(typeof derivSubscribeContract==="function")derivSubscribeContract(c.contract_id);
    });
    positions.forEach(function(x){if(x.open&&x.real&&x.contractId&&typeof derivSubscribeContract==="function")derivSubscribeContract(x.contractId);});
    renderPositions();updateBalanceDisplay();saveState();
  }catch(e){console.error("syncRealPositions",e);}
  window._realSyncing=false;
}
function onDerivContractUpdate(c){
  var p=null;
  for(var i=0;i<positions.length;i++)if(positions[i].contractId==c.contract_id)p=positions[i];
  if(!p)return;
  p.livePnl=Number(c.profit||0);
  if(c.current_spot)p.currentSpot=Number(c.current_spot);
  if(c.is_sold||c.is_expired){
    if(p.open){
      p.open=false;
      var pnl=Number(c.profit||0);
      totalRealized+=pnl;
      if(pnl>=0)totalWins++;else totalLosses++;
      addTx(pnl>=0?"Real Win":"Real Loss",pnl,p.dir+" "+disp(p.symbol)+" • Contract "+c.contract_id);
      showToast((pnl>=0?"✅ REAL WIN ":"❌ REAL LOSS ")+(pnl>=0?"+":"")+money(pnl),pnl>=0);
      if(pendingDigit&&pendingDigit.contractId==c.contract_id)pendingDigit=null;
      if(typeof loadDerivAccounts==="function")loadDerivAccounts(true);
    }
  }
  updateStats();renderPositions();updateBalanceDisplay();updateMultiLines();
  if(typeof renderDigits==="function")renderDigits();
  if(typeof renderMt5Trade==="function"&&typeof mt5Screen!=="undefined"&&mt5Screen==="trade")renderMt5Trade();
}
function renderWallet(){
  var box=el("walletBody");if(!box)return;
  var open=positions.filter(function(p){return p.open;});
  var inPos=0,floating=0;
  for(var i=0;i<open.length;i++){inPos+=open[i].stake;floating+=calcPnl(open[i]);}
  var equity=balance+floating,copyPnl=nokyeeTrader.pnl,manualPnl=totalRealized-copyPnl;
  var total=totalWins+totalLosses,winRate=total>0?Math.round(totalWins/total*100)+"%":"—";
  var txHtml="";
  if(!walletTx.length)txHtml='<div class="empty">No transactions yet.</div>';
  else for(var i=0;i<Math.min(walletTx.length,20);i++){var t=walletTx[i];var col=t.amount>=0?"#00D68F":"#FF5C6C";txHtml+='<div class="txRow"><div><b>'+t.type+'</b><br><small>'+new Date(t.time).toLocaleString("en-GB",{timeZone:"Africa/Nairobi"})+' EAT'+(t.note?" • "+t.note:"")+'</small></div><div style="text-align:right"><b style="color:'+col+'">'+(t.amount>=0?"+":"")+money(t.amount)+'</b><br><small>Bal '+money(t.balanceAfter)+'</small></div></div>';}
  var moneySection = mode==="real"
    ? '<h4>💳 Deriv Cashier</h4><div class="depGrid" style="grid-template-columns:1fr 1fr"><button onclick="derivDeposit()">➕ Deposit on Deriv</button><button onclick="derivWithdraw()">➖ Withdraw on Deriv</button></div><p class="muted small">Opens Deriv Cashier securely. NOKYEE never handles your money.</p>'
    : '<h4>💳 Deposit — Demo</h4><div class="depGrid"><button onclick="depositDemo(10)">+$10</button><button onclick="depositDemo(50)">+$50</button><button onclick="depositDemo(100)">+$100</button><button onclick="depositDemo(500)">+$500</button><button onclick="depositDemo(1000)">+$1,000</button><button onclick="depositDemo(10000)">+$10,000</button></div><div class="depCustom"><input id="depAmount" type="number" placeholder="Custom amount $" min="1"><button class="btn teal" onclick="depositCustom()">Deposit</button></div><h4>🏧 Withdraw — Demo</h4><div class="depCustom"><input id="withAmount" type="number" placeholder="Withdraw amount $" min="1"><button class="btn red" onclick="withdrawDemo()">Withdraw</button></div>';
  box.innerHTML='<div class="walletHero"><small>Total Equity • '+(mode==="demo"?"DEMO":"REAL • DERIV")+' • Nairobi '+nairobiNow()+' EAT</small><h2>'+money(equity)+'</h2><span>'+(totalRealized>=0?"▲ +":"▼ ")+money(totalRealized)+' net P&L</span></div>'
  +'<div class="walletGrid"><div><small>Available</small><b>'+money(balance)+'</b></div><div><small>In Positions</small><b>'+money(inPos)+'</b></div><div><small>Floating P&L</small><b style="color:'+(floating>=0?"#00D68F":"#FF5C6C")+'">'+(floating>=0?"+":"")+money(floating)+'</b></div><div><small>Open Trades</small><b>'+open.length+'</b></div><div><small>Win Rate</small><b>'+winRate+'</b></div><div><small>Total Trades</small><b>'+total+'</b></div></div>'
  +'<h4>📈 Portfolio</h4><div class="portRow"><span>Manual Trading</span><b style="color:'+(manualPnl>=0?"#00D68F":"#FF5C6C")+'">'+(manualPnl>=0?"+":"")+money(manualPnl)+'</b></div><div class="portRow"><span>Copy NOKYEE ✓</span><b style="color:'+(copyPnl>=0?"#00D68F":"#FF5C6C")+'">'+(copyPnl>=0?"+":"")+money(copyPnl)+'</b></div><div class="portRow"><span>Wins / Losses</span><b>'+totalWins+'W / '+totalLosses+'L</b></div>'
  +moneySection+'<h4>🧾 Transaction History</h4><div>'+txHtml+'</div>';
  if(mode==="real"&&typeof renderDerivWallet==="function")renderDerivWallet();
}
function depositDemo(amount){if(mode!=="demo"){derivDeposit();return;}balance+=amount;demoBalance=balance;saveState();updateBalanceDisplay();updateRisk();addTx("Deposit",amount,"Demo");renderWallet();showToast("✅ Deposited "+money(amount),true);}
function depositCustom(){var a=parseFloat(el("depAmount").value)||0;if(a<1){showToast("Enter amount $1+",false);return;}depositDemo(a);}
function withdrawDemo(){if(mode!=="demo"){derivWithdraw();return;}var a=parseFloat(el("withAmount").value)||0;if(a<1){showToast("Enter amount $1+",false);return;}if(a>balance){showToast("Withdraw > balance "+money(balance),false);return;}balance-=a;demoBalance=balance;saveState();updateBalanceDisplay();updateRisk();addTx("Withdraw",-a,"Demo");renderWallet();showToast("✅ Withdrew "+money(a),true);}
function nairobiDate(epochSec){return new Date(epochSec*1000);}
function fmtTimeNairobi(epochSec){return nairobiDate(epochSec).toLocaleString("en-GB",{timeZone:"Africa/Nairobi",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:false});}
function fmtTickNairobi(epochSec){
  var d=nairobiDate(epochSec);
  if(chartMode==="line")return d.toLocaleTimeString("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
  if(granularity>=86400)return d.toLocaleDateString("en-GB",{timeZone:"Africa/Nairobi",day:"2-digit",month:"short"});
  if(granularity>=3600)return d.toLocaleString("en-GB",{timeZone:"Africa/Nairobi",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:false});
  return d.toLocaleTimeString("en-GB",{timeZone:"Africa/Nairobi",hour:"2-digit",minute:"2-digit",hour12:false});
}
function candleStart(epochSec){return Math.floor(epochSec/granularity)*granularity;}
var chartEl=el("chart");
var chart=LightweightCharts.createChart(chartEl,{
  width:chartEl.clientWidth,height:chartEl.clientHeight,
  layout:{background:{color:"#0B1220"},textColor:"#94A3B8",fontFamily:"Inter",fontSize:11},
  grid:{vertLines:{color:"#131E36"},horzLines:{color:"#131E36"}},
  localization:{locale:"en-GB",timeFormatter:function(t){return fmtTimeNairobi(t)+" EAT";}},
  timeScale:{timeVisible:true,secondsVisible:false,barSpacing:14,rightOffset:1,borderColor:"#22304F",tickMarkFormatter:function(t){return fmtTickNairobi(t);}},
  rightPriceScale:{borderColor:"#22304F",entireTextWidth:true,scaleMargins:{top:0.05,bottom:0.05}},
  crosshair:{mode:1,vertLine:{color:"#00C2A8",labelBackgroundColor:"#00A896"},horzLine:{color:"#00C2A8",labelBackgroundColor:"#00A896"}},
  handleScroll:{mouseWheel:true,pressedMouseMove:true,horzTouchDrag:true,vertTouchDrag:false},
  handleScale:{mouseWheel:true,pinch:true,axisPressedMouseMove:true}
});
window.addEventListener("resize",function(){safe(function(){chart.applyOptions({width:chartEl.clientWidth,height:chartEl.clientHeight});try{if(typeof followChart==="function")followChart(true);}catch(e){}});});
var candleSeries=chart.addCandlestickSeries({upColor:"#00D68F",downColor:"#FF5C6C",wickVisible:true,wickUpColor:"#00D68F",wickDownColor:"#FF5C6C",borderVisible:true,borderUpColor:"#00D68F",borderDownColor:"#FF5C6C",priceLineVisible:true,priceLineColor:"#00C2A8",priceLineWidth:1,priceLineStyle:2,lastValueVisible:true});
function paintBody(c){if(!c)return c;var range=c.high-c.low,body=Math.abs(c.close-c.open),ratio=range>0?body/range:0;var col=ratio<0?"#8A94A6":(c.close>=c.open?"#00D68F":"#FF5C6C");c.color=col;c.borderColor=col;c.wickColor=ratio<0?"rgba(138,148,166,.35)":(c.close>=c.open?"rgba(0,214,143,.35)":"rgba(255,92,108,.35)");c.bodySize=body;c.bodyRatio=ratio;return c;}
function renderRenko(){if(!candles.length||typeof candleSeries==="undefined"||!candleSeries)return;var key=symbol+"_"+granularity+"_"+candles.length+"_"+candles[0].time;if(window._chartKey!==key){window._chartKey=key;try{candleSeries.setData(candles);}catch(e){console.log(e);}}else{try{candleSeries.update(candles[candles.length-1]);}catch(e){window._chartKey=null;}}}
function paintAllBodies(){for(var i=0;i<candles.length;i++)paintBody(candles[i]);}
function haBar(c,prev){var hc=(c.open+c.high+c.low+c.close)/4,ho=prev?(prev.open+prev.close)/2:(c.open+c.close)/2;return{time:c.time,open:ho,high:Math.max(c.high,ho,hc),low:Math.min(c.low,ho,hc),close:hc};}
var areaSeries=chart.addAreaSeries({lineColor:"#2F7CFF",topColor:"rgba(47,124,255,.45)",bottomColor:"rgba(47,124,255,.02)",lineWidth:2,priceLineVisible:true,priceLineColor:"#00C2A8",priceLineWidth:1,priceLineStyle:2,lastValueVisible:true,visible:false});
var chartMode="line",tickPoints=[],multiLines=[];
function syncLineSeries(){safe(function(){areaSeries.setData(tickPoints);});}
function seedTickPoints(){var key=symbol+"_"+granularity+"_"+candles.length+"_"+(candles.length?candles[candles.length-1].time:0);if(window._lineSeedKey===key&&tickPoints.length>10)return;window._lineSeedKey=key;tickPoints=[];for(var i=0;i<candles.length-1;i++)tickPoints.push({time:candles[i].time,value:candles[i].close});if(lastPrice){var lt=(window._tickSymbol===symbol&&window._lastTickEpoch)?window._lastTickEpoch:Math.floor(Date.now()/1000);if(!tickPoints.length||lt>tickPoints[tickPoints.length-1].time)tickPoints.push({time:lt,value:lastPrice});}syncLineSeries();}
function fitChart(){
  safe(function(){
    chart.applyOptions({width:chartEl.clientWidth,height:chartEl.clientHeight});
    if(chartMode==="line"){
      if(tickPoints.length<30)seedTickPoints();
      var last=tickPoints[tickPoints.length-1].time;
      chart.timeScale().setVisibleRange({from:last-Math.max(300,granularity*20),to:last+8});
    }else if(candles.length){
      var nb=chartEl.clientWidth<600?28:40;window._visBars=nb+2;chart.timeScale().setVisibleLogicalRange({from:Math.max(0,candles.length-nb),to:candles.length+2});
    }
  });
}
function pushTickPoint(price,epoch){
  var t=epoch||Math.floor(Date.now()/1000);
  var last=tickPoints[tickPoints.length-1];
  if(last&&t<=last.time){last.value=price;}
  else tickPoints.push({time:t,value:price});
  while(tickPoints.length>3000)tickPoints.shift();
  if(chartMode==="line")safe(function(){
    areaSeries.update(tickPoints[tickPoints.length-1]);
    var win=Math.max(300,granularity*20);
    chart.timeScale().setVisibleRange({from:t-win,to:t+8});
  });
}
function setChartMode(m){
  chartMode=m;
  candleSeries.applyOptions({visible:m!=="line"});
  areaSeries.applyOptions({visible:m==="line"});
  chart.applyOptions({timeScale:{secondsVisible:m==="line",barSpacing:m==="line"?4:8,rightOffset:4}});
  if(m==="line"){
    if(tickPoints.length<30)seedTickPoints();else syncLineSeries();
    updateMultiLines();
  }else{clearMultiLines();renderRenko();}
  setTimeout(fitChart,80);
  setTimeout(fitChart,350);
}
setTimeout(function(){setChartMode("line");},100);
function clearMultiLines(){multiLines.forEach(function(l){safe(function(){areaSeries.removePriceLine(l);});});multiLines=[];}
function priceForPnl(entry,dir,stake,mult,pnl){var move=pnl*entry/(stake*mult);return dir==="BUY"?entry+move:entry-move;}
function updateMultiLines(){
  clearMultiLines();
  if(chartMode!=="line"||(typeof tradeType!=="undefined"&&tradeType!=="multi"))return;
  var p=null;
  for(var i=positions.length-1;i>=0;i--){if(positions[i].open&&positions[i].symbol===symbol&&positions[i].multi){p=positions[i];break;}}
  var entry,dir,stake,mult,tp,sl;
  if(p){entry=p.entry;dir=p.dir;stake=p.stake;mult=p.mult;tp=p.tp;sl=p.sl;}
  else{
    entry=lastPrice;dir="BUY";
    stake=parseFloat(el("multiStake")?el("multiStake").value:5)||5;
    mult=parseInt(el("multiplier")?el("multiplier").value:100,10)||100;
    tp=parseFloat(el("multiTp")?el("multiTp").value:10)||0;
    sl=parseFloat(el("multiSl")?el("multiSl").value:5)||0;
  }
  function add(price,color,title){if(!price||!isFinite(price))return;multiLines.push(areaSeries.createPriceLine({price:price,color:color,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:title}));}
  if(tp>0)add(priceForPnl(entry,dir,stake,mult,tp),"#00D68F","TP $"+tp);
  add(entry,"#94A3B8",p?(p.real?"Real Entry":"Entry"):"Entry preview");
  if(sl>0)add(priceForPnl(entry,dir,stake,mult,-sl),"#FF5C6C","SL $"+sl);
}
function applyPriceFormat(){var d=dec(symbol),pf={type:"price",precision:d,minMove:Math.pow(10,-d)};candleSeries.applyOptions({priceFormat:pf});areaSeries.applyOptions({priceFormat:pf});}
chart.subscribeCrosshairMove(function(param){
  var info=el("candleInfo");if(!info)return;
  if(chartMode==="line"){
    var v=lastPrice;
    if(param&&param.seriesData&&param.seriesData.get(areaSeries))v=param.seriesData.get(areaSeries).value;
    info.textContent=(typeof tradeType!=="undefined"&&tradeType==="multi"?"Multiplier":"Terminal")+" - "+fmt(v)+" - "+nairobiNow()+" EAT";
    return;
  }
  var bar=null;
  if(param&&param.time&&param.seriesData&&param.seriesData.get(candleSeries))bar=param.seriesData.get(candleSeries);
  else if(candles.length)bar=candles[candles.length-1];
  if(!bar)return;
  var t=param&&param.time?param.time:(candles.length?candles[candles.length-1].time:0);
  var chg=bar.open?((bar.close-bar.open)/bar.open*100):0;
  info.innerHTML="Renko - "+fmtTimeNairobi(t)+" EAT • O "+fmtFor(symbol,bar.open)+" H "+fmtFor(symbol,bar.high)+" L "+fmtFor(symbol,bar.low)+" C "+fmtFor(symbol,bar.close)+' <span style="color:'+(chg>=0?"#00D68F":"#FF5C6C")+'">'+(chg>=0?"+":"")+chg.toFixed(2)+"%</span>";
});
setInterval(function(){var a=document.querySelectorAll('#chart a');for(var i=0;i<a.length;i++)a[i].style.display="none";},1000);
function getMarket(){for(var i=0;i<MARKETS.length;i++)if(MARKETS[i].id===symbol)return MARKETS[i];return MARKETS[0];}
function dec(s){
  if(s==="R_100")return 2;
  if(s==="R_75"||s==="R_50")return 4;
  if(s==="R_25"||s==="R_10")return 3;
  if(s.indexOf("JPY")!==-1)return 3;
  if(s.indexOf("frxXAU")===0||s.indexOf("frxXAG")===0||s.indexOf("frxXPT")===0||s.indexOf("frxXPD")===0)return 2;
  if(s.indexOf("frx")===0)return 5;
  if(s==="cryXRPUSD")return 4;
  if(s.indexOf("cry")===0)return 2;
  if(s.indexOf("OTC_")===0)return 2;
  return 2;
}
function fmt(p){return Number(p).toFixed(dec(symbol));}
function fmtFor(s,p){return Number(p).toFixed(dec(s));}
function getPriceFor(s){if(s===symbol&&lastPrice)return lastPrice;for(var i=0;i<MARKETS.length;i++)if(MARKETS[i].id===s)return MARKETS[i].price;return lastPrice;}
function updateChg(m){m.chg=((m.price-m.dayOpen)/m.dayOpen)*100;}
function renderMarkets(){
  var box=el("markets");if(!box)return;
  var h='<div class="mt5SectionTitle">🟢 24/7 MARKETS • Nairobi '+nairobiNow()+' EAT</div>',lastGroup="";
  var sorted=MARKETS.slice().sort(function(a,b){return (is24_7(a.id)?0:1)-(is24_7(b.id)?0:1);});
  var weekdayTitle=false;
  for(var i=0;i<sorted.length;i++){
    var m=sorted[i];
    if(!is24_7(m.id)&&!weekdayTitle){weekdayTitle=true;lastGroup="";h+='<div class="mt5SectionTitle">🏛️ WEEKDAY • Mon 01:00 - Sat 01:00 EAT</div>';}
    if(m.group!==lastGroup){lastGroup=m.group;h+='<div class="mt5SectionTitle">'+m.group+'</div>';}
    var closed=!isMarketOpen(m.id);
    h+='<div class="market'+(m.id===symbol?" active":"")+'" style="'+(closed?"opacity:.45":"")+'" onclick="switchMarket(\''+m.id+'\')"><div><b>'+m.name+'</b><br><small>'+disp(m.id)+' • '+(closed?'<span style="color:#FF5C6C;font-weight:800">CLOSED • Mon 01:00 EAT</span>':/^R_/.test(m.id)?"🔢 Digits":is24_7(m.id)?"24/7":"Weekday")+'</small></div><div style="text-align:right;font-family:monospace"><div>'+fmtFor(m.id,m.price)+'</div><div class="'+(m.chg>=0?"up":"down")+'">'+(m.chg>=0?"▲ ":"▼ ")+Math.abs(m.chg).toFixed(2)+'%</div></div></div>';
  }
  box.innerHTML=h;
}
function switchMarket(s){
  if(pendingDigit&&!pendingDigit.real){balance+=pendingDigit.stake;demoBalance=balance;pendingDigit=null;}
  if(typeof tradeType!=="undefined"){
    if(/^R_/.test(s))tradeType="digits";
    else if(tradeType==="digits"&&!supportsDigits(s))tradeType="mt5";
    else if(tradeType==="multi"&&!supportsMultiplier(s))tradeType="mt5";
  }
  symbol=s;candles=[];digitHistory=[];lastDigit=null;tickPoints=[];window._lastTickPrice=0;window._lastTickEpoch=0;window._tickSymbol="";
  candleSeries.setData([]);areaSeries.setData([]);applyPriceFormat();lastPrice=getMarket().price;
  renderMarkets();
  if(ws&&ws.readyState===1){try{ws.send(JSON.stringify({forget_all:["candles"]}));}catch(e){}setTimeout(loadCandles,200);}else{connectWS();}
  var d=el("settingsDrawer");if(d&&!d.classList.contains("hidden"))toggleSettings();
  saveState();
  showToast(marketBadge(s)+" • "+getMarket().name,isMarketOpen(s));
  if(typeof syncTradeType==="function")syncTradeType();
  if(typeof renderDigits==="function")renderDigits();
  setTimeout(fitChart,120);
}
function setMode(m){
  if(mode==="demo")demoBalance=balance;
  mode=m;balance=(m==="demo")?demoBalance:realBalance;try{localStorage.setItem("nokyee_want_real",m==="real"?"1":"0");}catch(e){}
  if(el("demoBtn"))el("demoBtn").classList.toggle("active",m==="demo");
  if(el("realBtn"))el("realBtn").classList.toggle("active",m==="real");
  var id=(window.derivSelectedAccount&&typeof derivAccountId==="function")?derivAccountId(window.derivSelectedAccount):"";
  if(el("modeLabel"))el("modeLabel").textContent=(m==="demo"?"DEMO • USD":"REAL • USD"+(id?" • "+id:""));
  if(el("tradeMsg"))el("tradeMsg").textContent=m==="demo"?"Demo — practice.":"🔴 Real Deriv — confirm every trade. Balance "+money(balance);
  updateBalanceDisplay();updateRisk();renderWallet();
  if(m==="real"&&!window._derivAccountsLoaded&&!window._derivAccountsLoading&&typeof loadDerivAccounts==="function"&&typeof isDerivLoggedIn==="function"&&isDerivLoggedIn())loadDerivAccounts(true);
}
safe(function(){el("tfBar").addEventListener("click",function(e){var btn=e.target.closest?e.target.closest("button"):e.target;if(!btn||!btn.dataset.tf)return;granularity=parseInt(btn.dataset.tf,10);localStorage.setItem("nokyee_tf",String(granularity));var b=document.querySelectorAll("#tfBar button");for(var i=0;i<b.length;i++)b[i].classList.toggle("active",b[i]===btn);candles=[];candleSeries.setData([]);window._lastTickEpoch=0;updateCountdown();if(ws&&ws.readyState===1){try{ws.send(JSON.stringify({forget_all:["candles"]}));}catch(err){}setTimeout(loadCandles,200);}else loadCandles();showToast("⏱️ Timeframe "+btn.textContent+" • Nairobi EAT",true);});});
function loginDemo(){userName=cleanName(el("loginName").value)||"Trader";demoBalance=parseFloat(el("loginBal").value)||10000;balance=demoBalance;mode="demo";positions=[];totalWins=0;totalLosses=0;totalRealized=0;equityPeak=balance;copyLossToday=0;if(el("stake"))el("stake").value=5;if(el("tradeMsg"))el("tradeMsg").textContent="Welcome "+userName+"! Demo "+money(balance);hideGate();addTx("Demo Login",0,"Balance "+money(balance));updateStats();updateBalanceDisplay();renderPositions();updateRisk();saveState();}
function copyLogMsg(msg){var box=el("copyLog");if(!box)return;if(box.textContent.indexOf("No copy activity")!==-1)box.innerHTML="";box.innerHTML='<div>'+nairobiNow()+' EAT — '+msg+'</div>'+box.innerHTML;}
function renderCopy(){
  var t=nokyeeTrader,myWin=(t.wins+t.losses)>0?Math.round(t.wins/(t.wins+t.losses)*100)+"%":"—";
  var h='<div class="copyCard'+(t.copying?" active":"")+'"><div class="copyTop"><div class="copyAvatar">N</div><div><b>NOKYEE <span style="color:#00C2A8">✓ Official</span></b><small>'+t.followers.toLocaleString()+' followers • '+t.trades.toLocaleString()+' trades</small></div><span class="livePill">● LIVE</span></div>'
  +'<p class="muted small" style="margin:12px 0 0">Official NOKYEE strategy. Demo copy only for safety.</p>'
  +'<div class="copyStats"><div><small>Win Rate</small><b class="up">'+t.win+'%</b></div><div><small>ROI</small><b class="up">'+t.roi+'</b></div><div><small>Risk</small><b>'+t.risk+'</b></div><div><small>Your P&L</small><b style="color:'+(t.pnl>=0?"#00D68F":"#FF5C6C")+'">'+(t.pnl>=0?"+":"")+money(t.pnl)+'</b></div></div>'
  +'<div class="copyStats" style="margin-top:0"><div><small>Your Wins</small><b class="up">'+t.wins+'</b></div><div><small>Your Losses</small><b class="down">'+t.losses+'</b></div><div><small>Your Win %</small><b>'+myWin+'</b></div><div><small>Status</small><b style="color:'+(t.copying?"#00D68F":"#94A3B8")+'">'+(t.copying?"COPYING":"OFF")+'</b></div></div>'
  +'<button class="copyBtn '+(t.copying?"stop":"start")+'" onclick="toggleCopy()">'+(t.copying?"■ Stop Copying NOKYEE":"▶ Start Copying NOKYEE")+'</button></div>';
  var e=el("copyTraders");if(e)e.innerHTML=h;
}
function toggleCopy(){if(mode==="real"){showToast("Copy is Demo only for safety",false);return;}var t=nokyeeTrader;t.copying=!t.copying;renderCopy();if(t.copying){copyLogMsg("✅ Started copying <b>NOKYEE Official</b>");showToast("✅ Copying NOKYEE",true);setTimeout(function(){if(t.copying)doCopyTrade();},2000);}else{copyLogMsg("■ Stopped copying <b>NOKYEE</b>");showToast("Stopped copying NOKYEE",false);}}
async function doCopyTrade(){
  var t=nokyeeTrader;if(!t.copying)return;
  if(!isMarketOpen()||/^R_/.test(symbol)){copyLogMsg("⏳ NOKYEE waiting — switch to Terminal market.");setTimeout(function(){if(t.copying)doCopyTrade();},30000);return;}
  var maxLoss=parseFloat(el("copyMaxLoss")?el("copyMaxLoss").value:10)||10;
  if(copyLossToday>=maxLoss){copyLogMsg("⚠️ Max daily loss reached. Copy paused.");t.copying=false;renderCopy();return;}
  var stake=parseFloat(el("copyStake")?el("copyStake").value:2)||2;
  if(stake>balance){copyLogMsg("⚠️ Stake > balance. Copy paused.");return;}
  if(currentSignal!=="BUY"&&currentSignal!=="SELL"){copyLogMsg("⏳ NOKYEE waiting — AI: WAIT ("+currentConf+"%)");setTimeout(function(){if(t.copying)doCopyTrade();},15000);return;}
  var curCandle=candles.length?candles[candles.length-1].time:0;
  if(positions.some(function(p){return p.open&&p.copy==="NOKYEE"&&p.candleTime===curCandle;})){setTimeout(function(){if(t.copying)doCopyTrade();},15000);return;}
  var dir=currentSignal;
  if(mode==="real"){
    if(stake<1){copyLogMsg("?? Real copy stake minimum $1. Copy paused.");t.copying=false;renderCopy();return;}
    try{
      var buy=await derivBuyContract({amount:stake,contract_type:dir==="BUY"?"MULTUP":"MULTDOWN",symbol:symbol,multiplier:100,take_profit:10,stop_loss:5});
      posId++;positions.push({id:posId,dir:dir,symbol:symbol,entry:lastPrice,candleTime:curCandle,stake:stake,mult:100,tp:10,sl:5,open:true,real:true,multi:true,contractId:buy.contract_id,livePnl:0,copy:"NOKYEE",time:Date.now()});
    }catch(e){copyLogMsg("? Deriv: "+e.message);setTimeout(function(){if(t.copying)doCopyTrade();},30000);return;}
  }else{
    posId++;positions.push({id:posId,dir:dir,symbol:symbol,entry:lastPrice,candleTime:curCandle,candleOpen:candles.length?candles[candles.length-1].open:lastPrice,stake:stake,mult:100,tp:10,sl:5,open:true,realized:0,copy:"NOKYEE"});
  }
  copyLogMsg("👥 <b>NOKYEE</b> "+dir+" "+disp(symbol)+" $"+stake+" • AI "+currentConf+"%");
  showToast("👥 NOKYEE "+dir+" "+disp(symbol),true);
  renderPositions();updateBalanceDisplay();saveState();
  setTimeout(function(){if(t.copying)doCopyTrade();},30000);
}
function stakeFromSlider(p){el("stake").value=Math.max(1,Math.round(balance*p/100));updateRisk();}
function updateRisk(){var stake=parseFloat(el("stake").value)||0,tp=parseFloat(el("tp").value)||0,sl=parseFloat(el("sl").value)||0;if(el("stakePct"))el("stakePct").textContent=Math.max(0,Math.round(stake/(balance||1)*100))+"%";if(el("riskVal"))el("riskVal").textContent="-$"+sl.toFixed(0);if(el("rewardVal"))el("rewardVal").textContent="+$"+tp.toFixed(0);var s=el("stakeSlider");if(s)s.value=Math.min(50,Math.round(stake/(balance||1)*100));updateMultiLines();}
function buildHistory(){
  candles=[];applyPriceFormat();
  var nowSec=Math.floor(Date.now()/1000);
  if(!isMarketOpen()){
    var d=new Date(),day=d.getUTCDay();
    var daysBack=day===6?1:day===0?2:0;
    var fri=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-daysBack,22,0,0));
    nowSec=Math.floor(fri.getTime()/1000);
  }
  var now=candleStart(nowSec);
  var endPrice=getMarket().price||getMarket().base;
  var vol=(symbol.indexOf("frx")===0)?endPrice*0.00035:endPrice*0.0012;
  var closes=[endPrice];
  for(var i=1;i<=120;i++)closes.unshift(closes[0]+(Math.random()-0.5)*vol*1.6);
  for(var j=0;j<closes.length;j++){
    var t=now-((closes.length-1-j)*granularity);
    var o=j===0?closes[j]:closes[j-1],c=closes[j];
    candles.push({time:t,open:o,high:Math.max(o,c)+Math.random()*vol*0.35,low:Math.min(o,c)-Math.random()*vol*0.35,close:c});
  }
  lastPrice=endPrice;getMarket().dayOpen=candles[0].open;updateChg(getMarket());
  paintAllBodies();renderRenko();seedTickPoints();
  seedTickPoints();
  setTimeout(fitChart,80);
  updateDayHL();renderMarkets();runAI();updatePriceLine();updateCountdown();updateMultiLines();
}
function updateDayHL(){var hi=-Infinity,lo=Infinity;for(var i=0;i<candles.length;i++){hi=Math.max(hi,candles[i].high);lo=Math.min(lo,candles[i].low);}if(el("dayHigh"))el("dayHigh").textContent=fmtFor(symbol,hi);if(el("dayLow"))el("dayLow").textContent=fmtFor(symbol,lo);}
function updateCountdown(){
  var e=el("candleCountdown");if(!e)return;
  if(!isMarketOpen()){e.textContent="Mon 01:00 EAT";return;}
  var now=Math.floor(Date.now()/1000),next=candleStart(now)+granularity,left=Math.max(0,next-now);
  var h=Math.floor(left/3600),m=Math.floor((left%3600)/60),s=left%60;
  function pad(n){return (n<10?"0":"")+n;}
  e.textContent=granularity>=3600?(pad(h)+":"+pad(m)+":"+pad(s)):(pad(m)+":"+pad(s));
}
setInterval(updateCountdown,500);
function ensureFormingCandle(){
  if(!candles.length||!isMarketOpen()||chartMode==="line")return;
  var t=candleStart(Math.floor(Date.now()/1000)+(window._serverOffset||0)),last=candles[candles.length-1];
  if(t<=last.time)return;
  var follow=chartAtEdge(),pc=last.close;onCandleClose(last);
  
  var price=(window._tickSymbol===symbol&&lastPrice)?lastPrice:pc;
  var bar={time:t,open:price,high:price,low:price,close:price};
  candles.push(bar);if(chartMode!=="line")renderRenko();followChart(follow);updatePriceLine();
}
setInterval(ensureFormingCandle,500);
setInterval(function(){if(!candles.length||!lastPrice||window._tickSymbol!==symbol||chartMode==="line")return;var last=candles[candles.length-1];if(last.close===lastPrice)return;last.close=lastPrice;last.high=Math.max(last.high,lastPrice);last.low=Math.min(last.low,lastPrice);try{if(chartMode!=="line")renderRenko();}catch(e){}},500);
function onCandleClose(closed){
  var up=closed.close>=closed.open;
  for(var i=0;i<positions.length;i++){
    var p=positions[i];if(!p.open||p.real||p.symbol!==symbol||p.multi)continue;
    if(p.candleTime&&p.candleTime!==closed.time)continue;
    var won=(p.dir==="BUY"&&closed.close>p.entry)||(p.dir==="SELL"&&closed.close<p.entry);
    var pnl=won?p.stake*0.95:-p.stake;
    p.realized=(p.realized||0)+pnl;p.open=false;balance+=pnl;if(mode==="demo")demoBalance=balance;totalRealized+=pnl;if(won)totalWins++;else totalLosses++;
    addTx((won?"Trade Win":"Trade Loss"),pnl,p.dir+" "+disp(p.symbol)+(p.copy?" • Copy NOKYEE":""));
    if(p.copy==="NOKYEE"){nokyeeTrader.pnl+=pnl;if(won)nokyeeTrader.wins++;else nokyeeTrader.losses++;if(pnl<0)copyLossToday+=Math.abs(pnl);copyLogMsg((won?"✅ WIN":"❌ LOSS")+" <b>NOKYEE</b> "+p.dir+" "+(pnl>=0?"+":"")+money(pnl));renderCopy();}
    showToast((won?"✅ WIN ":"❌ LOSS ")+(pnl>=0?"+":"")+pnl.toFixed(2),won);
  }
  updateStats();updateBalanceDisplay();renderPositions();saveState();
  if(typeof renderMt5Trade==="function"&&typeof mt5Screen!=="undefined"&&mt5Screen==="trade")renderMt5Trade();
}
function tickFallback(){if(isLive)return;updatePriceLine();if(!ws||ws.readyState>1)connectWS();}
function updatePriceLine(){
  if(el("liveDot"))el("liveDot").textContent=!isMarketOpen()?"🔴 CLOSED • Mon 01:00 EAT":is24_7()?"🟢 24/7 • "+nairobiNow()+" EAT":isLive?"🟢 LIVE • "+nairobiNow()+" EAT":"🟡 CONNECTING";
  if(el("priceLine"))el("priceLine").textContent=disp(symbol)+"  "+fmt(lastPrice);
  if(el("symName"))el("symName").textContent=getMarket().name;
  if(el("chartSym"))el("chartSym").textContent=disp(symbol);
  if(el("topPrice"))el("topPrice").textContent=fmt(lastPrice);
  if(el("tradeBarPrice"))el("tradeBarPrice").textContent=disp(symbol)+"  "+fmt(lastPrice);
  var chgEl=el("symChange");if(chgEl){chgEl.textContent=(getMarket().chg>=0?"+":"")+getMarket().chg.toFixed(2)+"%";chgEl.className=getMarket().chg>=0?"up":"down";}
  var last=candles[candles.length-1];
  if(last&&el("candleInfo")&&chartMode!=="line")el("candleInfo").textContent=fmtTimeNairobi(last.time)+" EAT • O "+fmtFor(symbol,last.open)+" H "+fmtFor(symbol,last.high)+" L "+fmtFor(symbol,last.low)+" C "+fmtFor(symbol,last.close);
  if(chartMode==="line"&&el("candleInfo"))el("candleInfo").textContent=(typeof tradeType!=="undefined"&&tradeType==="multi"?"Multiplier":"Terminal")+" - "+fmt(lastPrice)+" - "+nairobiNow()+" EAT";
}
function connectWS(){if(ws&&(ws.readyState===0||ws.readyState===1))return;
  
  try{ws=new WebSocket("wss://api.derivws.com/trading/v1/options/ws/public");}catch(e){startFallback();return;}
  ws.onopen=function(){
    wsRetry=0;loadCandles();
    for(var i=0;i<MARKETS.length;i++)if(isMarketOpen(MARKETS[i].id))ws.send(JSON.stringify({ticks:MARKETS[i].id,subscribe:1}));
  };
  ws.onmessage=function(e){
    var d=null;try{d=JSON.parse(e.data);}catch(err){return;}
    if(d.error){console.log("Deriv",d.error.message);return;}
    if(d.msg_type==="candles"&&d.candles){if(d.echo_req&&(d.echo_req.ticks_history!==symbol||d.echo_req.granularity!==granularity))return;isLive=true;clearInterval(simTimer);handleCandles(d.candles);}
    if(d.msg_type==="ohlc"&&d.ohlc){window._lastTickAt=Date.now();
      if(d.ohlc.symbol&&d.ohlc.symbol!==symbol)return;
      if(!isMarketOpen(symbol))return;
      isLive=true;updateCandle(d.ohlc);
    }
    if(d.msg_type==="tick"&&d.tick){window._lastTickAt=Date.now();
      if(!isMarketOpen(d.tick.symbol))return;
      isLive=true;clearInterval(simTimer);
      for(var i=0;i<MARKETS.length;i++)if(MARKETS[i].id===d.tick.symbol){MARKETS[i].price=parseFloat(d.tick.quote);updateChg(MARKETS[i]);}
      window._serverOffset=d.tick.epoch-Math.floor(Date.now()/1000);if(d.tick.symbol===symbol){lastPrice=parseFloat(d.tick.quote);recordDigit(lastPrice);pushTickPoint(lastPrice,d.tick.epoch);updateLiveCandleFromTick(lastPrice,d.tick.epoch);updatePositionsLive();}
      if(Date.now()-lastRender>800){lastRender=Date.now();renderMarkets();}
      updatePriceLine();
    }
  };
  ws.onclose=function(){isLive=false;ws=null;wsRetry++;updatePriceLine();startFallback();setTimeout(connectWS,3000);};
  ws.onerror=function(){isLive=false;updatePriceLine();};
}
function loadCandles(){if(!ws||ws.readyState!==1){connectWS();return;}ws.send(JSON.stringify({ticks_history:symbol,adjust_start_time:1,count:500,end:"latest",style:"candles",granularity:granularity,subscribe:1}));}
function handleCandles(list){
  var map={};
  for(var i=0;i<list.length;i++){var t=candleStart(list[i].epoch);map[t]={time:t,open:parseFloat(list[i].open),high:parseFloat(list[i].high),low:parseFloat(list[i].low),close:parseFloat(list[i].close)};}
  candles=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.time-b.time;});if(candles.length>600)candles=candles.slice(-600);
  if(candles.length){lastPrice=candles[candles.length-1].close;getMarket().price=lastPrice;getMarket().dayOpen=candles[0].open;updateChg(getMarket());}
  if(candles.length&&window._tickSymbol===symbol&&window._lastTickPrice&&window._lastTickEpoch){var lt=candleStart(window._lastTickEpoch),lc=candles[candles.length-1];if(lt===lc.time){lc.close=window._lastTickPrice;lc.high=Math.max(lc.high,lc.close);lc.low=Math.min(lc.low,lc.close);lastPrice=lc.close;}else if(lt>lc.time&&isMarketOpen()){var pc4=lc.close;candles.push({time:lt,open:window._lastTickPrice,high:window._lastTickPrice,low:window._lastTickPrice,close:window._lastTickPrice});lastPrice=window._lastTickPrice;}}
  applyPriceFormat();paintAllBodies();renderRenko();seedTickPoints();
  seedTickPoints();
  setTimeout(fitChart,80);setTimeout(fitChart,400);setTimeout(fitChart,1000);
  updateDayHL();runAI();updatePriceLine();updateCountdown();updateMultiLines();
}
function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();return !vr||vr.to>=candles.length-4;}catch(e){return true;}}
function followChart(f){if(f)try{var n=window._visBars||22;chart.timeScale().setVisibleLogicalRange({from:Math.max(0,candles.length+2-n),to:candles.length+2});}catch(e){}}
function updateLiveCandleFromTick(price,epoch){
  if(!isMarketOpen())return;
  window._tickSymbol=symbol;
  if(!candles.length){var t0=candleStart(epoch||Math.floor(Date.now()/1000));candles=[{time:t0,open:price,high:price,low:price,close:price}];if(chartMode!=="line")renderRenko();}
  window._lastTickEpoch=Math.max(window._lastTickEpoch||0,epoch||0);window._lastTickPrice=price;
  var t=candleStart(epoch||Math.floor(Date.now()/1000)),last=candles[candles.length-1],follow=chartAtEdge(),isNew=t>last.time;
  if(t<last.time){last.high=Math.max(last.high,price);last.low=Math.min(last.low,price);last.close=price;if(chartMode!=="line")renderRenko();return;}
  if(t>last.time){
    var pc=last.close;onCandleClose(last);
    
    last={time:t,open:price,high:price,low:price,close:price};
    candles.push(last);if(candles.length>240)candles.shift();
  }else{last.high=Math.max(last.high,price);last.low=Math.min(last.low,price);last.close=price;}
  if(chartMode!=="line")renderRenko();followChart(follow);
}
function updateCandle(o){
  if(!o||!isMarketOpen())return;
  if(o.granularity&&o.granularity!==granularity)return;
  var t=candleStart(o.open_time||o.epoch||Math.floor(Date.now()/1000));
  var bar={time:t,open:parseFloat(o.open),high:parseFloat(o.high),low:parseFloat(o.low),close:parseFloat(o.close)};
  var last=candles[candles.length-1],follow=chartAtEdge(),isNew=!!last&&t>last.time;
  if(!last)candles=[bar];
  else if(t<last.time)return;
  else if(t>last.time){var pc2=last.close;onCandleClose(last);candles.push(bar);}
  else{var cur=candles[candles.length-1];cur.high=Math.max(cur.high,bar.high);cur.low=Math.min(cur.low,bar.low);cur.close=bar.close;bar=cur;}window._lastTickPrice=bar.close;window._tickSymbol=symbol;
  lastPrice=bar.close;getMarket().price=lastPrice;updateChg(getMarket());
  if(chartMode!=="line")renderRenko();followChart(follow);pushTickPoint(lastPrice,o.epoch);runAI();updatePositionsLive();updatePriceLine();
}
window._tickWatchdog=setInterval(function(){if(isLive&&window._lastTickAt&&Date.now()-window._lastTickAt>15000){isLive=false;window._lastTickAt=0;try{ws.close();}catch(e){}startFallback();updatePriceLine();}},3000);
function startFallback(){clearInterval(simTimer);simTimer=setInterval(tickFallback,1000);}
function calcRSI(data,period){if(data.length<period+1)return 50;var g=0,l=0;for(var i=data.length-period;i<data.length;i++){var d=data[i]-data[i-1];if(d>0)g+=d;else l-=d;}return 100-(100/(1+(g/(l||1))));}
function calcEMA(data,n){if(data.length<n)return data[data.length-1]||0;var k=2/(n+1),ema=data[data.length-n];for(var i=data.length-n+1;i<data.length;i++)ema=data[i]*k+ema*(1-k);return ema;}
function runAI(){
  if(candles.length<30)return;
  var closes=[];for(var i=0;i<candles.length;i++)closes.push(candles[i].close);
  var r=calcRSI(closes,14),e9=calcEMA(closes,9),e21=calcEMA(closes,21),e50=calcEMA(closes,50);
  var trend=e9>e21&&e21>e50?"UPTREND":e9<e21&&e21<e50?"DOWNTREND":"SIDEWAYS";
  var signal="WAIT",conf=52;
  if(!isMarketOpen()){signal="WAIT";conf=0;}
  else if(trend==="UPTREND"&&r<68){signal="BUY";conf=72;}
  else if(trend==="DOWNTREND"&&r>32){signal="SELL";conf=71;}
  else if(r>75){signal="SELL";conf=64;}
  else if(r<25){signal="BUY";conf=64;}
  if(window._aiMulti){signal=window._aiMulti.dir>0?"BUY":window._aiMulti.dir<0?"SELL":"WAIT";conf=window._aiMulti.conf;}currentSignal=signal;currentConf=conf;
  
  
  if(el("aiConfBig"))el("aiConfBig").textContent=conf+"%";
  if(el("aiRsi"))el("aiRsi").textContent=r.toFixed(1);
  if(el("aiTrend"))el("aiTrend").textContent=trend;
  if(el("aiReason"))el("aiReason").textContent=signal==="WAIT"?"No clear edge. Wait for next candle.":signal+" - score confirmed, RSI "+r.toFixed(0);
  if(el("confFill"))el("confFill").style.width=conf+"%";
  if(el("aiBadge"))el("aiBadge").textContent=!isMarketOpen()?"CLOSED":conf>=70?"STRONG":"LIVE";
  if(el("tradeBarText"))el("tradeBarText").textContent="AI: "+signal+" • "+conf+"% • "+nairobiNow()+" EAT";
}
function calcPnl(p){
  if(p.real)return Number(p.livePnl||0);
  var cur=(p.symbol===symbol)?lastPrice:getPriceFor(p.symbol);
  var move=(p.dir==="BUY")?(cur-p.entry):(p.entry-cur);
  if(p.digits)return move>0?p.stake*0.95:(move<0?-p.stake:0);
  return Math.max(-p.stake,(move/p.entry)*p.stake*p.mult);
}
function updateBalanceDisplay(){
  var fl=0;
  for(var i=0;i<positions.length;i++)if(positions[i].open&&!positions[i].real)fl+=calcPnl(positions[i]);
  var eq=balance+fl;
  if(el("balance"))el("balance").textContent=money(eq);
  if(el("equityLine"))el("equityLine").textContent="$"+eq.toFixed(0);
}
function updateStats(){var total=totalWins+totalLosses;if(el("winRate"))el("winRate").textContent=total>0?Math.round(totalWins/total*100)+"%":"—";if(el("totalTrades"))el("totalTrades").textContent=total;if(el("totalProfit")){el("totalProfit").textContent=(totalRealized>=0?"+":"")+money(totalRealized);el("totalProfit").style.color=totalRealized>=0?"#00D68F":"#FF5C6C";}}
function renderPositions(){var box=el("positions");var open=positions.filter(function(p){return p.open;});if(el("openCount"))el("openCount").textContent=open.length?"("+open.length+")":"";if(box)box.innerHTML=open.length?open.length+" open position(s)":"";}
function checkMultiTpSl(){
  var changed=false;
  positions.slice().forEach(function(p){
    if(!p.open||p.real||p.digits)return;
    var pnl=calcPnl(p);
    if((p.tp>0&&pnl>=p.tp)||(p.sl>0&&pnl<=-p.sl)){
      closePosition(p.id);
      showToast((pnl>=0?"✅ TP hit ":"❌ SL hit ")+(pnl>=0?"+":"")+money(pnl),pnl>=0);
      changed=true;
    }
  });
  if(changed)updateMultiLines();
}
function updatePositionsLive(){checkMultiTpSl();renderPositions();updateBalanceDisplay();var _n=Date.now();if(typeof renderMt5Trade==="function"&&document.getElementById("mt5Positions")&&_n-(window._mt5T||0)>500){window._mt5T=_n;try{renderMt5Trade();}catch(e){}}if(typeof renderMulti==="function"&&typeof tradeType!=="undefined"&&tradeType==="multi")renderMulti();}
async function placeTrade(dir){if(!isLive||!navigator.onLine){alert("No connection. Trading paused until live feed returns.");return;}
  if(/^R_/.test(symbol)){showToast("🔢 Volatility is Digits only — use OVER/UNDER",false);return;}
  if(!isMarketOpen()){
    showToast("🔴 Market Closed — Opens Mon 01:00 EAT",false);
    if(el("tradeMsg"))el("tradeMsg").textContent="🔴 "+getMarket().name+" closed weekend. Try Boom 1000 or BTC/USD.";
    return;
  }
  var _isM=typeof tradeType!=="undefined"&&tradeType==="multi";var stake=parseFloat(el(_isM?"multiStake":"stake").value)||5;
  if(balance<=0){showToast("Balance $0 — Reset Demo / Deposit",false);return;}
  if(stake>balance){showToast("Stake > balance "+money(balance),false);return;}
  var mult=parseInt(el("multiplier").value,10)||100,tp=parseFloat(el(_isM?"multiTp":"tp").value)||0,sl=parseFloat(el(_isM?"multiSl":"sl").value)||0;
  
  var isMulti=true;
  if(mode==="real"){
    var label=isMulti?(dir==="BUY"?"UP":"DOWN"):(dir==="BUY"?"RISE":"FALL");
    if(!(await showConfirm("🔴 REAL "+label+"\n"+getMarket().name+" • Stake $"+stake+(isMulti?" • x"+mult+" • TP $"+tp+" • SL $"+sl:" • Duration "+Math.max(1,Math.round(granularity/60))+" min")+"\nBalance "+money(balance)+"\nContinue?")))return;
    showToast("🔴 Sending Real trade to Deriv…",true);
    try{
      var spec=isMulti
        ?{amount:stake,contract_type:dir==="BUY"?"MULTUP":"MULTDOWN",symbol:symbol,multiplier:mult,take_profit:tp||null,stop_loss:sl||null}
        :{amount:stake,contract_type:dir==="BUY"?"CALL":"PUT",symbol:symbol,duration:Math.max(1,Math.round(granularity/60)),duration_unit:"m"};
      var buy=await derivBuyContract(spec);
      posId++;positions.push({id:posId,dir:dir,symbol:symbol,entry:lastPrice,stake:stake,mult:mult,tp:tp,sl:sl,open:true,real:true,multi:isMulti,contractId:buy.contract_id,livePnl:0,time:Date.now()});
      showToast("✅ REAL "+label+" "+disp(symbol)+" • Contract "+buy.contract_id,true);
      if(el("tradeMsg"))el("tradeMsg").textContent="🔴 Real "+label+" "+disp(symbol)+" • Contract "+buy.contract_id;
      renderPositions();updateMultiLines();
      if(typeof loadDerivAccounts==="function")loadDerivAccounts(true);
    }catch(e){
      showToast("❌ Deriv: "+e.message,false);
      if(el("tradeMsg"))el("tradeMsg").textContent="❌ Deriv: "+e.message;
    }
    return;
  }
  var curCandle=candles.length?candles[candles.length-1].time:0;
  if(!isMulti&&positions.some(function(p){return p.open&&!p.real&&p.candleTime===curCandle&&p.dir===dir&&!p.copy&&p.symbol===symbol;})){showToast("Already "+dir+" this candle",false);return;}
  posId++;positions.push({id:posId,dir:dir,symbol:symbol,entry:lastPrice,candleTime:curCandle,candleOpen:candles.length?candles[candles.length-1].open:lastPrice,stake:stake,mult:mult,tp:tp,sl:sl,open:true,realized:0,time:Date.now(),multi:isMulti});
  if(el("tradeMsg"))el("tradeMsg").textContent="✅ "+dir+" "+disp(symbol)+" @ "+fmt(lastPrice)+" • Stake $"+stake+" • "+nairobiNow()+" EAT";
  showToast("✅ "+(isMulti?(dir==="BUY"?"UP":"DOWN"):dir)+" "+disp(symbol)+" x"+mult+" — $"+stake,true);
  renderPositions();updateBalanceDisplay();saveState();updateMultiLines();
}
async function closePosition(id){
  var p=null;
  for(var i=0;i<positions.length;i++)if(positions[i].id===id&&positions[i].open)p=positions[i];
  if(!p)return;
  if(p.real){
    if(!p.multi){showToast("Real Rise/Fall/Digits closes at expiry",false);return;}
    if(!(await showConfirm("Close Real Multiplier contract "+p.contractId+"?\nLive P&L "+money(calcPnl(p)))))return;
    try{
      await derivSellContract(p.contractId);
      showToast("✅ Real contract closing…",true);
    }catch(e){showToast("❌ Deriv: "+e.message,false);}
    return;
  }
  var fl=calcPnl(p);
  if(p.tp>0)fl=Math.min(fl,p.tp);
  if(p.sl>0)fl=Math.max(fl,-p.sl);
  p.open=false;balance+=fl;if(mode==="demo")demoBalance=balance;totalRealized+=fl;
  if(fl>=0)totalWins++;else totalLosses++;
  addTx("Close Trade",fl,p.dir+" "+disp(p.symbol)+(p.multi?" • Multiplier x"+p.mult:""));
  updateStats();renderPositions();updateBalanceDisplay();saveState();updateMultiLines();
}
async function closeAllPositions(){var ids=positions.filter(function(p){return p.open;}).map(function(p){return p.id;});if(!ids.length){if(el("tradeMsg"))el("tradeMsg").textContent="No open positions.";return;}for(var i=0;i<ids.length;i++)await closePosition(ids[i]);}
loadState();
weekdayWasOpen=isMarketOpen("frxEURUSD");
if(demoBalance<100&&localStorage.getItem("nokyee_user")){demoBalance=10000;balance=10000;saveState();}
if(userName==="Guest"||!localStorage.getItem("nokyee_user")){showGate();}else{hideGate();}
document.querySelectorAll("#tfBar button").forEach(function(b){b.classList.toggle("active",parseInt(b.dataset.tf,10)===granularity);});renderMarkets();renderCopy();buildHistory();startFallback();connectWS();renderPositions();updateStats();updateBalanceDisplay();updateRisk();updateCountdown();renderWallet();
setTimeout(fitChart,300);

// Offline guard
(function(){
  var b=document.createElement("div");
  b.id="offlineBanner";
  b.textContent="No connection - trading paused. Prices are not live.";
  b.style.cssText="display:none;position:fixed;top:0;left:0;right:0;z-index:99999;background:#c0392b;color:#fff;text-align:center;padding:10px;font-size:14px;font-weight:600";
  document.body.appendChild(b);
  function upd(){
    var off=!navigator.onLine;
    b.style.display=off?"block":"none";
    document.querySelectorAll("button").forEach(function(btn){
      var t=(btn.textContent||"").trim().toUpperCase();
      if(t==="BUY"||t==="SELL"){btn.disabled=off;btn.style.opacity=off?"0.4":"";}
    });
    if(!off&&typeof syncRealPositions==="function")syncRealPositions();
  }
  window.addEventListener("offline",upd);
  window.addEventListener("online",upd);
  setInterval(upd,1000);upd();
})();

// Steady balance bar: figures update, layout does not move
(function(){
  var st=document.createElement("style");
  st.textContent=".steadyBalance{font-variant-numeric:tabular-nums!important;white-space:nowrap!important;flex:0 0 auto!important;min-width:175px!important}.steadyBalance *{font-variant-numeric:tabular-nums!important;white-space:nowrap!important}";
  document.head.appendChild(st);
  function fix(){
    document.querySelectorAll("div,span").forEach(function(el){
      if(el.dataset.steadyBalance)return;
      var t=el.textContent||"";
      if(t.indexOf("P/L")!==-1&&t.indexOf("$")!==-1&&t.length<60){
        el.dataset.steadyBalance="1";
        el.classList.add("steadyBalance");
      }
    });
  }
  setInterval(fix,1000);fix();
})();
