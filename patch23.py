import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
def rep(old,new):
    global j
    assert old in j,"NOT FOUND: "+old[:80]
    j=j.replace(old,new,1)
rep('function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();if(vr)window._visBars=Math.max(30,Math.min(120,vr.to-vr.from));return !vr||vr.to>=candles.length-4;}catch(e){return true;}}',
    'function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();return !vr||vr.to>=candles.length-4;}catch(e){return true;}}')
rep('var nb=chartEl.clientWidth<600?24:38;window._visBars=nb+2;',
    'var nb=chartEl.clientWidth<600?24:34;window._visBars=nb+2;')
rep('function followChart(f){if(f)try{var n=window._visBars||40;',
    'function followChart(f){if(f)try{var n=window._visBars||36;')
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=120',s);a.write_text(s,encoding="utf-8")
print("ZOOM WHITESPACE PATCH OK")
