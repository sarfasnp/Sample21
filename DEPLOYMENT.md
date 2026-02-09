# Deployment Guide

Complete guide to deploying your T-Shirt E-Commerce Store to production.

## 🎯 Deployment Options

### Option 1: Frontend Only (Static Hosting)

Perfect for testing or if you'll add backend later.

#### Netlify (Recommended - Easiest)

1. **Sign up** at https://netlify.com
2. **Drag & drop** your `tshirt-store.html` file
3. **Done!** Your site is live

Custom domain:
- Go to Domain Settings
- Add your custom domain
- Update DNS records as instructed

#### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Follow prompts
```

#### GitHub Pages (Free)

1. Create a new repository
2. Upload `tshirt-store.html`
3. Rename file to `index.html`
4. Go to Settings → Pages
5. Select main branch
6. Your site is live at `https://yourusername.github.io/repo-name`

#### Traditional Web Hosting (cPanel, etc.)

1. Login to your hosting control panel
2. Open File Manager
3. Navigate to `public_html` or `www`
4. Upload `tshirt-store.html`
5. Rename to `index.html`
6. Visit your domain

---

## 🚀 Option 2: Full Stack (Frontend + Backend)

### Prerequisites

1. **Get Stripe Account**
   - Sign up at https://stripe.com
   - Complete account setup
   - Get API keys from Dashboard → Developers → API Keys

2. **Prepare Your Code**
   ```bash
   # Update frontend (tshirt-store.html)
   # Replace line ~834:
   const stripe = Stripe('pk_live_YOUR_PUBLISHABLE_KEY');
   
   # Create .env file (copy from .env.example)
   cp .env.example .env
   # Then edit .env with your actual keys
   ```

### Deploy to Heroku (Backend + Frontend)

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew tap heroku/brew && brew install heroku
   
   # Windows
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Prepare Project**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-tshirt-store
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set STRIPE_SECRET_KEY=sk_live_xxx
   heroku config:set STRIPE_WEBHOOK_SECRET=whsec_xxx
   heroku config:set NODE_ENV=production
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open Your App**
   ```bash
   heroku open
   ```

### Deploy to Render.com (Recommended for Node.js)

1. **Sign up** at https://render.com
2. **Connect GitHub** repository
3. **Create Web Service**
   - Environment: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
4. **Add Environment Variables**
   - Go to Environment tab
   - Add all variables from `.env.example`
5. **Deploy**

Auto-deploys on every git push!

### Deploy to Railway

1. **Sign up** at https://railway.app
2. **New Project** → Deploy from GitHub
3. **Select repository**
4. **Add Variables** in Variables tab
5. **Deploy automatically**

Railway automatically detects Node.js and deploys!

### Deploy to DigitalOcean App Platform

1. **Sign up** at https://digitalocean.com
2. **Create App** → Select GitHub repo
3. **Configure**:
   - Type: Web Service
   - Build Command: `npm install`
   - Run Command: `npm start`
4. **Add Environment Variables**
5. **Deploy**

### Deploy to AWS (Advanced)

#### Using Elastic Beanstalk

1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize**
   ```bash
   eb init -p node.js your-app-name
   ```

3. **Create Environment**
   ```bash
   eb create production-env
   ```

4. **Set Environment Variables**
   ```bash
   eb setenv STRIPE_SECRET_KEY=sk_live_xxx
   ```

5. **Deploy**
   ```bash
   eb deploy
   ```

---

## 🗄️ Database Setup (Production)

### PostgreSQL (Recommended)

#### Using Supabase (Free tier available)

1. **Sign up** at https://supabase.com
2. **Create project**
3. **Run SQL**:
   ```sql
   -- Create tables
   CREATE TABLE users (
       id SERIAL PRIMARY KEY,
       email VARCHAR(255) UNIQUE NOT NULL,
       password_hash VARCHAR(255) NOT NULL,
       created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE products (
       id SERIAL PRIMARY KEY,
       name VARCHAR(255) NOT NULL,
       category VARCHAR(100),
       price DECIMAL(10,2) NOT NULL,
       stock INTEGER DEFAULT 0,
       emoji VARCHAR(10),
       created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE orders (
       id SERIAL PRIMARY KEY,
       user_id INTEGER REFERENCES users(id),
       total DECIMAL(10,2) NOT NULL,
       status VARCHAR(50) DEFAULT 'processing',
       shipping_info JSONB,
       payment_intent_id VARCHAR(255),
       created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE order_items (
       id SERIAL PRIMARY KEY,
       order_id INTEGER REFERENCES orders(id),
       product_id INTEGER REFERENCES products(id),
       quantity INTEGER NOT NULL,
       price DECIMAL(10,2) NOT NULL
   );

   -- Insert sample products
   INSERT INTO products (name, category, price, stock, emoji) VALUES
   ('Midnight Dreams', 'graphic', 45, 100, '🌙'),
   ('Minimal Black', 'minimal', 35, 100, '⬛'),
   ('Retro Wave', 'vintage', 50, 100, '🌊');
   ```

4. **Get Connection String**
   - Settings → Database → Connection String
   - Add to `.env`: `DATABASE_URL=postgresql://...`

5. **Install PostgreSQL client**
   ```bash
   npm install pg
   ```

#### Using Heroku Postgres

```bash
# Add Postgres addon
heroku addons:create heroku-postgresql:mini

# Get connection string
heroku config:get DATABASE_URL
```

### MongoDB

#### Using MongoDB Atlas (Free tier)

1. **Sign up** at https://mongodb.com/cloud/atlas
2. **Create cluster** (free tier available)
3. **Create database** user
4. **Whitelist IP** (0.0.0.0/0 for anywhere)
5. **Get connection string**
6. **Add to .env**:
   ```
   DATABASE_URL=mongodb+srv://user:pass@cluster.mongodb.net/tshirt-store
   ```

7. **Install MongoDB client**
   ```bash
   npm install mongodb mongoose
   ```

---

## 📧 Email Notifications Setup

### Using SendGrid

1. **Sign up** at https://sendgrid.com (free tier: 100 emails/day)
2. **Create API Key**
3. **Add to .env**:
   ```
   SENDGRID_API_KEY=SG.xxx
   EMAIL_FROM=noreply@yourdomain.com
   ```

4. **Install**:
   ```bash
   npm install @sendgrid/mail
   ```

5. **Use in code**:
   ```javascript
   const sgMail = require('@sendgrid/mail');
   sgMail.setApiKey(process.env.SENDGRID_API_KEY);
   
   await sgMail.send({
       to: customerEmail,
       from: process.env.EMAIL_FROM,
       subject: 'Order Confirmation',
       html: `<h1>Thank you for your order!</h1>`
   });
   ```

### Using Gmail

1. **Enable 2FA** on your Google account
2. **Create App Password**: Account → Security → App Passwords
3. **Add to .env**:
   ```
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   ```

4. **Install**:
   ```bash
   npm install nodemailer
   ```

---

## 🔒 Security Checklist

Before going live:

- [ ] Use HTTPS (SSL certificate)
- [ ] Change all default keys and secrets
- [ ] Never commit `.env` file
- [ ] Use environment variables for all secrets
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Validate all user inputs
- [ ] Hash passwords with bcrypt
- [ ] Use prepared statements for database queries
- [ ] Set secure HTTP headers
- [ ] Implement proper error handling
- [ ] Set up logging and monitoring
- [ ] Regular security updates

### Install Security Packages

```bash
npm install helmet express-rate-limit express-validator bcrypt
```

---

## 🎨 Custom Domain Setup

### Netlify

1. Go to Domain Settings
2. Click "Add custom domain"
3. Add your domain (e.g., `yourstore.com`)
4. Update DNS records at your domain registrar:
   ```
   Type: CNAME
   Name: www
   Value: your-site.netlify.app
   ```

### Heroku

```bash
heroku domains:add www.yourstore.com
```

Then add DNS record:
```
Type: CNAME
Name: www
Value: your-app.herokuapp.com
```

### Cloudflare (Recommended)

1. Sign up at https://cloudflare.com
2. Add your domain
3. Update nameservers at your registrar
4. Get free SSL, CDN, and DDoS protection

---

## 📊 Analytics Setup

### Google Analytics

1. Create account at https://analytics.google.com
2. Get tracking ID (G-XXXXXXXXXX)
3. Add to HTML `<head>`:
   ```html
   <!-- Google Analytics -->
   <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('js', new Date());
     gtag('config', 'G-XXXXXXXXXX');
   </script>
   ```

### Track E-commerce Events

```javascript
// Add to cart
gtag('event', 'add_to_cart', {
  items: [{ id: productId, name: productName, price: price }]
});

// Purchase
gtag('event', 'purchase', {
  transaction_id: orderId,
  value: totalAmount,
  currency: 'USD',
  items: cartItems
});
```

---

## 🧪 Testing Production

### Test Checklist

Before launching:

- [ ] Test all payment scenarios
- [ ] Test on different devices (mobile, tablet, desktop)
- [ ] Test on different browsers (Chrome, Firefox, Safari, Edge)
- [ ] Test with slow internet connection
- [ ] Test error scenarios (declined cards, out of stock, etc.)
- [ ] Verify emails are sent correctly
- [ ] Check all links work
- [ ] Verify SSL certificate
- [ ] Test checkout flow end-to-end
- [ ] Verify analytics tracking
- [ ] Load test (if expecting high traffic)

### Stripe Testing

Use test cards in test mode:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Requires authentication: `4000 0025 0000 3155`

---

## 🚨 Monitoring & Logs

### Error Tracking with Sentry

1. Sign up at https://sentry.io
2. Install:
   ```bash
   npm install @sentry/node
   ```

3. Add to backend:
   ```javascript
   const Sentry = require("@sentry/node");
   Sentry.init({ dsn: "your-dsn" });
   ```

### Logging

Production logging:
```bash
npm install winston
```

```javascript
const winston = require('winston');
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

---

## 💰 Costs Estimate (Monthly)

### Minimal Setup (Static Site Only)
- **Netlify/Vercel**: $0 (free tier)
- **Domain**: $12/year
- **Total**: ~$1/month

### Full Stack Setup
- **Hosting** (Render/Railway): $0-7
- **Database** (Supabase): $0-25
- **Email** (SendGrid): $0 (100 emails/day free)
- **Domain**: $12/year
- **Stripe**: 2.9% + $0.30 per transaction
- **Total**: $0-32/month + transaction fees

### High Traffic Setup
- **Hosting**: $25-100
- **Database**: $25-50
- **CDN**: $20-50
- **Monitoring**: $0-30
- **Total**: $70-230/month

---

## 🎉 Launch Checklist

Final steps before going live:

- [ ] Switch Stripe from test to live mode
- [ ] Update all API keys to production keys
- [ ] Add SSL certificate (HTTPS)
- [ ] Set up custom domain
- [ ] Configure email notifications
- [ ] Add Google Analytics
- [ ] Test complete purchase flow
- [ ] Create privacy policy page
- [ ] Create terms of service page
- [ ] Set up customer support email
- [ ] Create return/refund policy
- [ ] Test all forms and validations
- [ ] Optimize images for web
- [ ] Set up backups
- [ ] Create admin panel for order management
- [ ] Test email templates
- [ ] Launch! 🚀

---

## 📞 Support Resources

- **Stripe Docs**: https://stripe.com/docs
- **Netlify Docs**: https://docs.netlify.com
- **Vercel Docs**: https://vercel.com/docs
- **Heroku Docs**: https://devcenter.heroku.com
- **Node.js Docs**: https://nodejs.org/docs

---

**Ready to launch your t-shirt empire! 👕🚀**
