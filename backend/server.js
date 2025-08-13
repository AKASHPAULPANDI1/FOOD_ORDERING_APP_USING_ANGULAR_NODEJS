const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Configuration
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017';
const dbName = process.env.DB_NAME || 'foodie';

let db;
let client;

async function connectToDatabase() {
  try {
    client = new MongoClient(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    await client.connect();
    db = client.db(dbName);
    console.log(`Connected to MongoDB database: ${dbName}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
}

function getDatabase() {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase first.');
  }
  return db;
}

connectToDatabase();

function generateCustomerId() {
  const prefix = 'CUST';
  const timestamp = Date.now().toString().slice(-6);
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${timestamp}${randomNum}`;
}

// User Registration
app.post('/api/register', async (req, res) => {
  const { username, password, confirmPassword, phone, email, gender, role, terms } = req.body;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({
      message: 'Password must be at least 8 characters with uppercase, lowercase, and number'
    });
  }

  try {
    const db = getDatabase();
    const existingUser = await db.collection('users').findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const existingUsername = await db.collection('users').findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already taken' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      username,
      password: hashedPassword,
      phone: phone || null,
      email,
      gender: gender || null,
      role: role || 'user',
      customerId: generateCustomerId(),
      terms,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('users').insertOne(newUser);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: result.insertedId,
        customerId: newUser.customerId,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// Login - No token
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Both email and password are required',
    });
  }

  try {
    const db = getDatabase();
    const user = await db.collection('users').findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      customerId: user.customerId,
      userData: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Get single user by customerId
app.get('/api/users/cmd', async (req, res) => {
  const { customerId } = req.query;

  if (!customerId) {
    return res.status(400).json({ success: false, message: 'CustomerId is required' });
  }

  try {
    const db = getDatabase();
    const user = await db.collection('users').findOne({ customerId });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching user data' });
  }
});

// Get orders by customerId (specific user)
app.get('/api/orders/cmd', async (req, res) => {
  const { customerId } = req.query;

  if (!customerId) {
    return res.status(400).json({ success: false, message: 'CustomerId is required' });
  }

  try {
    const db = getDatabase();
    const orders = await db.collection('orders').find({ customerId }).toArray();

    if (!orders || orders.length === 0) {
      return res.status(404).json({ success: false, message: 'No orders found for this customer' });
    }

    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching orders' });
  }
});

// Get all orders - No token required
app.get('/api/orders', async (req, res) => {
  try {
    const db = getDatabase();
    const orders = await db.collection('orders').find().toArray();
    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
});

// Checkout
app.post('/api/checkout', async (req, res) => {
  const { cartItems, total, customerId } = req.body;

  if (!cartItems || cartItems.length === 0 || !total || !customerId) {
    return res.status(400).json({ success: false, message: 'Cart is empty or missing customer information' });
  }

  try {
    const db = getDatabase();
    console.log('customerId:', customerId);
    console.log('cartItems:', cartItems);
    console.log('total:', total);
    
    const customer = await db.collection('users').findOne({ customerId });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Validate inventory quantities
    for (const item of cartItems) {
      const category = await db.collection('inventory').findOne(
        { _id: new ObjectId(item._id), 'items.name': item.name }
      );
      if (!category) {
        return res.status(400).json({ success: false, message: `Item ${item.name} not found in inventory` });
      }
      const inventoryItem = category.items.find(i => i.name === item.name);
      if (inventoryItem.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient quantity for ${item.name}. Available: ${inventoryItem.quantity}`
        });
      }
    }

    // Prepare order
    const orderItems = cartItems.map(item => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: (item.price * item.quantity).toFixed(2),
    }));

    const newOrder = {
      customerId: customer.customerId,
      customerEmail: customer.email,
      items: orderItems,
      total,
      orderedAt: new Date(),
      status: 'pending',
      deliveryAddress: customer.address || null,
    };

    // Insert order
    const orderResult = await db.collection('orders').insertOne(newOrder);

    // Update inventory
    try {
      const bulkOps = cartItems.map(item => ({
        updateOne: {
          filter: { _id: new ObjectId(item._id), 'items.name': item.name },
          update: {
            $inc: { 'items.$.quantity': -item.quantity },
            $set: { updatedAt: new Date() }
          }
        }
      }));

      const inventoryResult = await db.collection('inventory').bulkWrite(bulkOps);

      // Verify no negative quantities
      for (const item of cartItems) {
        const category = await db.collection('inventory').findOne(
          { _id: new ObjectId(item._id), 'items.name': item.name }
        );
        const inventoryItem = category.items.find(i => i.name === item.name);
        if (inventoryItem.quantity < 0) {
          // Rollback: Delete the order
          await db.collection('orders').deleteOne({ _id: orderResult.insertedId });
          return res.status(400).json({
            success: false,
            message: `Inventory update caused negative quantity for ${item.name}`
          });
        }
      }

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        orderId: orderResult.insertedId,
        customerId: customer.customerId,
        orderDate: newOrder.orderedAt,
      });
    } catch (inventoryError) {
      // Rollback: Delete the order if inventory update fails
      await db.collection('orders').deleteOne({ _id: orderResult.insertedId });
      throw inventoryError;
    }
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during checkout' });
  }
});

// Contact
app.post('/api/contact', async (req, res) => {
  const { name, email, message, customerId } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const db = getDatabase();
    const newContact = {
      name,
      email,
      message,
      customerId: customerId || null,
      submittedAt: new Date(),
    };

    const result = await db.collection('contacts').insertOne(newContact);

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      contactId: result.insertedId,
    });
  } catch (error) {
    console.error('Error inserting contact message:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Fetch Inventory Endpoint - No token required
app.get('/api/inventory', async (req, res) => {
  try {
    const db = getDatabase();
    const categories = await db.collection('inventory').find().toArray();
    console.log('Fetched inventory categories:', categories);
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ message: 'Server error fetching inventory' });
  }
});

// Update Inventory Endpoint - No token required
app.put('/api/inventory', async (req, res) => {
  try {
    const db = getDatabase();
    const updatedItems = req.body;

    if (!Array.isArray(updatedItems)) {
      return res.status(400).json({ message: 'Expected an array of items' });
    }

    const bulkOps = updatedItems.map(item => ({
      updateOne: {
        filter: { _id: new ObjectId(item._id), 'items.name': item.name },
        update: {
          $set: {
            'items.$.quantity': item.quantity,
            updatedAt: new Date(),
          },
        },
      },
    }));

    const result = await db.collection('inventory').bulkWrite(bulkOps);
    console.log('Inventory update result:', result);
    res.status(200).json({ message: 'Inventory updated successfully', result });
  } catch (error) {
    console.error('Batch inventory update error:', error);
    res.status(500).json({ message: 'Server error updating inventory' });
  }
});

// Reduce Inventory Endpoint - No token required
app.put('/api/inventory/reduce', async (req, res) => {
  try {
    const db = getDatabase();
    const updates = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({ message: 'Expected an array of updates' });
    }

    // Validate quantities
    for (const update of updates) {
      const category = await db.collection('inventory').findOne(
        { _id: new ObjectId(update._id), 'items.name': update.name }
      );
      if (!category) {
        return res.status(400).json({ message: `Item ${update.name} not found in inventory` });
      }
      const item = category.items.find(i => i.name === update.name);
      if (item.quantity < update.quantity) {
        return res.status(400).json({
          message: `Insufficient quantity for ${update.name}. Available: ${item.quantity}`
        });
      }
    }

    // Apply updates
    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { _id: new ObjectId(update._id), 'items.name': update.name },
        update: {
          $inc: { 'items.$.quantity': -update.quantity },
          $set: { updatedAt: new Date() }
        }
      }
    }));

    const result = await db.collection('inventory').bulkWrite(bulkOps);

    // Verify no negative quantities
    for (const update of updates) {
      const category = await db.collection('inventory').findOne(
        { _id: new ObjectId(update._id), 'items.name': update.name }
      );
      const item = category.items.find(i => i.name === update.name);
      if (item.quantity < 0) {
        return res.status(400).json({
          message: `Inventory update caused negative quantity for ${update.name}`
        });
      }
    }

    console.log('Inventory reduction result:', result);
    res.status(200).json({ message: 'Inventory reduced successfully', result });
  } catch (error) {
    console.error('Inventory reduction error:', error);
    res.status(500).json({ message: error.message || 'Server error reducing inventory' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Cleanup
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Closing MongoDB connection...');
  if (client) await client.close();
  process.exit(0);
});