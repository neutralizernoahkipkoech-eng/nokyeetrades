import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
old="var nb=chartEl.clientWidth<600?35:60;"
new="var nb=chartEl.clientWidth<600?24:38;"
assert old in j;j=j.replace(old,new,1)
old2="scaleMargins:{top:0.08,bottom:0.08}"
new2="scaleMargins:{top:0.05,bottom:0.05}"
assert old2 in j;j=j.replace(old2,new2,1)
# followChart default must match new zoom
j=j.replace("var n=window._visBars||62;","var n=window._visBars||40;",1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=112',s);a.write_text(s,encoding="utf-8")
print("ZOOM PATCH OK")
