import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
assert 'candleSeries.update(last);return;}' in j
j=j.replace('candleSeries.update(last);return;}','candleSeries.setData(candles);return;}',1)
assert 'candleSeries.update(last);updatePriceLine();' in j
j=j.replace('candleSeries.update(last);updatePriceLine();','candleSeries.setData(candles);updatePriceLine();',1)
j,n=re.subn(r'(areaSeries=chart\.addAreaSeries\(\{[^}]*priceLineVisible:)true',r'\1false',j,count=1)
print("area price line off:",n)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=121',s);a.write_text(s,encoding="utf-8")
print("BODY REPAINT PATCH OK")
