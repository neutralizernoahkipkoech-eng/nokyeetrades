import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
old='borderVisible:false'
new='borderVisible:true,borderUpColor:"#00D68F",borderDownColor:"#FF5C6C"'
assert old in j;j=j.replace(old,new,1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=113',s);a.write_text(s,encoding="utf-8")
print("BORDER PATCH OK")
