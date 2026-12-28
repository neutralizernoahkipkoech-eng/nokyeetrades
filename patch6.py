import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
j=j.replace('granularity=60,ws=null','granularity=(parseInt(localStorage.getItem("nokyee_tf")||"60",10)||60),ws=null',1)
j=j.replace('granularity=parseInt(btn.dataset.tf,10);','granularity=parseInt(btn.dataset.tf,10);localStorage.setItem("nokyee_tf",String(granularity));',1)
j=j.replace('function updateCandle(o){\n  if(!o||!isMarketOpen())return;',
            'function updateCandle(o){\n  if(!o||!isMarketOpen())return;\n  if(o.granularity&&o.granularity!==granularity)return;',1)
old='renderMarkets();renderCopy();buildHistory();startFallback();connectWS();'
new='document.querySelectorAll("#tfBar button").forEach(function(b){b.classList.toggle("active",parseInt(b.dataset.tf,10)===granularity);});'+old
if 'nokyee_tf")||"60"' in j and 'querySelectorAll("#tfBar button").forEach' not in j:
    j=j.replace(old,new,1)
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=104',s);a.write_text(s,encoding="utf-8")
print("TF PATCH OK")
