import pathlib
p=pathlib.Path("app.html");s=p.read_text(encoding="utf-8",errors="ignore")

old='document.getElementById("multiplier").value=String(v);'
new='document.getElementById("multiplier").value=String(v);try{localStorage.setItem("nokyee_multiplier",String(v));}catch(e){}'
assert old in s,"setMultiplier not found";s=s.replace(old,new,1)

old2='syncOrderBar();syncTradeBalance();syncTradeType();'
new2='try{var _mv=localStorage.getItem("nokyee_multiplier");if(["20","50","100","200"].indexOf(_mv)>=0)document.getElementById("multiplier").value=_mv;}catch(e){}syncOrderBar();syncTradeBalance();syncTradeType();if(typeof renderMulti==="function")renderMulti();if(typeof updateMultiLines==="function")updateMultiLines();'
assert old2 in s,"init sync not found";s=s.replace(old2,new2,1)

p.write_text(s,encoding="utf-8")
print("MULTIPLIER SAVE PATCH OK")
