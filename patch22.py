import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
def rep(old,new):
    global j
    assert old in j,"NOT FOUND: "+old[:80]
    j=j.replace(old,new,1)
rep('if(d.msg_type==="ohlc"&&d.ohlc){','if(d.msg_type==="ohlc"&&d.ohlc){return;')
rep('if(d.tick.symbol===symbol){lastPrice=parseFloat(d.tick.quote);',
    'window._serverOffset=d.tick.epoch-Math.floor(Date.now()/1000);if(d.tick.symbol===symbol){lastPrice=parseFloat(d.tick.quote);')
rep('if(t<last.time)return;\n  if(t>last.time){',
    'if(t<last.time){last.high=Math.max(last.high,price);last.low=Math.min(last.low,price);last.close=price;candleSeries.update(last);return;}\n  if(t>last.time){')
if 'ensureFormingCandle' not in j:
    rep('setInterval(updateCountdown,500);',
'''setInterval(updateCountdown,500);
function ensureFormingCandle(){
  if(!candles.length||!isMarketOpen()||chartMode==="line")return;
  var t=candleStart(Math.floor(Date.now()/1000)+(window._serverOffset||0)),last=candles[candles.length-1];
  if(t<=last.time)return;
  var follow=chartAtEdge(),pc=last.close;onCandleClose(last);
  for(var ft=last.time+granularity;ft<t;ft+=granularity)candles.push({time:ft,open:pc,high:pc,low:pc,close:pc});
  var price=(window._tickSymbol===symbol&&lastPrice)?lastPrice:pc;
  var bar={time:t,open:pc,high:Math.max(pc,price),low:Math.min(pc,price),close:price};
  candles.push(bar);candleSeries.update(bar);followChart(follow);updatePriceLine();
}
setInterval(ensureFormingCandle,500);''')
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=119',s);a.write_text(s,encoding="utf-8")
print("TICK ONLY + ROLLOVER PATCH OK")
