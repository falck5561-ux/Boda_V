const express = require('express');
const router = express.Router();
const Request = require('../models/Request');

// 1. CREAR SOLICITUD (Lo usa el Invitado desde la Landing Page)
// Recibe: { type: 'song'|'wish', content: '...', author: '...' }
router.post('/', async (req, res) => {
  try {
    const newRequest = new Request(req.body);
    const savedRequest = await newRequest.save();
    res.json(savedRequest);
  } catch (err) {
    console.error("Error guardando solicitud:", err);
    res.status(500).json({ error: 'No se pudo guardar la solicitud.' });
  }
});

// 2. LEER TODAS LAS SOLICITUDES (Lo usa el Admin)
// CORRECCIÓN: Quitamos el filtro { status: 'pending' } para que veas TODO el historial,
// ordenado del más nuevo al más viejo.
router.get('/', async (req, res) => {
  try {
    const requests = await Request.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. CAMBIAR ESTADO (Marcar como "Leído" o "Aprobado")
// Ya no es para "pagos", es para que el Admin marque que ya vio la canción/mensaje.
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body; // Recibimos el nuevo estado (ej: 'read')
    const updatedRequest = await Request.findByIdAndUpdate(
        req.params.id, 
        { status: status || 'read' }, 
        { new: true }
    );
    res.json(updatedRequest);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. ELIMINAR SOLICITUD (Por si ponen una canción fea o un mensaje grosero)
router.delete('/:id', async (req, res) => {
  try {
    await Request.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;