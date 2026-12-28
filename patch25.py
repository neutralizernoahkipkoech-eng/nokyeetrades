import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
def rep(old,new):
    global j
    assert old in j,"NOT FOUND: "+old
    j=j.replace(old,new,1)
rep('last.close=price;candleSeries.update(last);return;}','last.close=price;candleSeries.setData(candles);return;}')
rep('candleSeries.update(last);if(isNew)followChart(follow);','candleSeries.setData(candles);if(isNew)followChart(follow);')
j,n=re.subn(r'(areaSeries=chart\.addAreaSeries\(\{[^}]*priceLineVisible:)true',r'\1false',j,count=1)
print("area price line off:",n)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=122',s);a.write_text(s,encoding="utf-8")
print("BODY REPAINT PATCH OK")
