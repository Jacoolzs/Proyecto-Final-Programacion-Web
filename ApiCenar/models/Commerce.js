const mongoose = require('mongoose');

const commerceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    logo: {
      type: String,
      required: true,
    },
    openingTime: {
      type: String,
      required: true,
    },
    closingTime: {
      type: String,
      required: true,
    },
    commerceType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommerceType',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Commerce', commerceSchema);
