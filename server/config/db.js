const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connString = process.env.MONGO_URI;

    // Guard clause: If the .env didn't load, stop here with a clear message
    if (!connString) {
      console.error('❌ ERROR: MONGO_URI is undefined.');
      console.log('Ensure your .env file is in the "server" folder and contains MONGO_URI=...');
      process.exit(1);
    }

    const conn = await mongoose.connect(connString);
    
    // Pro-tip: Log the host to be sure where you are connected
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌ Connection Failed: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

