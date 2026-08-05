// server/models/Table.js
const mongoose = require('mongoose');

const TableSchema = new mongoose.Schema({
  number: {
    type: Number,
    required: true,
    unique: true
  },
  capacity: {
    type: Number,
    required: true
  },
  assignedFamilies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family'
  }]
});

// ESTA ES LA LÍNEA QUE IMPORTA 👇
const Table = mongoose.model('Table', TableSchema);
module.exports = Table;