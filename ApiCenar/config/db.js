const mongoose = require('mongoose');

const connectDB = async () => {
  const uri =
    process.env.NODE_ENV === 'qa'
      ? process.env.MONGODB_URI_QA
      : process.env.MONGODB_URI_DEV;

  await mongoose.connect(uri);
  console.log(`Base de datos conectada (${process.env.NODE_ENV || 'development'})`);
};

module.exports = connectDB;
