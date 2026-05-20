const mongoose = require('mongoose');

const tavoloSchema = new mongoose.Schema(
  {
    id_tavolo: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },
    numero_posti: {
      type: Number,
      required: true,
      min: 1,
    },
    stato: {
      type: String,
      enum: ['libero', 'occupato', 'servizio'],
      default: 'libero',
      required: true,
    },
    sala: {
      type: String,
      default: 'Main Room',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Tavolo', tavoloSchema);
