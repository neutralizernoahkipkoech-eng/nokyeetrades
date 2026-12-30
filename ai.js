(function(){
if(document.getElementById("aiPanel"))return;
var css=document.createElement("style");css.textContent=`
#aiPanel{order:7!important;position:relative;margin:14px 0 90px;padding:18px;border-radius:20px;color:#EDF3FB;font-family:Inter,system-ui,sans-serif;background:linear-gradient(165deg,#0D1730,#070D1C 60%);border:1px solid rgba(0,214,255,.28);box-shadow:0 24px 60px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06)}
.drawToolbar{display:none!important}#multiPanel{order:6!important}
.aiHd{display:flex;align-items:center;gap:10px}
.aiLogo{width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#00D6FF,#7C4DFF);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:15px;color:#fff;box-shadow:0 8px 20px rgba(0,150,255,.4)}
.aiTtl{font-weight:900;letter-spacing:.6px;font-size:15px}.aiSub{font-size:10px;color:#7E93B0;letter-spacing:1.2px}
.aiLive{margin-left:auto;font-size:10px;font-weight:800;color:#00D68F;display:flex;align-items:center;gap:6px}
.aiDot{width:8px;height:8px;border-radius:50%;background:#00D68F;animation:aiPulse 1.4s infinite}
@keyframes aiPulse{0%{box-shadow:0 0 0 0 rgba(0,214,143,.5)}100%{box-shadow:0 0 0 9px rgba(0,214,143,0)}}
.aiMain{display:flex;align-items:center;gap:16px;margin:16px 0 6px}
#aiRing{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
#aiRingIn{width:74px;height:74px;border-radius:50%;background:#0A1226;display:flex;flex-direction:column;align-items:center;justify-content:center}
#aiRingIn b{font-size:20px}#aiRingIn span{font-size:8px;color:#7E93B0;letter-spacing:1px}
#aiSignal{font-size:34px;font-weight:900;letter-spacing:.5px;line-height:1}
#aiConf{font-size:12px;color:#9FB3C8;margin-top:6px;line-height:1.5}
.aiMeter{height:10px;border-radius:99px;background:linear-gradient(90deg,#FF5C6C,#FFC857 50%,#00D68F);position:relative;margin:14px 0 4px}
#aiMark{position:absolute;top:-4px;width:4px;height:18px;background:#fff;border-radius:4px;box-shadow:0 0 8px #fff;transition:left .6s}
.aiScale{display:flex;justify-content:space-between;font-size:9px;color:#7E93B0;letter-spacing:1px}
.aiGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}
.aiCell{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:13px;padding:10px;text-align:center}
.aiCell b{display:block;font-size:14px;margin-top:3px}.aiCell span{font-size:9px;color:#7E93B0;letter-spacing:1px}
#aiReasons{font-size:12px;line-height:1.9;color:#C9D7EA}
.aiR i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px}
.aiRow{display:flex;gap:8px;margin-top:12px}
.aiRow label{flex:1;font-size:10px;color:#7E93B0;letter-spacing:.8px}
.aiRow select{width:100%;margin-top:5px;background:#131F3A;color:#fff;border:1px solid #26365C;border-radius:10px;padding:9px;font-weight:700}
.aiBtn{flex:1;border:0;border-radius:12px;padding:13px;font-weight:900;cursor:pointer;font-size:12px;letter-spacing:.5px}
#aiAuto{background:linear-gradient(135deg,#00D68F,#00A896);color:#03130C}
#aiAuto.off{background:#16263F;color:#00D68F}
#aiKill{background:linear-gradient(135deg,#FF5C6C,#D93A4E);color:#fff}
#aiLog{font-size:11px;color:#8FA3BC;max-height:70px;overflow:auto;margin-top:10px;line-height:1.6}
.aiDisc{font-size:9px;color:#556A86;margin-top:10px;line-height:1.5}`;
document.head.appendChild(css);
var p=document.createElement("div");p.id="aiPanel";p.innerHTML=`
<div class="aiHd"><div class="aiLogo">AI</div><div><div class="aiTtl">NOKYEE AI TRADING</div><div class="aiSub">SMART SIGNAL ENGINE V2</div></div><div class="aiLive"><span class="aiDot"></span>LIVE</div></div>
<div class="aiMain"><div id="aiRing"><div id="aiRingIn"><b id="aiPct">0%</b><span>CONFIDENCE</span></div></div>
<div><div id="aiSignal">ANALYZING</div><div id="aiConf">Collecting market data...</div></div></div>
<div class="aiMeter"><div id="aiMark" style="left:50%"></div></div>
<div class="aiScale"><span>STRONG SELL</span><span>NEUTRAL</span><span>STRONG BUY</span></div>
<div class="aiGrid">
<div class="aiCell"><span>ENTRY</span><b id="aiEntry">-</b></div>
<div class="aiCell"><span>STOP LOSS</span><b id="aiSL" style="color:#FF5C6C">-</b></div>
<div class="aiCell"><span>TAKE PROFIT</span><b id="aiTP" style="color:#00D68F">-</b></div>
<div class="aiCell"><span>RSI 14</span><b id="aiRSI">-</b></div>
<div class="aiCell"><span>TREND</span><b id="aiTrend">-</b></div>
<div class="aiCell"><span>MARKET</span><b id="aiRegime">-</b></div></div>
<div id="aiReasons"></div>
<div class="aiRow"><label>MAX OPEN TRADES<select id="aiMax"><option>1</option><option selected>3</option><option>5</option><option>10</option><option>20</option></select></label>
<label>MIN CONFIDENCE<select id="aiConfSel"><option>55</option><option>60</option><option selected>70</option><option>75</option><option>85</option></select></label>
<label>TRADE EVERY<select id="aiEvery"><option value="10000">10 sec</option><option value="20000" selected>20 sec</option><option value="60000">1 min</option><option value="300000">5 min</option></select></label></div>
<div class="aiRow"><button class="aiBtn" id="aiApplyMulti" style="display:none;background:linear-gradient(135deg,#2F7CFF,#1B4FD8);color:#fff">APPLY AI x / TP / SL</button></div><div class="aiRow"><button class="aiBtn off" id="aiAuto">AUTO-TRADE: OFF</button><button class="aiBtn" id="aiKill">STOP ALL</button></div>
<div id="aiTrades" style="margin-top:12px"></div><div id="aiLog"></div>
<div class="aiDisc">AI combines EMA trend, MACD, RSI, momentum and volatility (ATR) for entry, stop loss and take profit. Trading carries risk and no signal is guaranteed. Test on demo first.</div>`;
var host=document.querySelector(".chartArea");
if(host&&host.parentNode)host.parentNode.insertBefore(p,host.nextSibling);else document.body.appendChild(p);
var auto=false,lastAuto=0;
function ema(a,n){var k=2/(n+1),e=a[0];for(var i=1;i<a.length;i++)e=a[i]*k+e*(1-k);return e;}
function rsi(a,n){var g=0,l=0;for(var i=a.length-n;i<a.length;i++){var d=a[i]-a[i-1];if(d>0)g+=d;else l-=d;}return l===0?100:100-100/(1+g/l);}
function fmt(v){return typeof fmtFor==="function"?fmtFor(symbol,v):v.toFixed(5);}
function $(id){return document.getElementById(id);}
function log(m){$("aiLog").innerHTML=new Date().toLocaleTimeString()+" - "+m+"<br>"+$("aiLog").innerHTML;}
$("aiAuto").onclick=function(){auto=!auto;this.textContent="AUTO-TRADE: "+(auto?"ON":"OFF");this.className="aiBtn"+(auto?"":" off");log(auto?"Auto-trade enabled":"Auto-trade disabled");};
window.applyAiMulti=function(){var a=window._aiMulti;if(!a)return;var stk=parseFloat(($("multiStake")||{}).value)||5;if(typeof setMultiplier==="function")setMultiplier(a.mult);if($("multiTp"))$("multiTp").value=(a.tpD||stk*0.4).toFixed(2);if($("multiSl"))$("multiSl").value=(a.slD||stk*0.25).toFixed(2);if(typeof multiChanged==="function")multiChanged();log("Applied AI x"+a.mult+" TP $"+(stk*0.4).toFixed(2)+" SL $"+(stk*0.25).toFixed(2));};var _ab=$("aiApplyMulti");if(_ab)_ab.onclick=window.applyAiMulti;
$("aiKill").onclick=function(){auto=false;$("aiAuto").textContent="AUTO-TRADE: OFF";$("aiAuto").className="aiBtn off";log("Emergency stop pressed");};
function tfLabel(g){return g>=86400?(g/86400)+"d":g>=3600?(g/3600)+"h":g>=60?(g/60)+"m":g+"s";}
function analyze(){
 p.style.display=(typeof tradeType==="undefined"||tradeType==="mt5"||tradeType==="multi")?"":"none";var _am=$("aiApplyMulti");if(_am)_am.style.display=(typeof tradeType!=="undefined"&&tradeType==="multi")?"":"none";var _anchor=(typeof tradeType!=="undefined"&&tradeType==="multi")?$("multiPanel"):$("mt5TopBar");if(_anchor&&_anchor.parentNode&&p.previousElementSibling!==_anchor)_anchor.parentNode.insertBefore(p,_anchor.nextSibling);
 if(typeof candles==="undefined"||candles.length<55||!lastPrice)return;
 var closed=candles.slice(0,-1);var c=closed.map(function(x){return x.close;});
 var e9=ema(c.slice(-40),9),e21=ema(c.slice(-60),21),e50=ema(c,50),r=rsi(c,14);
 var macd=ema(c.slice(-40),12)-ema(c.slice(-50),26);
 var mom=(c[c.length-1]-c[c.length-10])/c[c.length-10]*100;
 var atr=0;for(var i=closed.length-14;i<closed.length;i++)atr+=closed[i].high-closed[i].low;atr/=14;
 var score=0,rs=[];
function add(v,txt){score+=v;rs.push('<div class="aiR"><i style="background:'+(v>=0?"#00D68F":"#FF5C6C")+'"></i>'+txt+"</div>");}
var isMulti=(typeof tradeType!=="undefined"&&tradeType==="multi");
var atrPct=lastPrice?atr/lastPrice*100:0;
if(isMulti){
  var mom20=(c[c.length-1]-c[c.length-21])/c[c.length-21]*100;
  add(e21>e50?30:-30,e21>e50?"Long trend up (EMA21 above EMA50)":"Long trend down (EMA21 below EMA50)");
  add(lastPrice>e50?25:-25,lastPrice>e50?"Price above EMA50, hold UP side":"Price below EMA50, hold DOWN side");
  add(mom20>0?Math.min(20,mom20*300):-Math.min(20,-mom20*300),"20-candle momentum "+mom20.toFixed(3)+"%");
  if(r>52&&r<70)add(15,"RSI healthy trend at "+r.toFixed(0));
  else if(r<48&&r>30)add(-15,"RSI weak trend at "+r.toFixed(0));
  else add(r>=50?5:-5,"RSI extreme at "+r.toFixed(0)+", careful");
  var trendSign=e21>e50?1:-1;
  if(atrPct>=0.03&&atrPct<=0.35)add(10*trendSign,"Volatility good for multiplier, ATR "+atrPct.toFixed(3)+"%");
  else add(-10*trendSign,atrPct<0.03?"Too quiet, multiplier will crawl":"Too wild, stop-out risk, ATR "+atrPct.toFixed(3)+"%");

  var e50old=(typeof calcEMA==="function"&&c.length>60)?calcEMA(c.slice(0,-10),50):e50;
  var slope=e50-e50old;
  add(slope>0?15:-15,"EMA50 slope");
  var hh=Math.max.apply(null,c.slice(-10)),ph=Math.max.apply(null,c.slice(-20,-10));
  var ll=Math.min.apply(null,c.slice(-10)),pl=Math.min.apply(null,c.slice(-20,-10));
  if(hh>ph&&ll>pl)add(15,"Higher highs, higher lows");
  else if(hh<ph&&ll<pl)add(-15,"Lower highs, lower lows");
  else add(0,"No clear structure");
  var strength=Math.abs(e21-e50)/(atr||1);
  if(strength<0.3)add(-15*trendSign,"Weak trend, chop risk");
  else if(strength>1)add(10*trendSign,"Strong trend separation");
  score=score*100/145;
  window._aiMultSuggest=atrPct<0.05?200:atrPct<0.12?100:atrPct<0.25?50:20;
}else{
  var mom5=(c[c.length-1]-c[c.length-6])/c[c.length-6]*100;
  add(e9>e21?25:-25,e9>e21?"Short trend up (EMA9 above EMA21)":"Short trend down (EMA9 below EMA21)");
  add(macd>0?20:-20,macd>0?"MACD bullish for this candle":"MACD bearish for this candle");
  add(mom5>0?Math.min(20,mom5*600):-Math.min(20,-mom5*600),"5-candle momentum "+mom5.toFixed(3)+"%");
  add(lastPrice>e21?15:-15,lastPrice>e21?"Price above EMA21":"Price below EMA21");
  if(r>=72)add(-20,"RSI overbought "+r.toFixed(0)+", expiry reversal risk");
  else if(r<=28)add(20,"RSI oversold "+r.toFixed(0)+", bounce for expiry");
  else add(r>=50?10:-10,"RSI at "+r.toFixed(0));
}

if(!isMulti){
  if(Math.abs(e9-e21)<=atr*0.4)score*=0.6;
  if(score>0&&r>=70)score*=0.7;
  if(score<0&&r<=30)score*=0.7;
}
var alpha=isMulti?0.10:0.25;
var key=(isMulti?"_aiSmoothM_":"_aiSmoothT_")+(typeof symbol!=="undefined"?symbol:"");
window[key]=(typeof window[key]==="number")?window[key]*(1-alpha)+score*alpha:score;
score=window[key];
var conf=Math.min(96,Math.round(Math.abs(score)));
var enter=isMulti?55:30, exit=isMulti?35:12;
var dkey=(isMulti?"_aiDirM_":"_aiDirT_")+(typeof symbol!=="undefined"?symbol:"");
var prevDir=window[dkey]||0;
var dir=score>=enter?1:score<=-enter?-1:(prevDir!==0&&Math.abs(score)>=exit&&((score>0)===(prevDir>0))?prevDir:0);
if(!isMulti&&typeof granularity!=="undefined"&&granularity>0){
  var into=Math.floor(Date.now()/1000)%granularity;
  if(into>granularity*0.75){dir=0;rs.push('<div class="aiR"><i style="background:#FFC857"></i>Late in candle, wait for next candle entry</div>');}
}
window[dkey]=dir;
 var col=dir>0?"#00D68F":dir<0?"#FF5C6C":"#FFC857";
 var _isM=(typeof tradeType!=="undefined"&&tradeType==="multi");window._aiMulti={dir:dir,conf:conf,mult:(window._aiMultSuggest||50)};$("aiSignal").textContent=dir===0?"WAIT":(_isM?(conf>=75?(dir>0?"STRONG UP":"STRONG DOWN"):(dir>0?"UP":"DOWN")):(conf>=75?(dir>0?"STRONG BUY":"STRONG SELL"):(dir>0?"BUY":"SELL")));
 $("aiSignal").style.color=col;
 $("aiPct").textContent=conf+"%";
 $("aiRing").style.background="conic-gradient("+col+" "+(conf*3.6)+"deg,#1B2745 0deg)";
 var _stk=parseFloat(($("multiStake")||{}).value)||5;var _tpD=_stk*window._aiMulti.mult*3*atr/lastPrice,_slD=_stk*window._aiMulti.mult*2*atr/lastPrice;window._aiMulti.tpD=_tpD;window._aiMulti.slD=_slD;$("aiConf").innerHTML=_isM?(dir===0?"Trend building - wait":("x"+window._aiMulti.mult+" - TP $"+_tpD.toFixed(2)+" - SL $"+_slD.toFixed(2))):(dir===0?"Wait for next candle":"Enter now - "+tfLabel(granularity)+" expiry");
 $("aiMark").style.left="calc("+((score+100)/2)+"% - 2px)";
 var fig=$(dir<0?"topSellPrice":"topBuyPrice");
 $("aiEntry").textContent=(fig&&fig.textContent.trim()&&fig.textContent.trim()!=="-")?fig.textContent.trim():fmt(lastPrice);
 $("aiSL").textContent=_isM?(dir?fmt(lastPrice-dir*atr*2):"-"):tfLabel(granularity);
 $("aiTP").textContent=_isM?(dir?fmt(lastPrice+dir*atr*3):"-"):Math.max(0,granularity-(Math.floor(Date.now()/1000)%granularity))+"s";
 $("aiRSI").textContent=r.toFixed(0);
 $("aiTrend").textContent=_isM?(Math.abs(e21-e50)<atr*0.15?"SIDEWAYS":(e21>e50?"BULLISH":"BEARISH")):(Math.abs(e9-e21)<atr*0.15?"SIDEWAYS":(e9>e21?"BULLISH":"BEARISH"));
 $("aiRegime").textContent=_isM?((atr/lastPrice*100).toFixed(3)+"%"):(Math.abs(e9-e21)>atr*0.4?"TRENDING":"RANGING");

 var _ttl=document.querySelector(".aiTtl"),_sub=document.querySelector(".aiSub");
 if(_ttl)_ttl.textContent=_isM?"NOKYEE AI - MULTIPLIER":"NOKYEE AI - TERMINAL";
 if(_sub)_sub.textContent=_isM?"TREND ENGINE - NO EXPIRY":"EXPIRY ENGINE - CANDLE TIMING";
 var _sc=document.querySelectorAll(".aiScale span");
 if(_sc.length===3){_sc[0].textContent=_isM?"STRONG DOWN":"STRONG SELL";_sc[2].textContent=_isM?"STRONG UP":"STRONG BUY";}
 var _lb=document.querySelectorAll(".aiCell span");
 if(_lb.length===6){
   _lb[1].textContent=_isM?"STOP LOSS":"EXPIRY";
   _lb[2].textContent=_isM?"TAKE PROFIT":"CANDLE LEFT";
   _lb[5].textContent=_isM?"VOLATILITY":"MARKET";
 }
 var _disc=document.querySelector(".aiDisc");if(_disc)_disc.style.display="none";
 $("aiReasons").innerHTML="";$("aiReasons").style.display="none";

 var openPos=(typeof positions!=="undefined"?positions:[]).filter(function(x){return x.open&&!x.digits&&((typeof tradeType!=="undefined"&&tradeType==="multi")?x.multi:!x.multi);});
 var tot=0,rows="";
 openPos.forEach(function(x){
   var sgn=x.dir==="BUY"?1:-1;
   var pnl=(typeof x.livePnl==="number"&&x.real)?x.livePnl:sgn*(lastPrice-x.entry)/x.entry*x.stake*(x.mult||100)*10;
   tot+=pnl;
   if(!x.aiTP){x.aiTP=x.entry+sgn*atr*2.5;x.aiSL=x.entry-sgn*atr*1.5;}
   rows+='<div style="display:flex;justify-content:space-between;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:8px 10px;margin-top:6px;font-size:12px"><span><b style="color:'+(sgn>0?"#00D68F":"#FF5C6C")+'">'+x.dir+'</b> '+x.symbol+' $'+x.stake+'<br><small style="color:#7E93B0">'+fmt(x.entry)+' to '+fmt(lastPrice)+'</small></span><b style="color:'+(pnl>=0?"#00D68F":"#FF5C6C")+'">'+(pnl>=0?"+":"")+'$'+pnl.toFixed(2)+'</b></div>';
   if(auto&&x.symbol===symbol&&typeof closePosition==="function"){
     var hitTP=sgn>0?lastPrice>=x.aiTP:lastPrice<=x.aiTP;
     var hitSL=sgn>0?lastPrice<=x.aiSL:lastPrice>=x.aiSL;
     var reversed=dir!==0&&dir!==sgn&&conf>=65;
     var cutLoss=pnl<=-Math.max(0.5,x.stake*0.25)&&(dir!==sgn||conf<55);
     if(pnl>0){var trail=lastPrice-sgn*atr*1.0;if(sgn>0&&trail>x.aiSL)x.aiSL=Math.max(x.entry,trail);if(sgn<0&&trail<x.aiSL)x.aiSL=Math.min(x.entry,trail);}
     if(hitTP&&dir===sgn&&conf>=60){x.aiTP+=sgn*atr*1.5;log("Profit running: extended TP on "+x.dir+" "+x.symbol+" to "+fmt(x.aiTP)+" (P/L $"+pnl.toFixed(2)+")");}
     else if(hitTP||hitSL||reversed||cutLoss){closePosition(x.id);log("AI closed "+x.dir+" "+x.symbol+" ("+(hitTP?"take profit":cutLoss?"cut loss early":hitSL?"trailing/stop loss":"signal reversal")+") P/L $"+pnl.toFixed(2));}
   }
 });
 var balEl=document.getElementById("balance");
 if(balEl&&typeof balance!=="undefined"){var eq=balance+tot;balEl.textContent=(typeof money==="function"?money(eq):"$"+eq.toFixed(2));balEl.style.color=openPos.length?(tot>=0?"#00D68F":"#FF5C6C"):"";}
 var ml=document.getElementById("modeLabel");
 if(ml&&typeof mode!=="undefined")ml.textContent=(mode==="demo"?"DEMO":"REAL")+" - USD"+(openPos.length?" - P/L "+(tot>=0?"+":"")+"$"+tot.toFixed(2):"");
 $("aiTrades").innerHTML=openPos.length?'<div style="display:flex;justify-content:space-between;font-size:11px;color:#7E93B0;letter-spacing:1px"><span>OPEN TRADES ('+openPos.length+')</span><b style="color:'+(tot>=0?"#00D68F":"#FF5C6C")+'">TOTAL '+(tot>=0?"+":"")+'$'+tot.toFixed(2)+'</b></div>'+rows:"";
 var openN=openPos.length;
 var trending=(typeof tradeType!=="undefined"&&tradeType==="multi")?Math.abs(e21-e50)>atr*0.4:Math.abs(e9-e21)>atr*0.4;
 var momOk=dir>0?mom>0:mom<0;
 var rsiOk=dir>0?r<72:r>28;
 var opposite=openPos.some(function(x){return (x.dir==="BUY"?1:-1)!==dir;});
 var averagingDown=openN>0&&tot<0;
 if(auto&&dir&&conf>=Math.max(70,+$("aiConfSel").value)&&trending&&momOk&&rsiOk&&!opposite&&!averagingDown&&openN<+$("aiMax").value&&Date.now()-lastAuto>=+$("aiEvery").value){
   if(typeof placeTrade==="function"){if(typeof tradeType!=="undefined"&&tradeType==="multi"&&window.applyAiMulti)window.applyAiMulti();placeTrade(dir>0?"BUY":"SELL");lastAuto=Date.now();log((openN?"Added to position: ":"Opened ")+(dir>0?"BUY":"SELL")+" "+symbol+" at "+fmt(lastPrice)+" ("+conf+"% confidence, "+(openN+1)+" open)");}
   else log("placeTrade function not found");
 }
}

setInterval(function(){
 if(typeof positions==="undefined"||typeof balance==="undefined")return;
 var tot=0,n=0;
 positions.forEach(function(x){
  if(!x.open||x.digits)return;
  n++;
  if(typeof x.livePnl==="number"&&x.real)tot+=x.livePnl;
  else if(x.symbol===symbol&&lastPrice)tot+=(x.dir==="BUY"?1:-1)*(lastPrice-x.entry)/x.entry*x.stake*(x.mult||100)*10;
 });
 var balEl=document.getElementById("balance");
 if(balEl){var eq=balance+tot;balEl.textContent=(typeof money==="function"?money(eq):"$"+eq.toFixed(2));balEl.style.color=n?(tot>=0?"#00D68F":"#FF5C6C"):"";}
 var ml=document.getElementById("modeLabel");
 if(ml&&typeof mode!=="undefined")ml.textContent=(mode==="demo"?"DEMO":"REAL")+" - USD"+(n?" - P/L "+(tot>=0?"+":"")+"$"+tot.toFixed(2):"");
 var pill=document.getElementById("tradeBalPill");
 if(pill){var eq2=balance+tot;pill.textContent=eq2.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});pill.style.color=n?(tot>=0?"#00D68F":"#FF5C6C"):"";}
 window._eqTick=(window._eqTick||0)+1;
 if(n&&window._eqTick%4===0&&typeof renderMt5Trade==="function"){
   var ts=document.getElementById("tradeSub");
   if(ts&&ts.offsetParent)renderMt5Trade();
 }
},250);
setInterval(analyze,700);setTimeout(analyze,600);
})();
