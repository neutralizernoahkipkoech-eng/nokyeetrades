import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
j=j.replace('chart.timeScale().setVisibleLogicalRange({from:Math.max(0,candles.length-60),to:candles.length+2});',
            'var nb=chartEl.clientWidth<600?35:60;window._visBars=nb+2;chart.timeScale().setVisibleLogicalRange({from:Math.max(0,candles.length-nb),to:candles.length+2});',1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=108',s);a.write_text(s,encoding="utf-8")
print("RESPONSIVE BARS OK")
