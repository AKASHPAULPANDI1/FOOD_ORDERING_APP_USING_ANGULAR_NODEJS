const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB URI and Database Name
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'foodie';

let db;
let client;

// Function to Connect to MongoDB
async function connectToDatabase() {
  try {
    client = new MongoClient(uri);
    await client.connect();
    db = client.db(dbName);
    console.log(`Connected to MongoDB database: ${dbName}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
}

// Function to Get the Database Instance
function getDatabase() {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase first.');
  }
  return db;
}

// Connect to MongoDB
connectToDatabase();

// Registration Route
app.post('/api/register', async (req, res) => {
  const { username, password, confirmPassword, phone, email, gender, terms } = req.body;

  if (!username || !password || !confirmPassword || !email || !terms) {
    return res.status(400).json({ message: 'All required fields must be filled' });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const db = getDatabase();
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = { username, password: hashedPassword, phone, email, gender, terms };
    const result = await db.collection('users').insertOne(newUser);
    console.log('User inserted with ID:', result.insertedId);

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Error inserting user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login Route
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const db = getDatabase();
    const user = await db.collection('users').findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return only necessary user data
    res.status(200).json({
      message: 'Login successful',
      user: { username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Error during login:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Contact Route
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const db = getDatabase();
    const newContact = { name, email, message, submittedAt: new Date() };
    const result = await db.collection('contacts').insertOne(newContact);
    console.log('Contact message inserted with ID:', result.insertedId);

    res.status(201).json({ message: 'Message sent successfully' });
  } catch (error) {
    console.error('Error inserting contact message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Checkout Route (Insert Order with price & quantity)
app.post('/api/checkout', async (req, res) => {
  const { cartItems, total, userEmail } = req.body;

  if (!cartItems || cartItems.length === 0 || !total) {
    return res.status(400).json({ message: 'Cart is empty or invalid data' });
  }

  try {
    const db = getDatabase();

    // Ensure each item has name, price, and quantity
    const orderItems = cartItems.map(item => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: (item.price * item.quantity).toFixed(2)
    }));

    const newOrder = {
      userEmail: userEmail || 'guest',
      items: orderItems,
      total: total,
      orderedAt: new Date()
    };

    const result = await db.collection('orders').insertOne(newOrder);
    console.log('Order inserted with ID:', result.insertedId);

    res.status(201).json({ message: 'Order placed successfully' });
  } catch (error) {
    console.error('Error inserting order:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Closing MongoDB connection...');
  if (client) {
    await client.close();
  }
  process.exit(0);
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});