const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.NODE_ENV === 'qa'
      ? process.env.MONGODB_URI_QA
      : process.env.MONGODB_URI_DEV;

    await mongoose.connect(uri);
    console.log(`MongoDB conectado (${process.env.NODE_ENV || 'development'})`);
  } catch (error) {
    console.log('Error conectando a MongoDB:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
