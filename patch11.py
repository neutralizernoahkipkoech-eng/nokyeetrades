import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")

# 1) track latest tick, new candle opens at first tick (forex standard)
j=j.replace("function updateLiveCandleFromTick(price,epoch){\n  if(!candles.length||!isMarketOpen())return;",
            "function updateLiveCandleFromTick(price,epoch){\n  if(!candles.length||!isMarketOpen())return;\n  window._lastTickEpoch=Math.max(window._lastTickEpoch||0,epoch||0);window._lastTickPrice=price;",1)
j=j.replace("last={time:t,open:last.close,high:Math.max(last.close,price),low:Math.min(last.close,price),close:price};",
            "last={time:t,open:price,high:price,low:price,close:price};",1)

# 2) OHLC merge: expand high/low, never overwrite newer tick close
j=j.replace("  else candles[candles.length-1]=bar;",
            "  else{var cur=candles[candles.length-1];cur.high=Math.max(cur.high,bar.high);cur.low=Math.min(cur.low,bar.low);if(!o.epoch||o.epoch>=(window._lastTickEpoch||0))cur.close=bar.close;bar=cur;}",1)

# 3) history load: re-apply live tick to last candle before drawing
j=j.replace("  applyPriceFormat();candleSeries.setData(candles);",
            "  if(candles.length&&window._lastTickPrice&&window._lastTickEpoch&&candleStart(window._lastTickEpoch)===candles[candles.length-1].time){var lc=candles[candles.length-1];lc.close=window._lastTickPrice;lc.high=Math.max(lc.high,lc.close);lc.low=Math.min(lc.low,lc.close);lastPrice=lc.close;}\n  applyPriceFormat();candleSeries.setData(candles);",1)

p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=109',s);a.write_text(s,encoding="utf-8")
print("FOREX CANDLE PATCH OK")
