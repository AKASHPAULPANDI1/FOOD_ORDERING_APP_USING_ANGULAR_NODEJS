const { MongoClient } = require('mongodb');

// MongoDB URI and Database Name
const uri = 'mongodb://localhost:27017'; // Replace with your MongoDB URI if different
const dbName = 'foodie'; // Replace with your database name

let db;

// Function to Connect to MongoDB
async function connectToDatabase() {
  try {
    const client = new MongoClient(uri); // No need for deprecated options
    await client.connect();
    db = client.db(dbName);
    console.log(`Connected to MongoDB database: ${dbName}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1); // Exit the process if the connection fails
  }
}

// Function to Get the Database Instance
function getDatabase() {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase first.');
  }
  return db;
}

module.exports = { connectToDatabase, getDatabase };