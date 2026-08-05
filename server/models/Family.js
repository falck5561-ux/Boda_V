const mongoose = require('mongoose');

const FamilySchema = new mongoose.Schema({
  // NOMBRE DEL REPRESENTANTE
  name: { 
    type: String,
    required: true,
    trim: true
  },
  
  phone: {
    type: String,
    trim: true
  },

  email: {
    type: String,
    trim: true
  },

  members: [{ // Lista de nombres (Acompañantes)
    type: String
  }],

  declined: [{ // Lista de cancelados
    type: String,
    default: []
  }],

  accessCode: {
    type: String,
    required: true,
    unique: true
  },

  qrToken: {
    type: String,
    required: true,
    unique: true
  },

  // --- MESA COMO NÚMERO ---
  tableId: {
    type: Number, 
    default: null
  },

  // --- ASIENTOS ---
  seats: {
    type: [Number],
    default: [] 
  },

  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked_in'],
    default: 'confirmed'
  },

  notes: {
    type: String
  },

  // --- CAMPO DE SEGURIDAD (CONTRASEÑA) ---
  password: {
    type: String,
    default: null
  },

  // 👇👇 NUEVOS CAMPOS PARA DJ Y LIBRO DE DESEOS 👇👇
  guestbook: { 
    type: String, 
    default: "" 
  },

  // ✅ ESTE ES EL CAMPO CLAVE QUE FALTABA
  // Aquí se guardará "Tía Rosa" o "Familia Hernández"
  guestbookAuthor: { 
    type: String, 
    default: "" 
  },

  songRequest: { 
    type: String, 
    default: "" 
  }
});

const Family = mongoose.model('Family', FamilySchema);
module.exports = Family;