import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")

# cap history once on load, array length == series length after this
j=j.replace('candles=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.time-b.time;});',
            'candles=Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.time-b.time;});if(candles.length>300)candles=candles.slice(-300);',1)

# never shift array out of sync with series
j=j.replace('candles.push(last);if(candles.length>240)candles.shift();','candles.push(last);',1)
j=j.replace('candles.push(bar);if(candles.length>240)candles.shift();','candles.push(bar);',1)

# deterministic follow, preserve visible bar count (your zoom)
old1='function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();return !vr||vr.to>=candles.length-4;}catch(e){return true;}}'
new1='function chartAtEdge(){try{var vr=chart.timeScale().getVisibleLogicalRange();if(vr)window._visBars=Math.max(30,Math.min(120,vr.to-vr.from));return !vr||vr.to>=candles.length-4;}catch(e){return true;}}'
j=j.replace(old1,new1,1)
old2='function followChart(f){if(f)try{chart.timeScale().scrollToRealTime();}catch(e){}}'
new2='function followChart(f){if(f)try{var n=window._visBars||62;chart.timeScale().setVisibleLogicalRange({from:Math.max(0,candles.length+2-n),to:candles.length+2});}catch(e){}}'
j=j.replace(old2,new2,1)

# resize: same deterministic follow, no scrollToRealTime
j=j.replace('try{chart.timeScale().scrollToRealTime();}catch(e){}',
            'try{if(typeof followChart==="function")followChart(true);}catch(e){}',1)

p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=107',s);a.write_text(s,encoding="utf-8")
print("CANDLE FOLLOW FIX OK")
