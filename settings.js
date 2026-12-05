const settings = {
    init: function() {
        this.loadProfile();
        this.loadSecurity();
        this.loadNotifications();
        this.loadPreferences();
        this.loadKYC();
    },
    switchTab: function(tab) {
        var tabBtns = document.querySelectorAll('.tab-btn');
        for (var i = 0; i < tabBtns.length; i++) {
            tabBtns[i].classList.remove('active');
        }
        var targetTab = document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1));
        if (targetTab) targetTab.classList.add('active');
        var tabContents = document.querySelectorAll('.tab-content');
        for (var i = 0; i < tabContents.length; i++) {
            tabContents[i].classList.add('hidden');
        }
    },
    loadProfile: function() {
        if (!state.currentUser) return;
        document.getElementById('settingsName').value = state.currentUser.name || '';
        document.getElementById('settingsEmail').value = state.currentUser.email || '';
        document.getElementById('settingsPhone').value = state.currentUser.phone || '';
        var img = document.getElementById('profilePictureImg');
        if (state.currentUser.profilePic) img.src = state.currentUser.profilePic;
    },
    saveProfile: function() {
        if (!state.currentUser) return;
        state.currentUser.name = document.getElementById('settingsName').value;
        state.currentUser.email = document.getElementById('settingsEmail').value;
        state.currentUser.phone = document.getElementById('settingsPhone').value;
        saveToStorage();
        updateNavbar();
        showToast('Profile saved', 'success');
    },
    previewProfileImage: function(input) {
        var file = input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function(e) {
            var img = document.getElementById('profilePictureImg');
            if (img) img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    },
    uploadProfilePicture: function() {
        var input = document.getElementById('profilePictureInput');
        if (!input || !input.files[0]) {
            showToast('Select an image first', 'error');
            return;
        }
        var reader = new FileReader();
        reader.onload = function(e) {
            state.currentUser.profilePic = e.target.result;
            saveToStorage();
            showToast('Profile photo updated', 'success');
        };
        reader.readAsDataURL(input.files[0]);
    },
    loadSecurity: function() {
        var checkbox = document.getElementById('settings2FA');
        if (checkbox) checkbox.checked = state.currentUser.settings.twoFA || false;
        self.renderLoginHistory();
    },
    renderLoginHistory: function() {
        var body = document.getElementById('loginHistoryBody');
        if (!body) return;
        body.innerHTML = '';
        var history = state.currentUser.loginHistory || [];
        for (var i = 0; i < history.length && i < 10; i++) {
            var l = history[i];
            var row = document.createElement('tr');
            row.innerHTML = '<td>' + l.date + '</td><td>' + l.device + '</td><td>' + l.location + '</td><td><span class="badge badge-demo">' + l.status + '</span></td>';
            body.appendChild(row);
        }
    },
    changePassword: function(e) {
        e.preventDefault();
        var oldPwd = document.getElementById('oldPassword').value;
        var newPwd = document.getElementById('newPassword').value;
        var confirmPwd = document.getElementById('confirmNewPassword').value;
        if (oldPwd !== state.currentUser.password) {
            showToast('Current password incorrect', 'error');
            return;
        }
        if (newPwd !== confirmPwd) {
            showToast('New passwords do not match', 'error');
            return;
        }
        state.currentUser.password = newPwd;
        saveToStorage();
        var form = e.target;
        if (form) form.reset();
        showToast('Password changed', 'success');
    },
    verify2FA: function() {
        var code = document.getElementById('settings2FACode').value;
        if (code.length === 6) {
            showToast('2FA verified', 'success');
            state.currentUser.settings.twoFA = true;
            var checkbox = document.getElementById('settings2FA');
            if (checkbox) checkbox.checked = true;
            saveToStorage();
        } else {
            showToast('Enter 6-digit code', 'error');
        }
    },
    logoutAllDevices: function() {
        if (!confirm('Log out from all devices?')) return;
        state.currentUser.loginHistory = [];
        saveToStorage();
        self.renderLoginHistory();
        showToast('Logged out from all devices', 'success');
    },
    loadNotifications: function() {
        var notifEmail = document.getElementById('notifEmail');
        var notifSms = document.getElementById('notifSms');
        var notifPush = document.getElementById('notifPush');
        if (notifEmail) notifEmail.checked = state.currentUser.settings.email !== false;
        if (notifSms) notifSms.checked = state.currentUser.settings.sms === true;
        if (notifPush) notifPush.checked = state.currentUser.settings.push !== false;
    },
    saveNotifications: function() {
        state.currentUser.settings.email = document.getElementById('notifEmail').checked;
        state.currentUser.settings.sms = document.getElementById('notifSms').checked;
        state.currentUser.settings.push = document.getElementById('notifPush').checked;
        saveToStorage();
        showToast('Notification preferences saved', 'success');
    },
    loadPreferences: function() {
        var currencySelect = document.getElementById('prefCurrency');
        var themeCheckbox = document.getElementById('prefTheme');
        var languageSelect = document.getElementById('prefLanguage');
        if (currencySelect) currencySelect.value = state.currentUser.settings.currency || 'KES';
        if (themeCheckbox) themeCheckbox.checked = state.currentUser.settings.theme !== 'light';
        if (languageSelect) languageSelect.value = state.currentUser.settings.language || 'en';
    },
    savePreferences: function() {
        state.currentUser.settings.currency = document.getElementById('prefCurrency').value;
        state.currentUser.settings.theme = document.getElementById('prefTheme').checked ? 'dark' : 'light';
        state.currentUser.settings.language = document.getElementById('prefLanguage').value;
        saveToStorage();
        showToast('Preferences saved', 'success');
    },
    loadKYC: function() {
        var k = state.currentUser.kyc || {};
        var statusElem = document.getElementById('kycStatusBadge');
        if (statusElem) {
            statusElem.textContent = k.status || 'Not Submitted';
            statusElem.className = 'kyc-badge ' + (k.status === 'verified' ? 'badge-demo' : (k.status === 'pending' ? '' : 'badge-live'));
        }
        var idFrontImg = document.getElementById('kycIdFrontPreview');
        var idBackImg = document.getElementById('kycIdBackPreview');
        var selfieImg = document.getElementById('kycSelfiePreview');
        if (idFrontImg && k.idFront) idFrontImg.src = k.idFront;
        if (idBackImg && k.idBack) idBackImg.src = k.idBack;
        if (selfieImg && k.selfie) selfieImg.src = k.selfie;
    },
    previewKYCImage: function(input, type) {
        var file = input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function(e) {
            var previewId = 'kyc' + type.charAt(0).toUpperCase() + type.slice(1) + 'Preview';
            var elem = document.getElementById(previewId);
            if (elem) elem.src = e.target.result;
        };
        reader.readAsDataURL(file);
    },
    submitKYC: function() {
        var k = state.currentUser.kyc;
        k.idFront = document.getElementById('kycIdFrontPreview').src || null;
        k.idBack = document.getElementById('kycIdBackPreview').src || null;
        k.selfie = document.getElementById('kycSelfiePreview').src || null;
        k.status = 'pending';
        state.currentUser.kyc = k;
        saveToStorage();
        self.loadKYC();
        showToast('KYC submitted - pending admin review', 'info');
    },
    deleteAccount: function() {
        if (!confirm('DELETE your account? This cannot be undone.')) return;
        if (!confirm('Are you absolutely sure? All data will be lost.')) return;
        state.users = state.users.filter(function(u) { return u.id !== state.currentUser.id; });
        state.currentUser = null;
        localStorage.removeItem('nokyeetrades_currentUser');
        saveToStorage();
        showToast('Account deleted', 'info');
        auth_login_navigateTo('landing');
    }
};
