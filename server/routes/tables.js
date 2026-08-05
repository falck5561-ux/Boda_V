// server/routes/tables.js
const express = require('express');
const router = express.Router();
const Table = require('../models/Table');

// OBTENER TODAS LAS MESAS
router.get('/', async (req, res) => {
    try {
        const tables = await Table.find().populate('assignedFamilies');
        res.json(tables);
    } catch (error) {
        res.status(500).json({ message: 'Error obteniendo mesas' });
    }
});

module.exports = router;