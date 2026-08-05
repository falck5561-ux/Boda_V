const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  // 1. TIPO: Para saber si es canción ('song') o mensaje ('wish')
  type: { 
    type: String, 
    enum: ['song', 'wish'], 
    required: true 
  },

  // 2. CONTENIDO: Aquí se guarda "La Chona" o "¡Muchas Felicidades!"
  content: { 
    type: String, 
    required: true 
  },

  // 3. AUTOR: Quién lo escribe (puede ser "Anónimo" o el nombre que pongan)
  author: { 
    type: String, 
    default: 'Invitado' 
  },

  // 4. EMAIL: Opcional, por si en el futuro quieres pedir contacto
  email: { 
    type: String,
    required: false 
  },

  // 5. ESTADO: Para que en el Admin puedas marcarlos como "Leído" o "Aprobado"
  status: { 
    type: String, 
    enum: ['pending', 'read', 'archived'],
    default: 'pending' 
  },

  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Request', RequestSchema);