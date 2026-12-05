import os

html = '''<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nokyeetrades - Trade Under/Over & Win Up To 90%</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body>
<header class="topbar">
    <div class="logo">NOKYEE TRADES</div>
    <nav class="top-nav">
        <button class="nav-btn" onclick="navigateTo('page-landing')">Dashboard</button>
        <button class="nav-btn" onclick="navigateTo('page-trading')">Trade</button>
        <button class="nav-btn" onclick="navigateTo('page-wallet')">Wallet</button>
        <button class="nav-btn" onclick="navigateTo('page-bot')">Bot</button>
        <button class="nav-btn" onclick="navigateTo('page-settings')">Settings</button>
    </nav>
    <div class="balance">Demo Balance: <span id="topbarBalance">100,000 KES</span></div>
    <button class="btn btn-auth" id="topbarLoginBtn" onclick="navigateTo('page-login')">Login</button>
    <button class="btn btn-auth btn-logout" id="topbarLogoutBtn" onclick="auth_logout()" style="display:none;">Logout</button>
</header>
<main>
<div id="page-landing" class="page active">
    <section class="hero">
        <h1>Trade Under/Over &amp; Win Up To <span class="text-gold">90%</span></h1>
        <p>Join thousands of traders on Nokyeetrades.</p>
        <div class="hero-actions">
            <button class="btn btn-primary" onclick="navigateTo('page-signup')">Get Started Free</button>
            <button class="btn btn-outline" onclick="navigateTo('page-login')">Login</button>
        </div>
    </section>
<div id="page-login" class="page">
    <div class="card auth-card">
        <h2>Welcome Back</h2>
        <p>Sign in to your Nokyeetrades account</p>
        <form onsubmit="auth_login(event)">
            <div class="form-group"><label>Email</label><input type="email" id="loginEmail" required></div>
            <div class="form-group"><label>Password</label><input type="password" id="loginPassword" required></div>
            <button type="submit" class="btn btn-primary">Login</button>
            <p class="auth-footer">Don't have an account? <a href="#" onclick="navigateTo('page-signup')">Sign up</a></p>
        </form>
    </div>
</div>
<div id="page-signup" class="page">
    <div class="card auth-card">
        <h2>Create Account</h2>
        <p>Join Nokyeetrades and start trading</p>
        <form onsubmit="auth_signup(event)">
            <div class="form-group"><label>Full Name</label><input type="text" id="signupName" required></div>
            <div class="form-group"><label>Email</label><input type="email" id="signupEmail" required></div>
            <div class="form-group"><label>Password</label><input type="password" id="signupPassword" required></div>
            <button type="submit" class="btn btn-primary">Create Account</button>
            <p class="auth-footer">Already have an account? <a href="#" onclick="navigateTo('page-login')">Login</a></p>
        </form>
    </div>
</div>
''''''
'''
path = 'c:\\Users\\HP\\OneDrive\\Documents\\OneDrive\\Desktop\\nokyeetrades\\index.html'
with open(path, 'w', encoding='utf-8') as f:
    f.write(html)
print(f'index.html written successfully: {len(html)} bytes')