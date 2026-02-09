# THREAD - Premium T-Shirt E-Commerce Store

A modern, fully-functional e-commerce website for selling t-shirts with complete payment integration.

## ✨ Features

### E-Commerce Functionality
- **Product Catalog** - 12 sample products with categories
- **Product Filtering** - Filter by category (All, Graphic, Minimal, Vintage, Typography)
- **Shopping Cart** - Add, remove, update quantities
- **Persistent Cart** - Cart saved in localStorage
- **User Authentication** - Sign up / Sign in system
- **Checkout Flow** - Complete checkout with shipping details
- **Payment Integration** - Stripe payment processing (test mode ready)
- **Responsive Design** - Works on desktop, tablet, and mobile

### Design Features
- Modern, minimalist aesthetic with bold typography
- Smooth animations and transitions
- Interactive UI elements
- Professional color scheme
- Mobile-responsive layout

## 🚀 Quick Start

### Option 1: Open Directly (Recommended for Testing)
1. Open `tshirt-store.html` in any modern web browser
2. The site works immediately with mock data
3. Use test credit card: `4242 4242 4242 4242` (any future date, any CVC)

### Option 2: Run with Local Server
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Then visit: http://localhost:8000/tshirt-store.html
```

## 💳 Stripe Payment Integration

### Test Mode (Current)
The site is configured for Stripe test mode. Use these test cards:

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires Auth**: `4000 0025 0000 3155`

Any future expiry date and any 3-digit CVC will work.

### Production Setup

1. **Get Stripe Account**
   - Sign up at https://stripe.com
   - Get your API keys from Dashboard

2. **Update the Code**
   - Find this line (around line 834):
   ```javascript
   const stripe = Stripe('pk_test_51234567890');
   ```
   - Replace with your Stripe Publishable Key:
   ```javascript
   const stripe = Stripe('pk_live_YOUR_PUBLISHABLE_KEY');
   ```

3. **Backend Setup Required**
   For production, you need a backend to:
   - Create payment intents
   - Process orders
   - Manage inventory
   
   See "Backend Integration" section below.

## 🛠️ Customization

### Adding Products
Edit the `products` array (around line 839):

```javascript
const products = [
    { 
        id: 1, 
        name: 'Your T-Shirt Name', 
        category: 'graphic', 
        price: 45, 
        emoji: '🌙' 
    },
    // Add more products...
];
```

### Changing Colors
Edit CSS variables (around line 26):

```css
:root {
    --primary: #0A0A0A;      /* Main dark color */
    --secondary: #FAFAFA;    /* Background */
    --accent: #FF3B30;       /* Accent color (buttons, prices) */
    --text: #1A1A1A;         /* Text color */
}
```

### Changing Brand Name
Replace "THREAD" throughout the HTML:
- Line 50: Logo
- Line 658: Footer
- Line 7: Page title

## 📦 Deployment

### Deploy to Netlify
1. Create account at https://netlify.com
2. Drag and drop `tshirt-store.html`
3. Site is live instantly!

### Deploy to Vercel
```bash
npm i -g vercel
vercel --prod
```

### Deploy to GitHub Pages
1. Create a GitHub repository
2. Upload `tshirt-store.html`
3. Rename to `index.html`
4. Enable GitHub Pages in Settings

### Deploy to Any Web Host
Simply upload the HTML file to your hosting provider (cPanel, FTP, etc.)

## 🔧 Backend Integration (For Production)

For a production store, you'll need a backend. Here's what you need:

### Backend Requirements
1. **Order Processing**
   - Receive order details
   - Create Stripe payment intent
   - Store order in database

2. **Inventory Management**
   - Track product stock
   - Update quantities on purchase

3. **User Management**
   - Store user accounts securely
   - Handle authentication with JWT or sessions

### Recommended Backend Stack Options

**Option 1: Node.js + Express**
```javascript
// Example Express endpoint
app.post('/api/create-payment-intent', async (req, res) => {
    const { amount } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
        amount: amount * 100,
        currency: 'usd',
    });
    res.json({ clientSecret: paymentIntent.client_secret });
});
```

**Option 2: Next.js**
- Great for full-stack React applications
- API routes built-in
- Easy deployment to Vercel

**Option 3: Firebase**
- Firestore for database
- Firebase Auth for authentication
- Cloud Functions for serverless backend

**Option 4: Supabase**
- PostgreSQL database
- Built-in authentication
- Real-time subscriptions

### Database Schema Example

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    category VARCHAR(100),
    price DECIMAL(10,2),
    stock INTEGER,
    image_url TEXT
);

-- Orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    total DECIMAL(10,2),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER,
    price DECIMAL(10,2)
);
```

## 📱 Features Breakdown

### Shopping Experience
- ✅ Product grid with animations
- ✅ Category filters
- ✅ Add to cart functionality
- ✅ Cart sidebar with real-time updates
- ✅ Quantity adjustments
- ✅ Cart persistence (localStorage)

### User Features
- ✅ Sign up / Sign in
- ✅ User session management
- ✅ Guest checkout prevention

### Checkout
- ✅ Shipping information form
- ✅ Stripe card element integration
- ✅ Order total calculation
- ✅ Payment processing simulation

### UI/UX
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Smooth animations
- ✅ Loading states
- ✅ Success notifications
- ✅ Empty state handling
- ✅ Professional styling

## 🎨 Design Choices

- **Typography**: Archivo Black for headings (bold, modern) + DM Sans for body (clean, readable)
- **Color Scheme**: Minimal black/white with red accent for energy
- **Layout**: Card-based product grid, clean spacing
- **Animations**: Smooth transitions, fade-ins, slides
- **Icons**: Emoji-based for simplicity (replace with images in production)

## 🔐 Security Notes

### Current Implementation (Development)
- Authentication is mock (client-side only)
- Passwords stored in localStorage (NOT SECURE)
- No server-side validation

### For Production
- ⚠️ Never store passwords in localStorage
- ✅ Use bcrypt for password hashing
- ✅ Implement JWT or session tokens
- ✅ Add HTTPS
- ✅ Validate all inputs server-side
- ✅ Use environment variables for API keys
- ✅ Implement CSRF protection
- ✅ Add rate limiting

## 📝 TODO for Production

- [ ] Add product images (replace emojis)
- [ ] Connect to real backend
- [ ] Implement proper authentication
- [ ] Add product size selection
- [ ] Add product color variants
- [ ] Implement search functionality
- [ ] Add order history page
- [ ] Add user profile page
- [ ] Implement email notifications
- [ ] Add product reviews
- [ ] Add wishlist feature
- [ ] Implement inventory tracking
- [ ] Add analytics (Google Analytics)
- [ ] SEO optimization
- [ ] Add SSL certificate

## 🛟 Support

For questions about:
- **Stripe**: https://stripe.com/docs
- **Hosting**: Check your provider's documentation
- **Customization**: Modify the HTML/CSS/JS directly

## 📄 License

Free to use for personal and commercial projects.

## 🎉 Credits

Built with:
- Vanilla JavaScript (no frameworks needed!)
- Stripe.js for payments
- Google Fonts (Archivo Black, DM Sans)

---

**Ready to launch your t-shirt business! 🚀**
