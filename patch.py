import pathlib
a=pathlib.Path("app.html"); s=a.read_text(encoding="utf-8",errors="ignore")
if "nokyeefix1" not in s:
    fix='''<style id="nokyeefix1">
.chartArea{display:flex!important;flex-direction:column!important}
.chartWrap{order:1!important;width:100%!important}
.drawToolbar{order:2!important;flex-direction:row!important;width:100%!important;height:auto!important;justify-content:space-around!important;padding:6px 4px!important;position:static!important}
.drawBtn{width:42px!important;height:38px!important;font-size:17px!important}
.candleTimer{position:static!important;display:inline-flex!important;gap:4px;align-items:center;background:#16203A;border:1px solid #22304F;border-radius:999px;padding:3px 8px;font-size:11px;color:#94A3B8}
.candleTimer b{color:#00D68F}
.chartHead{flex-wrap:wrap!important;gap:6px!important}
</style>
<script>
(function(){
 var t=document.querySelector(".candleTimer"),h=document.querySelector(".chartHead");
 if(t&&h)h.appendChild(t);
 setInterval(function(){
   var top=document.getElementById("mt5TopBar"),ai=document.querySelector(".aiCard");
   if(ai)ai.style.display=(top&&top.style.display!=="none")?"none":"";
 },500);
 [300,900,1800].forEach(function(ms){setTimeout(function(){if(typeof fitChart==="function")fitChart();},ms);});
})();
</script>
</body>'''
    s=s.replace("</body>",fix,1)
    a.write_text(s,encoding="utf-8")

t=pathlib.Path("trading.js"); j=t.read_text(encoding="utf-8",errors="ignore")
j=j.replace("count:160","count:500")
j=j.replace("candles.length-80","candles.length-60")
j=j.replace("to:candles.length+4","to:candles.length+2")
j=j.replace('function loadCandles(){if(!ws||ws.readyState!==1)return;',
              'function loadCandles(){if(!ws||ws.readyState!==1){setTimeout(loadCandles,1200);return;}')
j=j.replace("setTimeout(fitChart,80);\n  updateDayHL();runAI();",
            "setTimeout(fitChart,80);setTimeout(fitChart,400);setTimeout(fitChart,1000);\n  updateDayHL();runAI();")
t.write_text(j,encoding="utf-8")
print("PATCH OK")
