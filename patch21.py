import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
def rep(old,new):
    global j
    assert old in j,"NOT FOUND: "+old[:80]
    j=j.replace(old,new,1)

# 1 ignore OHLC stream completely, ticks build forming candle
rep('if(d.msg_type==="ohlc"&&d.ohlc){','if(d.msg_type==="ohlc"&&d.ohlc){return;')

# 2 learn Deriv server clock offset from every tick
rep('if(d.tick.symbol===symbol){lastPrice=parseFloat(d.tick.quote);',
    'window._serverOffset=d.tick.epoch-Math.floor(Date.now()/1000);if(d.tick.symbol===symbol){lastPrice=parseFloat(d.tick.quote);')

# 3 rollover timer uses server time, not PC clock
rep('var t=candleStart(Math.floor(Date.now()/1000)),last=candles[candles.length-1];\n  if(t<=last.time)return;',
    'var t=candleStart(Math.floor(Date.now()/1000)+(window._serverOffset||0)),last=candles[candles.length-1];\n  if(t<=last.time)return;')

# 4 if last candle is ahead of tick period, still move its body, never freeze
rep('var t=candleStart(epoch||Math.floor(Date.now()/1000)),last=candles[candles.length-1],follow=chartAtEdge(),isNew=t>last.time;\n  if(t<last.time)return;',
    'var t=candleStart(epoch||Math.floor(Date.now()/1000)),last=candles[candles.length-1],follow=chartAtEdge(),isNew=t>last.time;\n  if(t<last.time){last.high=Math.max(last.high,price);last.low=Math.min(last.low,price);last.close=price;candleSeries.update(last);return;}')

p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=118',s);a.write_text(s,encoding="utf-8")
print("TICK ONLY CANDLE PATCH OK")
