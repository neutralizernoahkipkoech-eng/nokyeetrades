with open('c:\\Users\\HP\\OneDrive\\Documents\\OneDrive\\Desktop\\nokyeetrades\\index.html','r') as f:
    lines = f.readlines()
rest = '''<div id="page-settings" class="page">
    <div class="app-layout">
        <div class="main-content"><h1>Settings</h1>
            <div class="card">
                <h3>Settings</h3>
                <div class="form-group"><label>Stake</label><input type="number" id="stakeInput" value="50"></div>
                <div class="form-group"><label>Payout %</label><input type="number" id="payoutInput" value="90"></div>
                <button class="btn btn-primary" onclick="settings_save()">Save</button>
            </div>
        </div>
    </div>
</div>
</main>
<div id="modal-confirm-trade" class="modal">
    <div class="modal-content">
        <h3>Confirm Live Trade</h3>
        <p><strong>Asset:</strong> <span id="confirmAsset">--</span></p>
        <p><strong>Type:</strong> <span id="confirmType">--</span></p>
        <p><strong>Stake:</strong> <span id="confirmStake">--</span> KES</p>
        <div class="modal-actions">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-danger" onclick="trade_confirmLiveTrade()">Confirm</button>
        </div>
    </div>
</div>
<div id="modal-forgot" class="modal">
    <div class="modal-content">
        <h3>Forgot Password</h3>
        <div class="form-group"><input type="email" id="forgotEmail" placeholder="your@email.com"></div>
        <div class="modal-actions">
            <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
            <button class="btn btn-primary" onclick="auth_resetPassword()">Send Reset</button>
        </div>
    </div>
</div>
<div id="toast"></div>
<script src="app.js"></script>
</body>
</html>
'''
lines.append(rest)
with open('c:\\Users\\HP\\OneDrive\\Documents\\OneDrive\\Desktop\\nokyeetrades\\index.html','w') as f:
    f.writelines(lines)
print('Settings page and modals added - file complete')