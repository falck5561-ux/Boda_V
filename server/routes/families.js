const express = require('express');
const router = express.Router();
const Family = require('../models/Family');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// 👇 Configuración BLINDADA para Gmail en Railway
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        ciphers: 'SSLv3',
        rejectUnauthorized: false
    },
    // 👇 ESTO ES LO CRITICO: Obliga a usar IPv4
    family: 4, 
    // 👇 Esto nos dará detalles en la consola si falla
    logger: true,
    debug: true,
    connectionTimeout: 10000 
});

// ==========================================
// 🛠️ AUXILIARES
// ==========================================
const generateAccessCode = () => 'BODA-' + crypto.randomBytes(2).toString('hex').toUpperCase();
const generateQRToken = () => crypto.randomBytes(32).toString('hex');

// ==========================================
// 🚦 RUTAS
// ==========================================

// ---------------------------------------------------------
// 0. NUEVA RUTA: SOLICITUD DE CANCIÓN DESDE LANDING 🎵
// Arregla el Error 404 de la Landing Page
// ---------------------------------------------------------
router.post('/song-request', async (req, res) => {
    const { songRequest, name } = req.body;
    console.log(`\n🎵 [SONG REQUEST] Canción: "${songRequest}" por: ${name}`);

    try {
        if (!songRequest) return res.status(400).json({ message: 'La canción es obligatoria' });

        // Generamos IDs únicos para cumplir con el Schema
        const uniqueSuffix = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);

        const newSongEntry = new Family({
            name: name || "Invitado General",
            songRequest: songRequest,
            accessCode: `SONG-${uniqueSuffix.toUpperCase()}`,
            qrToken: `QR-SONG-${uniqueSuffix}`,
            status: 'confirmed', // Lo marcamos confirmado para que el Admin lo vea
            members: [],
            seats: [],
            tableId: null,
            notes: "Petición de canción desde Landing Page"
        });

        await newSongEntry.save();
        res.status(201).json({ success: true, message: 'Canción recibida' });

    } catch (error) {
        console.error("❌ Error en song-request:", error);
        res.status(500).json({ message: 'Error al guardar la canción' });
    }
});

// ---------------------------------------------------------
// 1. LOGIN DE INVITADO (PIDE PASSWORD SI EXISTE) 🛡️
// ---------------------------------------------------------
router.post('/login', async (req, res) => {
    const { accessCode, password } = req.body;
    console.log(`\n🔐 [LOGIN GUEST] Código: "${accessCode}"`);

    try {
        if (!accessCode) return res.status(400).json({ message: 'El código es obligatorio' });

        const family = await Family.findOne({ accessCode: accessCode.trim() });
        
        if (!family) return res.status(404).json({ message: 'Código no encontrado' });

        if (family.password && family.password.trim().length > 0) {
            if (!password || password.trim() !== family.password) {
                console.log(`⛔ [LOGIN] Rechazado: Password incorrecto.`);
                return res.status(401).json({ message: 'PASSWORD_REQUIRED', error: 'Contraseña incorrecta.' });
            }
        }

        res.json(formatFamilyResponse(family));

    } catch (error) {
        console.error("☠️ [ERROR LOGIN]:", error);
        res.status(500).json({ message: 'Error interno' });
    }
});

router.post('/admin-scan', async (req, res) => {
    let { accessCode } = req.body;
    try {
        if (!accessCode) return res.status(400).json({ message: 'Código requerido' });
        let family;
        const scannedData = accessCode.trim();

        // Si es un JSON (formatos viejos)
        if (scannedData.startsWith('{')) {
            try {
                const parsed = JSON.parse(scannedData);
                if (parsed.id) family = await Family.findById(parsed.id);
            } catch (e) { console.log("No era JSON"); }
        }
        // Si es un enlace (https://.../scan/BODA-XXXX)
        if (!family && scannedData.includes('/scan/')) {
            const extracted = scannedData.split('/scan/').pop();
            family = await Family.findOne({ accessCode: extracted });
        }
        // Si es el código puro (BODA-XXXX)
        if (!family) {
            family = await Family.findOne({ accessCode: scannedData });
        }

        if (!family) return res.status(404).json({ message: 'Invitación no encontrada' });
        res.json(formatFamilyResponse(family));
    } catch (error) {
        res.status(500).json({ message: 'Error en el escáner' });
    }
});

// ---------------------------------------------------------
// 3. GET ALL (PANEL ADMIN)
// ---------------------------------------------------------
router.get('/', async (req, res) => {
    try {
        const families = await Family.find().lean();
        const fullList = families.map(f => ({
            ...f, 
            password: undefined, 
            hasPassword: !!(f.password && f.password.trim().length > 0)
        }));
        res.json(fullList);
    } catch (error) {
        res.status(500).json({ message: 'Error server' });
    }
});

// ---------------------------------------------------------
// 4. CREAR FAMILIA (POST /) - RESPUESTA RÁPIDA
// ---------------------------------------------------------
router.post('/', async (req, res) => {
    // 👇 MODIFICADO: Agregamos 'phone' aquí
    const { name, familia, members, tableId, seats, notes, email, phone } = req.body;
    const familyName = name || familia; 

    try {
        const newFamily = new Family({
            name: familyName,
            members: members || [], 
            declined: [], 
            tableId: tableId || null, 
            seats: seats || [], 
            notes, 
            email,
            phone, // 👇 MODIFICADO: Guardamos el teléfono
            accessCode: generateAccessCode(), 
            qrToken: generateQRToken(), 
            status: 'pending'
        });
        const savedFamily = await newFamily.save();

        // Responder primero para que el Admin vea el cambio al instante
        res.status(201).json(savedFamily);

        // Enviar correo después
        if (email) {
            sendEmail(email, savedFamily.name, savedFamily.accessCode, false, false, savedFamily)
                .catch(err => console.log("Error enviando invitación inicial:", err.message));
        }
    } catch (error) {
        res.status(500).json({ message: 'Error creando', error: error.message });
    }
});

// ---------------------------------------------------------
// 5. ACTIVAR PASE DIGITAL (PUT /confirm) - ENDPOINT LEGACY COMPATIBLE
// ---------------------------------------------------------
router.put('/confirm', async (req, res) => {
    // 👇 MODIFICADO: Agregamos 'phone' aquí
    const { familyId, familyName, confirmedList, declinedList, email, phone, password, isDarkMode } = req.body;
    try {
        let family = familyId ? await Family.findById(familyId) : await Family.findOne({ name: familyName });
        if (!family) return res.status(404).json({ error: "No encontrado" });

        family.members = confirmedList || []; 
        family.declined = declinedList || []; 
        if (email) family.email = email;
        if (phone) family.phone = phone; // 👇 MODIFICADO: Actualizamos teléfono si existe
        family.status = 'confirmed';
        if (password && password.trim().length > 0) family.password = password.trim();

        const totalPax = 1 + (confirmedList ? confirmedList.length : 0);
        if (family.seats && family.seats.length > totalPax) {
            family.seats = family.seats.map(Number).sort((a, b) => a - b).slice(0, totalPax);
            family.markModified('seats');
        }

        const updatedFamily = await family.save();

        // 🚀 RESPUESTA INMEDIATA: La web recibe el OK aquí y no se traba
        res.json({ success: true, family: updatedFamily });

        // 📧 ENVÍO EN SEGUNDO PLANO: Se intenta enviar sin hacer esperar al usuario
        if (updatedFamily.email) {
            sendEmail(updatedFamily.email, updatedFamily.name, updatedFamily.accessCode, true, isDarkMode, updatedFamily)
                .catch(err => console.log("Error de envío en segundo plano:", err.message));
        }
        
    } catch (err) {
        console.error("Error confirmando:", err);
        if (!res.headersSent) res.status(500).json({ error: err.message });
    }
});

// ---------------------------------------------------------
// 6. GUESTBOOK & 7. SONG (ACTUALIZAR EXISTENTES)
// ---------------------------------------------------------
router.put('/guestbook', async (req, res) => {
    const { familyId, message, author } = req.body; 
    try {
        await Family.findByIdAndUpdate(familyId, { guestbook: message, guestbookAuthor: author });
        res.json({ success: true, message: 'Mensaje guardado' });
    } catch (error) {
        res.status(500).json({ error: 'Error guardando mensaje' });
    }
});

router.put('/song', async (req, res) => {
    const { familyId, song } = req.body;
    try {
        await Family.findByIdAndUpdate(familyId, { songRequest: song });
        res.json({ success: true, message: 'Canción guardada' });
    } catch (error) {
        res.status(500).json({ error: 'Error guardando canción' });
    }
});

// Rutas extra
router.put('/:id', async (req, res) => { try { const u = await Family.findByIdAndUpdate(req.params.id, req.body, { new: true }); res.json(u); } catch (e) { res.status(500).json({ message: 'Error' }); } });
router.delete('/:id', async (req, res) => { try { await Family.findByIdAndDelete(req.params.id); res.json({ message: 'Eliminado' }); } catch (e) { res.status(500).json({ message: 'Error' }); } });

// ==========================================
// 🧩 FUNCIONES DE AYUDA
// ==========================================

function formatFamilyResponse(family) {
    return {
        _id: family._id,
        familia: family.name,
        email: family.email,
        phone: family.phone || "", // 👇 MODIFICADO: Agregamos esto para enviarlo al Frontend
        tableId: family.tableId,
        integrantes: family.members,
        confirmado: family.status === 'confirmed',
        accessCode: family.accessCode,
        asientos: family.seats || [],
        seats: family.seats || [],    
        mesa: family.tableId ? `Mesa ${family.tableId}` : "Por Asignar",
        hasPassword: !!(family.password && family.password.trim().length > 0),
        guestbook: family.guestbook || "",
        guestbookAuthor: family.guestbookAuthor || "",
        songRequest: family.songRequest || ""
    };
}

async function sendEmail(to, name, code, isConfirmation, isDarkMode, familyData) {
    try {
        const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'; 
        // 🔗 CAMBIO CLAVE: El QR ahora apunta a la URL de escaneo directo
        const invitationLink = `${FRONTEND_URL}/scan/${code}`;
        
        const subject = `🎟️ Pase digital BodaSync - ${name}`;
        
        // 🖼️ Generamos la imagen usando el enlace limpio
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=450x450&data=${encodeURIComponent(invitationLink)}`;

        const html = `
            <div style="font-family: sans-serif; text-align: center; padding: 20px; background-color: #f4f1ea; border: 1px solid #d4af37;">
                <h1 style="color: #b8860b;">Tu pase digital está listo</h1>
                <p style="font-size: 16px;">Hola <b>${name}</b>, presenta este código en la entrada:</p>
                <div style="margin: 20px 0;">
                    <img src="${qrImageUrl}" width="250" height="250" style="border: 10px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                </div>
                <p>Tu código de acceso manual: <b>${code}</b></p>
                <br>
                <a href="${invitationLink}" style="padding: 12px 25px; background: #b8860b; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">VER INVITACIÓN DIGITAL</a>
            </div>`;

        await transporter.sendMail({
            from: `"BodaSync" <${process.env.EMAIL_USER}>`,
            to, subject, html
        });
        console.log(`✅ Email con QR elegante enviado a: ${to}`);
    } catch (e) { 
        console.error("❌ Error enviando email:", e.message); 
    }
}

module.exports = router;