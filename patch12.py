import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
# tick owns close; OHLC only expands high/low
j=j.replace("if(!o.epoch||o.epoch>=(window._lastTickEpoch||0))cur.close=bar.close;","",1)
# fallback new candle opens at live price, same as live
j=j.replace("last={time:t,open:last.close,high:Math.max(last.close,lastPrice),low:Math.min(last.close,lastPrice),close:lastPrice};",
            "last={time:t,open:lastPrice,high:lastPrice,low:lastPrice,close:lastPrice};",1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=110',s);a.write_text(s,encoding="utf-8")
print("CANDLE BODY TICK PATCH OK")
