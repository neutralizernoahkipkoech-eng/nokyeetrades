import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
def rep(old,new):
    global j
    assert old in j,"NOT FOUND: "+old[:80]
    j=j.replace(old,new,1)
rep('if(d.msg_type==="candles"&&d.candles){isLive=true;',
    'if(d.msg_type==="candles"&&d.candles){if(d.echo_req&&(d.echo_req.ticks_history!==symbol||d.echo_req.granularity!==granularity))return;isLive=true;')
rep('else{var cur=candles[candles.length-1];cur.high=Math.max(cur.high,bar.high);cur.low=Math.min(cur.low,bar.low);bar=cur;}',
    'else{var cur=candles[candles.length-1];cur.high=Math.max(cur.high,bar.high);cur.low=Math.min(cur.low,bar.low);cur.close=bar.close;bar=cur;}window._lastTickPrice=bar.close;window._tickSymbol=symbol;')
rep('if(!candles.length||!isMarketOpen())return;\n  window._lastTickEpoch',
    'if(!isMarketOpen())return;\n  window._tickSymbol=symbol;\n  if(!candles.length){var t0=candleStart(epoch||Math.floor(Date.now()/1000));candles=[{time:t0,open:price,high:price,low:price,close:price}];candleSeries.update(candles[0]);}\n  window._lastTickEpoch')
rep('if(candles.length&&window._lastTickPrice&&window._lastTickEpoch&&candleStart(window._lastTickEpoch)===candles[candles.length-1].time){var lc=candles[candles.length-1];lc.close=window._lastTickPrice;lc.high=Math.max(lc.high,lc.close);lc.low=Math.min(lc.low,lc.close);lastPrice=lc.close;}',
    'if(candles.length&&window._tickSymbol===symbol&&window._lastTickPrice&&window._lastTickEpoch){var lt=candleStart(window._lastTickEpoch),lc=candles[candles.length-1];if(lt===lc.time){lc.close=window._lastTickPrice;lc.high=Math.max(lc.high,lc.close);lc.low=Math.min(lc.low,lc.close);lastPrice=lc.close;}else if(lt>lc.time&&isMarketOpen()){var pc4=lc.close;for(var ft4=lc.time+granularity;ft4<lt;ft4+=granularity)candles.push({time:ft4,open:pc4,high:pc4,low:pc4,close:pc4});candles.push({time:lt,open:pc4,high:Math.max(pc4,window._lastTickPrice),low:Math.min(pc4,window._lastTickPrice),close:window._lastTickPrice});lastPrice=window._lastTickPrice;}}')
rep('symbol=s;candles=[];digitHistory=[];lastDigit=null;tickPoints=[];',
    'symbol=s;candles=[];digitHistory=[];lastDigit=null;tickPoints=[];window._lastTickPrice=0;window._lastTickEpoch=0;window._tickSymbol="";')
rep('renderMarkets();buildHistory();','renderMarkets();')
rep('setTimeout(loadCandles,200);}else if(!ws){connectWS();}',
    'setTimeout(loadCandles,200);}else{connectWS();}')
rep('candles=[];candleSeries.setData([]);updateCountdown();',
    'candles=[];candleSeries.setData([]);window._lastTickEpoch=0;updateCountdown();')
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=115',s);a.write_text(s,encoding="utf-8")
print("FULL CHART AUDIT PATCH OK")
