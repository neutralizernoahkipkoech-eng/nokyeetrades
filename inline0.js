
var mt5Screen=(localStorage.getItem('nokyeetrades_mt5_screen')||"charts"),tradeType=(["mt5","digits","multi"].indexOf(localStorage.getItem('nokyeetrades_trade_type'))>=0?localStorage.getItem('nokyeetrades_trade_type'):"mt5"),digitBarrier=5;function liveNow(){if(typeof isLive!=="undefined"&&isLive){window._everLive=true;return true;}return !!(window._everLive&&Date.now()<(window._switchingUntil||0));}
function ttDigits(id){return /^R_/.test(id)||id==="stpRNG"||/^JD/.test(id);}
function ttSynthetic(id){return /^R_/.test(id)||/^(BOOM|CRASH|JD)/.test(id)||id==="stpRNG";}
function tt24(id){return !(id.indexOf("frx")===0||id.indexOf("OTC_")===0);}
function ttOpen(id){
  if(tt24(id))return true;
  var n=new Date(),d=n.getUTCDay(),h=n.getUTCHours();
  return !(d===6||(d===0&&h<22)||(d===5&&h>=22));
}
function ttMarkets(){
  if(tradeType==="digits")return MARKETS.filter(function(m){return ttDigits(m.id);});
  if(tradeType==="multi")return MARKETS.filter(function(m){return tt24(m.id)&&!/^R_/.test(m.id);});
  return MARKETS.filter(function(m){return !ttSynthetic(m.id);});
}
function ttDefault(t){
  if(t==="digits")return "R_100";
  if(t==="multi")return "BOOM1000";
  var list=MARKETS.filter(function(m){return !ttSynthetic(m.id);});
  var eur=list.filter(function(m){return m.id==="frxEURUSD";})[0];
  return eur?eur.id:(list[0]?list[0].id:"BOOM1000");
}
function setTradeType(t){tradeType=t;window._switchingUntil=Date.now()+30000;try{localStorage.setItem('nokyeetrades_trade_type',t);localStorage.setItem('nokyeetrades_last_tab','app');}catch(e){}
  if(!ttMarkets().some(function(m){return m.id===symbol;})){
    switchMarket(ttDefault(t));
  }
  syncTradeType();syncOrderBar();
  showToast((t==="digits"?"🔢 Digits":t==="multi"?"💥 Multiplier":"📈 MT5")+" • "+getMarket().name,true);
}
function switchTradeTypeMarket(id){window._switchingUntil=Date.now()+30000;try{localStorage.setItem('nokyeetrades_symbol_'+tradeType,id);}catch(e){}switchMarket(id);syncOrderBar();syncTradeType();}
function syncTradeType(){try{localStorage.setItem('nokyeetrades_trade_type',tradeType);if(typeof symbol!=="undefined"&&symbol)localStorage.setItem('nokyeetrades_symbol_'+tradeType,symbol);}catch(e){}
  ["mt5","digits","multi"].forEach(function(t){
    var b=document.getElementById("tt-"+t);
    if(b){b.classList.toggle("active",t===tradeType);b.disabled=false;}
  });
  document.body.classList.toggle("digits-mode",tradeType==="digits");
  document.body.classList.toggle("multi-mode",tradeType==="multi");
  document.getElementById("digitsPanel").classList.toggle("hidden",tradeType!=="digits");
  document.getElementById("multiPanel").classList.toggle("hidden",tradeType!=="multi");
  document.getElementById("mt5TopBar").style.display=tradeType==="mt5"?"":"none";
  var labels={mt5:"📈 MT5 Markets",digits:"🔢 Digits Markets",multi:"💥 Multiplier Markets"};
  document.getElementById("tradeTypeLabel").textContent=labels[tradeType];
  document.getElementById("tradeTypeMarket").innerHTML=ttMarkets().map(function(m){
    return '<option value="'+m.id+'"'+(m.id===symbol?" selected":"")+'>'+m.name+(!ttOpen(m.id)?" • CLOSED Mon 01:00 EAT":"")+'</option>';
  }).join("");
  if(typeof setChartMode==="function")setChartMode(tradeType==="multi"?"line":"candle");
  if(tradeType==="digits")renderDigits();
  if(tradeType==="multi")renderMulti();
  if(tradeType!=="digits"){
    setTimeout(function(){if(typeof fitChart==="function")fitChart();},80);
    setTimeout(function(){if(typeof fitChart==="function")fitChart();},350);
  }
}
function setMultiplier(v){
  document.getElementById("multiplier").value=String(v);
  renderMulti();
  if(typeof updateMultiLines==="function")updateMultiLines();
}
function multiChanged(){
  document.getElementById("stake").value=document.getElementById("multiStake").value;
  document.getElementById("tp").value=document.getElementById("multiTp").value;
  document.getElementById("sl").value=document.getElementById("multiSl").value;
  updateRisk();renderMulti();
  if(typeof updateMultiLines==="function")updateMultiLines();
}
function renderMulti(){
  var mult=document.getElementById("multiplier").value||100;
  document.querySelectorAll("#multiPills button").forEach(function(b){
    b.classList.toggle("active",b.dataset.mult===String(mult));
  });
  document.getElementById("multiStake").value=document.getElementById("stake").value||5;
  document.getElementById("multiTp").value=document.getElementById("tp").value||10;
  document.getElementById("multiSl").value=document.getElementById("sl").value||5;
  document.getElementById("multiUpPrice").textContent=fmt(lastPrice);
  document.getElementById("multiDownPrice").textContent=fmt(lastPrice);
  document.getElementById("multiMsg").textContent=(mode==="real"?"🔴 REAL • ":"")+"Multiplier x"+mult+" • Stake $"+document.getElementById("multiStake").value+" • TP $"+document.getElementById("multiTp").value+" • SL $"+document.getElementById("multiSl").value;
}
function setDigitBarrier(d){digitBarrier=d;renderDigits();}
function digitStakeChanged(){
  document.getElementById("stake").value=document.getElementById("digitStake").value;
  updateRisk();renderDigits();
}
function stepDigitStake(dir){
  var v=Math.max(1,(parseFloat(document.getElementById("digitStake").value)||5)+dir);
  document.getElementById("digitStake").value=v;digitStakeChanged();
}
function renderDigits(){
  var box=document.getElementById("digitCursor");if(!box)return;
  var stats=typeof digitStats==="function"?digitStats():[0,0,0,0,0,0,0,0,0,0];
  var ld=typeof lastDigit!=="undefined"?lastDigit:null;
  var pd=typeof pendingDigit!=="undefined"?pendingDigit:null;
  var h="";
  for(var d=0;d<=9;d++){
    h+='<div class="digitCell'+(d===ld?" live":"")+(d===digitBarrier?" barrier":"")+'" onclick="setDigitBarrier('+d+')"><b>'+d+'</b><small>'+stats[d]+'%</small></div>';
  }
  box.innerHTML=h;
  var cursor=document.getElementById("digitMovingCursor");
  var liveCell=box.querySelector(".digitCell.live");
  if(cursor&&liveCell){
    cursor.style.left=(liveCell.offsetLeft+liveCell.offsetWidth/2)+"px";
    cursor.style.top=(liveCell.offsetTop+liveCell.offsetHeight+3)+"px";
    cursor.style.opacity="1";
  }else if(cursor)cursor.style.opacity="0";
  document.querySelectorAll(".barrierVal").forEach(function(e){e.textContent=digitBarrier;});
  document.getElementById("digitSym").textContent=getMarket().name;
  document.getElementById("digitPrice").textContent=fmt(lastPrice);
  document.getElementById("digitStatus").textContent=(mode==="real"?"🔴 REAL • ":"")+(liveNow()?"● LIVE • ":"● CONNECTING • ")+(typeof nairobiNow==="function"?nairobiNow()+" EAT":"");document.getElementById("digitStatus").style.color=liveNow()?"#00D68F":"#FFC107";
  document.getElementById("digitStake").value=document.getElementById("stake").value||5;
  if(typeof digitPayout==="function"){
    document.getElementById("payOver").textContent="Payout "+digitPayout("OVER",digitBarrier).toFixed(2)+"x";
    document.getElementById("payUnder").textContent="Payout "+digitPayout("UNDER",digitBarrier).toFixed(2)+"x";
  }
  document.getElementById("digitMsg").textContent=pd
    ?("⏳ "+(pd.real?"REAL ":"")+pd.type+" "+pd.barrier+" • "+pd.ticksLeft+" ticks left")
    :("Stake $"+(document.getElementById("stake").value||5)+" • Result after 5 ticks • Last digit: "+(ld===null?"—":ld));
}
window.addEventListener("resize",function(){if(tradeType==="digits")renderDigits();});
function showMt5(name){window._switchingUntil=Date.now()+30000;try{localStorage.setItem('nokyeetrades_last_tab','mt5');localStorage.setItem('nokyeetrades_mt5_screen',name||'quotes');}catch(e){}
  mt5Screen=name;
  ["quotes","trade","history","more"].forEach(function(s){
    var elx=document.getElementById("screen-"+s);
    if(elx)elx.classList.toggle("hidden",s!==name);
  });
  document.body.classList.toggle("mt5-charts",name==="charts");
  document.querySelectorAll("#mt5Nav button").forEach(function(b){b.classList.toggle("active",b.dataset.screen===name);});
  if(name==="quotes")renderQuotes();
  if(name==="trade")renderMt5Trade();
  if(name==="history")renderMt5History();
  if(name==="more")renderMt5More();
  if(name==="charts"&&tradeType!=="digits")syncTradeType();
  if(name==="charts"&&tradeType==="digits")setTimeout(renderDigits,60);
  window.scrollTo(0,0);
}
function spreadFor(m){return m.price*0.0002;}
function bidAsk(){
  var sp=spreadFor(getMarket());
  return{bid:lastPrice-sp/2,ask:lastPrice+sp/2,spread:sp};
}
function renderQuotes(){
  var box=document.getElementById("quotesList");if(!box)return;
  var q=(document.getElementById("quoteSearch").value||"").toLowerCase();
  var sorted=MARKETS.slice().sort(function(a,b){return (tt24(a.id)?0:1)-(tt24(b.id)?0:1);});
  var h=q?"":'<div class="mt5SectionTitle">🟢 24/7 MARKETS • Nairobi '+(typeof nairobiNow==="function"?nairobiNow():"")+' EAT</div>',lastGroup="",weekdayTitle=false;
  sorted.forEach(function(m){
    if(q&&m.name.toLowerCase().indexOf(q)===-1&&m.id.toLowerCase().indexOf(q)===-1)return;
    if(!q&&!tt24(m.id)&&!weekdayTitle){weekdayTitle=true;lastGroup="";h+='<div class="mt5SectionTitle">🏛️ WEEKDAY • Mon 01:00 - Sat 01:00 EAT</div>';}
    if(m.group&&m.group!==lastGroup&&!q){lastGroup=m.group;h+='<div class="mt5SectionTitle">'+m.group+'</div>';}
    var closed=!ttOpen(m.id);
    var sp=spreadFor(m),bid=m.price-sp/2,ask=m.price+sp/2,col=m.chg>=0?"#00D68F":"#FF5C6C";
    h+='<div class="quoteRow'+(m.id===symbol?" active":"")+'" style="'+(closed?"opacity:.45":"")+'" onclick="openQuote(\''+m.id+'\')">'
      +'<div><b>'+m.name+'</b><small>'+disp(m.id)+' • '+(closed?'<span style="color:#FF5C6C;font-weight:800">CLOSED • Mon 01:00 EAT</span>':tt24(m.id)?"24/7":"Weekday")+(ttDigits(m.id)?" • 🔢 Digits":"")+(ttSynthetic(m.id)&&!/^R_/.test(m.id)?" • 💥 Multiplier":"")+'</small><small style="color:'+col+'">'+(m.chg>=0?"▲ +":"▼ ")+m.chg.toFixed(2)+'% today</small></div>'
      +'<div class="quotePrice"><b style="color:#FF5C6C">'+fmtFor(m.id,bid)+'</b><small>Bid</small></div>'
      +'<div class="quotePrice"><b style="color:#00D68F">'+fmtFor(m.id,ask)+'</b><small>Ask</small></div></div>';
  });
  box.innerHTML=h||'<div class="empty">No symbol found.</div>';
  document.getElementById("quotesLive").textContent=liveNow()?"● LIVE EAT":"● CONNECTING";
}
function openQuote(id,forceType){
  if(forceType==="multi"||forceType==="digits"||forceType==="mt5")tradeType=forceType;
  else if(/^R_/.test(id))tradeType="digits";
  else if(ttSynthetic(id))tradeType="multi";
  else if(tradeType==="digits"&&!ttDigits(id))tradeType="mt5";
  else if(tradeType==="multi"&&!(tt24(id)&&!/^R_/.test(id)))tradeType="mt5";
  if(tradeType==="mt5"&&ttSynthetic(id))tradeType=/^R_/.test(id)?"digits":"multi";
  switchMarket(id);
  showMt5("charts");syncOrderBar();syncTradeType();
}
function floatingPnl(){var f=0;positions.forEach(function(p){if(p.open&&!p.real)f+=calcPnl(p);});return f;}
function renderMt5Trade(){
  var open=positions.filter(function(p){return p.open;});
  var floating=0;open.forEach(function(p){floating+=calcPnl(p);});
  var equity=balance+floatingPnl(),inPos=0;
  open.forEach(function(p){inPos+=p.stake;});
  document.getElementById("tradeSub").textContent=(mode==="demo"?"DEMO":"REAL")+" • USD • "+(userName||"Guest")+" • Nairobi EAT";
  document.getElementById("tradeSummary").innerHTML=
    '<div class="rowLine"><span>Balance:</span><b>'+money(balance)+'</b></div>'
    +'<div class="rowLine"><span>Equity:</span><b>'+money(equity)+'</b></div>'
    +'<div class="rowLine"><span>Margin (in positions):</span><b>'+money(inPos)+'</b></div>'
    +'<div class="rowLine"><span>Free Margin:</span><b>'+money(equity-inPos)+'</b></div>'
    +'<div class="rowLine"><span>Margin Level:</span><b>'+(inPos>0?Math.round(equity/inPos*100)+"%":"—")+'</b></div>'
    +'<div class="rowLine"><span>Floating P&L:</span><b style="color:'+(floating>=0?"#00D68F":"#FF5C6C")+'">'+(floating>=0?"+":"")+money(floating)+'</b></div>';
  var box=document.getElementById("mt5Positions");
  if(!open.length){box.innerHTML='<div class="empty">No open positions.<br><small>Go to Charts and BUY or SELL.</small></div>';return;}
  box.innerHTML=open.slice().reverse().map(function(p){
    var pnl=calcPnl(p),col=pnl>=0?"#00D68F":"#FF5C6C";
    var label=p.digits?p.dir:p.multi?(p.dir==="BUY"?"UP":"DOWN"):(p.dir==="BUY"?"buy":"sell");
    var kind=p.digits?"Digits":p.multi?"Multiplier x"+p.mult:"MT5";
    return '<div class="mt5Pos'+((p.dir==="SELL"||p.dir==="UNDER")?" sell":"")+'"><div class="mt5PosTop"><div><b>'+(p.real?"🔴 REAL ":"")+disp(p.symbol)+', '+label+' $'+p.stake+'</b><br><small>'+kind+' • '+fmtFor(p.symbol,p.entry)+' → '+fmtFor(p.symbol,p.currentSpot||getPriceFor(p.symbol))+(p.copy?" • Copy NOKYEE":"")+(p.contractId?" • Contract "+p.contractId:"")+'</small><br><small>TP $'+(p.tp||0)+' • SL $'+(p.sl||0)+'</small></div>'
      +'<div class="mt5Profit" style="color:'+col+'">'+(pnl>=0?"+":"")+pnl.toFixed(2)+'</div></div>'
      +'<button class="btn red smallBtn" style="margin-top:10px" onclick="closePosition('+p.id+');setTimeout(renderMt5Trade,600)">Close Position</button></div>';
  }).join("");
}
function renderMt5History(){
  var total=totalWins+totalLosses;
  document.getElementById("historySummary").innerHTML=
    '<div class="rowLine"><span>Net Profit:</span><b style="color:'+(totalRealized>=0?"#00D68F":"#FF5C6C")+'">'+(totalRealized>=0?"+":"")+money(totalRealized)+'</b></div>'
    +'<div class="rowLine"><span>Total Trades:</span><b>'+total+'</b></div>'
    +'<div class="rowLine"><span>Wins / Losses:</span><b>'+totalWins+' / '+totalLosses+'</b></div>'
    +'<div class="rowLine"><span>Win Rate:</span><b>'+(total?Math.round(totalWins/total*100)+"%":"—")+'</b></div>'
    +'<div class="rowLine"><span>Balance:</span><b>'+money(balance)+'</b></div>';
  var box=document.getElementById("mt5History");
  if(!walletTx.length){box.innerHTML='<div class="empty">No history yet.</div>';return;}
  box.innerHTML=walletTx.slice(0,40).map(function(t){
    var col=t.amount>=0?"#00D68F":"#FF5C6C";
    return '<div class="histRow"><div><b>'+t.type+'</b><small>'+new Date(t.time).toLocaleString("en-GB",{timeZone:"Africa/Nairobi"})+' EAT'+(t.note?" • "+t.note:"")+'</small></div>'
      +'<div style="text-align:right"><b style="color:'+col+';font-family:monospace">'+(t.amount>=0?"+":"")+money(t.amount)+'</b><small>Bal '+money(t.balanceAfter)+'</small></div></div>';
  }).join("");
}
function renderMt5More(){
  document.getElementById("moreName").textContent=userName||"NOKYEE TRADES";
  document.getElementById("moreSub").textContent=(mode==="demo"?"DEMO":"REAL")+" • "+money(balance)+(localStorage.getItem("nokyee_email")?" • "+localStorage.getItem("nokyee_email"):"");
  var rs=document.getElementById("realSub");
  if(rs)rs.textContent=(typeof isDerivLoggedIn==="function"&&isDerivLoggedIn())?("Connected • "+money(realBalance)):"Tap to login with Deriv";
}
function switchReal(){
  localStorage.setItem("nokyee_want_real","1");
  if(typeof isDerivLoggedIn==="function"&&!isDerivLoggedIn()){
    showToast("🔴 Login with Deriv to show Real balance",false);
    if(typeof connectWithDerivOAuth==="function")connectWithDerivOAuth();
    return;
  }
  setMode("real");
  if(typeof loadDerivAccounts==="function")loadDerivAccounts(true);
  syncTradeBalance();renderMt5More();
  showToast("🔴 Real • "+money(balance),true);
}
function switchDemo(){
  localStorage.removeItem("nokyee_want_real");
  setMode("demo");syncTradeBalance();renderMt5More();
  showToast("🟢 Demo • "+money(balance),true);
}
function lotFromStake(){var s=parseFloat(document.getElementById("stake").value)||5;return Math.max(0.01,s/500);}
function stepLot(dir){
  var lot=Math.max(0.01,Math.round((lotFromStake()+dir*0.01)*100)/100);
  var stake=Math.round(lot*500);
  document.getElementById("stake").value=stake;
  document.getElementById("sl").value=stake;
  document.getElementById("tp").value=stake*2;
  updateRisk();syncOrderBar();
}
function syncOrderBar(){
  var stake=parseFloat(document.getElementById("stake").value)||5;
  var tp=parseFloat(document.getElementById("tp").value)||0;
  var sl=parseFloat(document.getElementById("sl").value)||0;
  document.getElementById("orderStake").textContent="$"+stake;
  document.getElementById("orderMeta").innerHTML="SL <b>$"+sl+"</b> • TP <b>$"+tp+"</b>";
  document.getElementById("sheetStake").value=stake;
  document.getElementById("sheetTp").value=tp;
  document.getElementById("sheetSl").value=sl;
  document.getElementById("lotSize").textContent=lotFromStake().toFixed(2);
  document.querySelectorAll("#stakePresets button").forEach(function(b){
    b.classList.toggle("active",parseFloat(b.textContent.replace("$",""))===stake);
  });
  updateOrderPrices();
  if(tradeType==="digits")renderDigits();
  if(tradeType==="multi")renderMulti();
}
function updateOrderPrices(){
  var ba=bidAsk();
  ["sellPrice","sheetSellPrice","topSellPrice"].forEach(function(id){document.getElementById(id).textContent=fmt(ba.bid);});
  ["buyPrice","sheetBuyPrice","topBuyPrice"].forEach(function(id){document.getElementById(id).textContent=fmt(ba.ask);});
  document.getElementById("orderTitle").textContent=getMarket().name;
  document.getElementById("orderSub").textContent="Market Execution • "+(mode==="demo"?"Demo":"Real")+" • Spread "+fmt(ba.spread);
  if(tradeType==="multi")renderMulti();
}
function setStakePreset(v){
  document.getElementById("stake").value=v;
  document.getElementById("sl").value=v;
  document.getElementById("tp").value=v*2;
  updateRisk();syncOrderBar();
}
function sheetToRisk(){
  document.getElementById("stake").value=document.getElementById("sheetStake").value;
  document.getElementById("tp").value=document.getElementById("sheetTp").value;
  document.getElementById("sl").value=document.getElementById("sheetSl").value;
  updateRisk();syncOrderBar();
}
function openOrderSheet(){syncOrderBar();document.getElementById("orderSheet").classList.remove("hidden");document.getElementById("sheetBackdrop").classList.remove("hidden");}
function closeOrderSheet(){document.getElementById("orderSheet").classList.add("hidden");document.getElementById("sheetBackdrop").classList.add("hidden");}
function syncTradeBalance(){
  var equity=balance+floatingPnl();
  document.getElementById("tradeBalPill").textContent=equity.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  updateOrderPrices();
  document.getElementById("lotSize").textContent=lotFromStake().toFixed(2);
}
setInterval(function(){
  if(document.body.classList.contains("gate-open"))return;
  syncTradeBalance();
  if(mt5Screen==="quotes")renderQuotes();
  if(mt5Screen==="trade")renderMt5Trade();
},1000);
(function(){
  var q=new URLSearchParams(window.location.search);
  var s=q.get("symbol"),t=q.get("type");
  if(t==="multi"||t==="digits"||t==="mt5")tradeType=t;
  if(s&&MARKETS.some(function(m){return m.id===s;})){
    setTimeout(function(){
      openQuote(s,t);
      window.history.replaceState({},document.title,window.location.pathname);
    },700);
  }else if(t){
    setTimeout(function(){setTradeType(t);},700);
  }
})();
try{var _sv=localStorage.getItem('nokyeetrades_symbol_'+tradeType);if(_sv&&_sv!==symbol&&ttMarkets().some(function(m){return m.id===_sv;}))switchMarket(_sv);}catch(e){}if(!ttMarkets().some(function(m){return m.id===symbol;}))switchMarket(ttDefault(tradeType));
syncOrderBar();syncTradeBalance();syncTradeType();if(mt5Screen&&mt5Screen!=="charts")showMt5(mt5Screen);
setInterval(function(){var e=document.getElementById("multiStatus");if(e){e.textContent=(mode==="real"?"🔴 REAL • ":"")+(liveNow()?"● LIVE":"● CONNECTING");e.style.color=liveNow()?"#00D68F":"#FFC107";}},500);
