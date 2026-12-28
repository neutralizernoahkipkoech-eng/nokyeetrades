import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
old='buildHistory();updateCountdown();if(isLive&&ws&&ws.readyState===1){try{ws.send(JSON.stringify({forget_all:["candles"]}));}catch(err){}setTimeout(loadCandles,200);}'
new='candles=[];candleSeries.setData([]);updateCountdown();if(ws&&ws.readyState===1){try{ws.send(JSON.stringify({forget_all:["candles"]}));}catch(err){}setTimeout(loadCandles,200);}else loadCandles();'
assert old in j,"tf handler not found";j=j.replace(old,new,1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=114',s);a.write_text(s,encoding="utf-8")
print("TF SWITCH PATCH OK")
