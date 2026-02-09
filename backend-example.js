// backend-example.js
// Simple Node.js + Express backend for the T-Shirt Store
// Install dependencies: npm install express stripe cors dotenv body-parser

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// In-memory database (replace with real database in production)
let orders = [];
let users = [];

// Products database
const products = [
    { id: 1, name: 'Midnight Dreams', category: 'graphic', price: 45, emoji: '🌙', stock: 100 },
    { id: 2, name: 'Minimal Black', category: 'minimal', price: 35, emoji: '⬛', stock: 100 },
    { id: 3, name: 'Retro Wave', category: 'vintage', price: 50, emoji: '🌊', stock: 100 },
    { id: 4, name: 'Bold Typography', category: 'typography', price: 40, emoji: '🔤', stock: 100 },
    { id: 5, name: 'Sunset Vibes', category: 'graphic', price: 45, emoji: '🌅', stock: 100 },
    { id: 6, name: 'Pure White', category: 'minimal', price: 35, emoji: '⬜', stock: 100 },
    { id: 7, name: 'Vintage Logo', category: 'vintage', price: 50, emoji: '🏷️', stock: 100 },
    { id: 8, name: 'Statement Piece', category: 'typography', price: 40, emoji: '💬', stock: 100 },
    { id: 9, name: 'Ocean Deep', category: 'graphic', price: 45, emoji: '🌊', stock: 100 },
    { id: 10, name: 'Classic Grey', category: 'minimal', price: 35, emoji: '◾', stock: 100 },
    { id: 11, name: '90s Throwback', category: 'vintage', price: 50, emoji: '📼', stock: 100 },
    { id: 12, name: 'Type Master', category: 'typography', price: 40, emoji: '✍️', stock: 100 },
];

// Routes

// Get all products
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Get single product
app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
});

// Create payment intent
app.post('/api/create-payment-intent', async (req, res) => {
    try {
        const { amount, items } = req.body;

        // Validate items and calculate total
        let calculatedAmount = 0;
        for (const item of items) {
            const product = products.find(p => p.id === item.id);
            if (!product) {
                return res.status(400).json({ error: 'Invalid product' });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
            }
            calculatedAmount += product.price * item.quantity;
        }

        // Verify amount matches
        if (Math.abs(calculatedAmount - amount) > 0.01) {
            return res.status(400).json({ error: 'Amount mismatch' });
        }

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            metadata: {
                items: JSON.stringify(items)
            }
        });

        res.json({
            clientSecret: paymentIntent.client_secret
        });
    } catch (error) {
        console.error('Payment intent error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Create order
app.post('/api/orders', async (req, res) => {
    try {
        const {
            items,
            shippingInfo,
            paymentIntentId,
            userEmail
        } = req.body;

        // Verify payment intent
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        
        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ error: 'Payment not completed' });
        }

        // Calculate total
        let total = 0;
        for (const item of items) {
            const product = products.find(p => p.id === item.id);
            if (product) {
                total += product.price * item.quantity;
                // Update stock
                product.stock -= item.quantity;
            }
        }

        // Create order
        const order = {
            id: orders.length + 1,
            userEmail,
            items,
            shippingInfo,
            total,
            status: 'processing',
            paymentIntentId,
            createdAt: new Date().toISOString()
        };

        orders.push(order);

        // In production: Send confirmation email here

        res.json(order);
    } catch (error) {
        console.error('Order creation error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get user orders
app.get('/api/orders/:email', (req, res) => {
    const userOrders = orders.filter(o => o.userEmail === req.params.email);
    res.json(userOrders);
});

// Webhook endpoint for Stripe events
app.post('/webhook', bodyParser.raw({ type: 'application/json' }), (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log('Payment succeeded:', paymentIntent.id);
            // Update order status, send confirmation email, etc.
            break;
        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object;
            console.log('Payment failed:', failedPayment.id);
            // Handle failed payment
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 API available at http://localhost:${PORT}/api`);
});

module.exports = app;
