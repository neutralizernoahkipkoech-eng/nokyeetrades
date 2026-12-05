# Nokyeetrades - Trade Under/Over & Win Up To 90%

A complete, professional, modern Under/Over trading platform inspired by Deriv. Built with pure HTML, CSS, and JavaScript — no backend, no frameworks, 100% client-side with localStorage persistence.

## Features

### Design
- Dark theme (#0a0e17 background, #161c2b cards, #00c853 green, #ff3b30 red, #ffc107 gold)
- Fully responsive for mobile and desktop
- Smooth animations, hover effects, rounded cards, shadows
- Live scrolling price ticker at the top
- Landing page with hero, how-it-works, live stats, features, testimonials, footer

### Authentication
- Signup with full name, email, phone, password, confirm password, referral code, terms checkbox
- Login with remember me and forgot password (mock email reset)
- Session persistence via localStorage
- Logout functionality
- Protected pages redirect to login if not authenticated

### Live / Demo Mode
- Toggle switch on Dashboard, Trade, and Bot pages
- Demo: 100,000 KES virtual balance with green DEMO badge
- Live: 0 KES starting balance with red LIVE badge
- Confirm popup before every live trade
- Separate balances, trade history, and stats for Live and Demo
- Reset Demo Balance button

### Under / Over Trading
- 12 assets: Volatility 10/25/50/75/100, Volatility 100 (1s), BTC/USD, ETH/USD, EUR/USD, GBP/USD, GOLD, USDT/KES
- Live price updates every second with random movement
- Live canvas chart with entry price line
- Duration selection: 5s, 10s, 30s, 1m, 5m
- Stake buttons (100, 500, 1000, 5000 KES) + custom input
- Live payout calculation: "Stake: X KES | Potential Win: Y KES | Potential Profit: Z KES" at 90% payout
- Big UNDER (red) and OVER (green) buttons
- Active trade card with countdown timer, entry/exit prices, progress bar
- Win = stake + 90% profit; Loss = lose stake; Tie = refund
- Trade history table with filters (All/Wins/Losses) and clear option
- Stats: total trades, wins, losses, win rate, total profit, best win, biggest loss

### Dashboard
- Total balance (Live + Demo), today's profit, total trades, win rate
- Portfolio chart canvas
- Recent 5 trades
- Market watch with all assets, live prices, change %, click to trade
- Quick action buttons: Trade Now, Deposit, Start Bot

### Wallet
- Live and Demo balance cards side by side
- Deposit: M-Pesa (Till 123456), Card, Crypto USDT with success modal
- Withdraw: M-Pesa, Bank, Crypto USDT with 2% live fee calculation
- Transaction history table with date, type, method, amount, fee, status
- Reset Demo Balance button

### Trading Bot (bot.js)
- On/Off toggle switch
- Strategies: Martingale, Anti-Martingale, Trend, D'Alembert
- Settings: base stake, max trades, risk level, daily target, stop loss, live/demo selector, asset selector, duration selector
- Auto trades every duration cycle
- Live bot profit, trade log, stats
- Auto-stop on daily target or stop loss
- Settings saved to localStorage

### Settings (settings.js)
- Profile: edit name, email, phone, profile picture upload with preview
- Security: change password, 2FA toggle, login history, logout all devices
- Notifications: email, SMS, push toggles
- Preferences: currency (KES/USD), theme (dark/light), language (English/Swahili)
- KYC: ID front/back, selfie upload, submit → pending status
- Delete account with double confirmation

### Admin Panel
- Login: admin@nokyeetrades.com / admin123
- Dashboard stats: total users, deposits, withdrawals, trades, platform profit
- Users table with block/unblock
- Deposits/Withdrawals table with approve/reject
- All trades table across all users
- Asset management (price, payout %)
- Announcement system
- Admin logout

### Extra
- Toast notifications for all actions
- Loading spinners on login/deposit
- Confirm modals for live trades, withdrawals, account deletion
- Sound on win/lose (toggleable)
- All data persisted in localStorage
- About, Contact, Terms, Privacy modals

## How to Use

1. Open `index.html` in any modern web browser.
2. No installation or server required — everything runs client-side.
3. Sign up for a new account or login with demo credentials:
   - Email: demo@nokyeetrades.com
   - Password: demo123
4. For admin access:
   - Email: admin@nokyeetrades.com
   - Password: admin123
5. Toggle between Live and Demo mode using the switch in the navbar.
6. In Demo mode, you start with 100,000 KES virtual balance.
7. In Live mode, deposit funds via Wallet before trading.

## File Structure

```
nokyeetrades/
├── index.html        # Main HTML with all pages and modals
├── style.css         # All styling (dark theme, responsive, animations)
├── app.js            # Core app: auth, trading, dashboard, wallet, admin
├── settings.js       # Settings page logic
├── bot.js            # Trading bot logic
├── README.md         # This file
└── assets/
    └── logo.png      # Platform logo
```

## Browser Support

Works in all modern browsers: Chrome, Firefox, Safari, Edge. Requires JavaScript enabled and localStorage support.

## License

MIT License - Nokyeetrades Trading Platform
