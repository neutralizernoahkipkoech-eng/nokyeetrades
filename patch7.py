import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")

helper='''function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();return !vr||vr.to>=candles.length-4;}catch(e){return true;}}
function followChart(f){if(f)try{chart.timeScale().scrollToRealTime();}catch(e){}}
function updateLiveCandleFromTick(price,epoch){'''
if "function chartAtEdge" not in j:
    j=j.replace("function updateLiveCandleFromTick(price,epoch){",helper,1)

j=j.replace(
"  var t=candleStart(epoch||Math.floor(Date.now()/1000)),last=candles[candles.length-1];",
"  var t=candleStart(epoch||Math.floor(Date.now()/1000)),last=candles[candles.length-1],follow=chartAtEdge(),isNew=t>last.time;",1)
j=j.replace("  candleSeries.update(last);\n}",
            "  candleSeries.update(last);if(isNew)followChart(follow);\n}",1)

j=j.replace(
"  var last=candles[candles.length-1];\n  if(!last)candles=[bar];",
"  var last=candles[candles.length-1],follow=chartAtEdge(),isNew=!!last&&t>last.time;\n  if(!last)candles=[bar];",1)
j=j.replace("  candleSeries.update(bar);pushTickPoint",
            "  candleSeries.update(bar);if(isNew)followChart(follow);pushTickPoint",1)

p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=105',s);a.write_text(s,encoding="utf-8")
print("FOLLOW PATCH OK")
