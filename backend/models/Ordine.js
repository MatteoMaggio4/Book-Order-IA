const mongoose = require('mongoose');

const rigaOrdineSchema = new mongoose.Schema(
  {
    piatto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Piatto',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    image: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const ordineSchema = new mongoose.Schema(
  {
    id_ordine: {
      type: String,
      required: true,
      unique: true,
    },
    utente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Utente',
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    id_tavolo: {
      type: Number,
      required: true,
      min: 1,
    },
    piatti: {
      type: [rigaOrdineSchema],
      required: true,
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: 'Aggiungi almeno un piatto',
      },
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    stato: {
      type: String,
      enum: ['inviato', 'in_preparazione', 'servito', 'annullato'],
      default: 'inviato',
      required: true,
    },
  },
  { timestamps: true }
);

function generaIdOrdine() {
  return `BO-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

ordineSchema.pre('validate', function assegnaIdOrdine(next) {
  if (!this.id_ordine) {
    this.id_ordine = generaIdOrdine();
  }

  next();
});

module.exports = mongoose.model('Ordine', ordineSchema);
