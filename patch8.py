import pathlib,re
p=pathlib.Path("style.css");s=p.read_text(encoding="utf-8",errors="ignore")
css='''
/* NOKYEE WIDE LAYOUT FIX */
html,body{overflow-x:hidden!important;overflow-y:auto!important}
.layout{grid-template-columns:minmax(0,1fr) 340px!important;height:auto!important;width:100%!important}
main{min-width:0!important}
.chartWrap{width:100%!important}
#chart{width:100%!important;height:100%!important}
@media(min-width:901px){
  .chartWrap{height:calc(100dvh - 400px)!important;min-height:320px!important}
  aside.right{max-height:calc(100dvh - 220px)!important;overflow-y:auto!important}
  .mt5Nav{left:0!important;right:0!important;max-width:none!important;transform:none!important;border-radius:0!important}
}
@media(max-width:900px){
  .layout{grid-template-columns:1fr!important}
  .chartWrap{height:52dvh!important;min-height:340px!important}
}
'''
if "NOKYEE WIDE LAYOUT FIX" not in s:
    s+=css
p.write_text(s,encoding="utf-8")

t=pathlib.Path("trading.js");j=t.read_text(encoding="utf-8",errors="ignore")
j=j.replace('chart.applyOptions({width:chartEl.clientWidth,height:chartEl.clientHeight});fitChart();});});',
            'chart.applyOptions({width:chartEl.clientWidth,height:chartEl.clientHeight});try{chart.timeScale().scrollToRealTime();}catch(e){}});});',1)
t.write_text(j,encoding="utf-8")

a=pathlib.Path("app.html");h=a.read_text(encoding="utf-8",errors="ignore")
h=re.sub(r'style\.css\?v=\d+','style.css?v=50',h)
if 'style.css?v=50' not in h:
    h=h.replace('style.css"','style.css?v=50"',1)
h=re.sub(r'trading\.js\?v=\d+','trading.js?v=106',h)
a.write_text(h,encoding="utf-8")
print("LAYOUT PATCH OK")
