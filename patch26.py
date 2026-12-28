import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
old='priceLineStyle:2,lastValueVisible:true,visible:false'
assert old in j
j=j.replace(old,'priceLineStyle:2,lastValueVisible:false,visible:false',1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=123',s);a.write_text(s,encoding="utf-8")
print("DUPLICATE PRICE LABEL REMOVED")
