import pathlib
for f in ['index.html','app.js']:
    p=pathlib.Path(f)
    b=pathlib.Path(f+'.bak2')
    if p.exists() and not b.exists():
        b.write_bytes(p.read_bytes())
        print('Backup:',f)

# --- FIX index.html : OVER/UNDER = Place Trade, remove PLACE TRADE button ---
p=pathlib.Path('index.html'); t=p.read_text(encoding='utf-8')
old1='''<div class="two-btns big-trade-btns"><button id="overBtn" class="buy" onclick="selectDir('OVER')">'''
if old1 in t:
    t=t.replace('''<div class="two-btns big-trade-btns"><button id="overBtn" class="buy" onclick="selectDir('OVER')">▲ OVER<br><small>Price will go OVER</small></button><button id="underBtn" class="sell" onclick="selectDir('UNDER')">▼ UNDER<br><small>Price will go UNDER</small></button></div>''','''<div class="two-btns big-trade-btns"><button id="overBtn" class="buy" onclick="placeTrade('OVER')">▲ OVER<br><small>Click to Place OVER Trade</small></button><button id="underBtn" class="sell" onclick="placeTrade('UNDER')">▼ UNDER<br><small>Click to Place UNDER Trade</small></button></div>''')
    print('index.html: OVER/UNDER buttons fixed')
if 'PLACE TRADE' in t:
    t=t.replace('''<button class="full big" onclick="placeTrade()">PLACE TRADE →</button>''','''<p class="small muted center">1. Set Stake &nbsp; → &nbsp; 2. Click OVER or UNDER to Place Trade</p>''')
    print('index.html: PLACE TRADE button removed')
    p.write_text(t,encoding='utf-8')

# --- FIX app.js : placeTrade takes direction ---
p=pathlib.Path('app.js'); t=p.read_text(encoding='utf-8')
import re
if "function placeTrade(clickedDir)" not in t:
    t=re.sub(r"function placeTrade\(\) \{.*?openModal\('confirmModal'\);\s*\}", '''function placeTrade(clickedDir) { if (clickedDir) dir = clickedDir; selectDir(dir); if (!user) return showPage('login'); let stake = parseFloat(document.getElementById('stakeInput').value) || 50; if (mode === 'live' && !apiToken) return toast('Add YOUR API Token for LIVE - Bot / Settings'); if (stake > curBal()) return toast('Insufficient ' + mode + ' balance'); if (!markets[sel].ou) return toast('Switch to Volatility for Over/Under - Forex is view-only'); pendingTrade = { type: dir, stake, entry: price }; document.getElementById('confirmTitle').textContent = 'Confirm ' + dir + ' Trade - ' + mode.toUpperCase(); document.getElementById('confirmText').textContent = dir + ' ' + markets[sel].n + ' at ' + price.toFixed(2) + ' with ' + stake + ' KES? If next price is ' + dir + ', you win ' + Math.round(stake * 0.9) + ' KES.'; openModal('confirmModal'); }''', t, flags=re.DOTALL)
    print('app.js: placeTrade fixed')
if "Digit ' + d + ' clicked" not in t:
    t=t.replace("toast('You selected digit ' + d + ' → ' + dir);", "toast('Digit ' + d + ' clicked → ' + dir + ' - Now click OVER/UNDER to trade');")
    print('app.js: predictDigit fixed')
    p.write_text(t,encoding='utf-8')
print('ALL DONE')
