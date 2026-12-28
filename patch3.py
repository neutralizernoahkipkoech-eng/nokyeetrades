import pathlib,re
p=pathlib.Path("trading.js");j=p.read_text(encoding="utf-8",errors="ignore")
j=j.replace('wss://ws.derivws.com/websockets/v3?app_id="+APP_ID','wss://api.derivws.com/trading/v1/options/ws/public')
p.write_text(j,encoding="utf-8")
a=pathlib.Path("app.html");s=a.read_text(encoding="utf-8",errors="ignore")
s=re.sub(r'trading\.js\?v=\d+','trading.js?v=101',s);a.write_text(s,encoding="utf-8")
print("ENDPOINT OK","api.derivws.com" in j)
