import pathlib,re
p=pathlib.Path("academy.js");j=p.read_text(encoding="utf-8",errors="ignore")
old='  hideAcademy();\n  document.getElementById("loginGate").classList.add("hidden");'
new='''  hideAcademy();
  document.getElementById("loginGate").classList.add("hidden");
  setTimeout(function(){if(typeof fitChart==="function")fitChart();if(typeof resubscribeAllTicks==="function")resubscribeAllTicks();},400);
  setTimeout(function(){if(typeof fitChart==="function")fitChart();},1200);'''
if "resubscribeAllTicks" not in j.split("function createAccountAndEnter")[1].split("function showAcademy")[0]:
    j=j.replace(old,new,1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'academy\.js\?v=\d+','academy.js?v=99',s)
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=102',s)
a.write_text(s,encoding="utf-8")
print("FIX OK")
