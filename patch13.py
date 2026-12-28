import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")

# 1) live tick rollover
old="""    onCandleClose(last);
    last={time:t,open:price,high:price,low:price,close:price};
    candles.push(last);if(candles.length>240)candles.shift();"""
new="""    var pc=last.close;onCandleClose(last);
    for(var ft=last.time+granularity;ft<t;ft+=granularity)candles.push({time:ft,open:pc,high:pc,low:pc,close:pc});
    last={time:t,open:pc,high:Math.max(pc,price),low:Math.min(pc,price),close:price};
    candles.push(last);if(candles.length>240)candles.shift();"""
assert old in j,"tick block not found";j=j.replace(old,new,1)

# 2) OHLC rollover
old2="else if(t>last.time){onCandleClose(last);candles.push(bar);}"
new2="else if(t>last.time){var pc2=last.close;onCandleClose(last);for(var ft2=last.time+granularity;ft2<t;ft2+=granularity)candles.push({time:ft2,open:pc2,high:pc2,low:pc2,close:pc2});bar.open=pc2;bar.high=Math.max(bar.high,pc2);bar.low=Math.min(bar.low,pc2);candles.push(bar);}"
assert old2 in j,"ohlc block not found";j=j.replace(old2,new2,1)

# 3) fallback rollover
old3="last={time:t,open:lastPrice,high:lastPrice,low:lastPrice,close:lastPrice};"
new3="var pc3=last.close;last={time:t,open:pc3,high:Math.max(pc3,lastPrice),low:Math.min(pc3,lastPrice),close:lastPrice};"
assert old3 in j,"fallback block not found";j=j.replace(old3,new3,1)

p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=111',s);a.write_text(s,encoding="utf-8")
print("ROLLOVER NEAR PATCH OK")
