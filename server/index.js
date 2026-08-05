// server/index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

const Family = require('./models/Family'); 

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// 1. EL RADAR (Log de peticiones)
app.use((req, res, next) => {
    console.log(`📡 RADAR: Alguien está tocando la puerta -> ${req.method} ${req.url}`);
    next();
});

// 2. PERMISOS (CORS) - CONFIGURACIÓN BLINDADA PARA RENDER + VERCEL
app.use(cors({
    origin: function (origin, callback) {
        // Lista de sitios permitidos
        const allowedOrigins = [
            "http://localhost:5173", 
            "http://localhost:5174", 
            process.env.FRONTEND_URL || "http://localhost:5173"
        ];
        
        // Permitimos si está en la lista o si es una URL de previsualización de Vercel
        if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.vercel.app')) {
            callback(null, true);
        } else {
            callback(new Error('Bloqueado por CORS - Origen no permitido'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); 

// --- RUTAS DE MENSAJES ---
app.get('/api/families/messages', async (req, res) => {
    try {
        const families = await Family.find({ 
            guestbook: { $exists: true, $ne: "" } 
        });

        const messages = families.map(fam => {
            const authorName = fam.guestbookAuthor || fam.familia || fam.name || "Familia Invitada";
            return {
                _id: fam._id,
                author: authorName, 
                message: fam.guestbook
            };
        });

        messages.reverse(); 
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener mensajes' });
    }
});

// 4. EL RESTO DE LAS RUTAS
app.use('/api/families', require('./routes/families'));
app.use('/api/tables', require('./routes/tables'));
app.use('/api/requests', require('./routes/requests'));

// Conexión a Base de Datos
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Conectado a MongoDB'))
    .catch((err) => console.error('❌ Error Mongo:', err));

// Render usa el puerto 10000 por defecto, pero process.env.PORT lo captura bien
const PORT = process.env.PORT || 10000; 

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});