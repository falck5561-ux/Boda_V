// server/seed.js
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// 1. CORRECCIÓN: Decirle explícitamente dónde está el archivo .env
// Busca en la carpeta actual o en la carpeta server/
dotenv.config({ path: path.join(__dirname, '.env') }); 

const Family = require('./models/Family');
const Table = require('./models/Table');
const crypto = require('crypto');

// Verificación de seguridad
if (!process.env.MONGODB_URI) {
    console.error("❌ ERROR FATAL: No se encontró MONGODB_URI.");
    console.error("Asegúrate de tener un archivo .env en la carpeta 'server' con la conexión.");
    process.exit(1);
}

// Funciones auxiliares
const generateAccessCode = () => 'BODA-' + crypto.randomBytes(2).toString('hex').toUpperCase();
const generateQRToken = () => crypto.randomBytes(32).toString('hex');

const seedDB = async () => {
  try {
    // 2. CORRECCIÓN: Conectar y ESPERAR (await) antes de hacer nada más
    console.log('⏳ Conectando a MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // 3. LIMPIEZA
    console.log('🧹 Borrando datos antiguos...');
    await Family.deleteMany({});
    await Table.deleteMany({});

    // 4. CREAR MESAS
    const mesaPresidencial = await Table.create({
        number: 1,
        type: 'presidential',
        capacity: 4,
        positionX: 50,
        positionY: 20
    });

    const mesa2 = await Table.create({
        number: 2,
        type: 'round',
        capacity: 10,
        positionX: 20,
        positionY: 60
    });

    console.log('🍽️ Mesas creadas');

    // 5. CREAR FAMILIAS
    // ADMIN
    const adminFamily = await Family.create({
        name: "Administrador BodaSync",
        accessCode: "BODA-ADMIN",
        qrToken: generateQRToken(),
        tableAssignment: mesaPresidencial._id,
        seats: ["P-1"],
        status: 'confirmed',
        notes: "Administrador del Sistema"
    });

    // INVITADO
    const guestFamily = await Family.create({
        name: "Familia Hernández",
        accessCode: "BODA-1234",
        qrToken: generateQRToken(),
        tableAssignment: mesa2._id,
        seats: ["M2-1", "M2-2"],
        status: 'pending',
        notes: "Sin alergias"
    });

    // Actualizar relaciones
    mesaPresidencial.assignedFamilies.push(adminFamily._id);
    await mesaPresidencial.save();

    mesa2.assignedFamilies.push(guestFamily._id);
    await mesa2.save();

    console.log('👥 Familias creadas');
    console.log('✨ SEED COMPLETADO EXITOSAMENTE ✨');

  } catch (error) {
    console.error('❌ Error en el proceso:', error);
  } finally {
    // Cerrar conexión al terminar
    mongoose.connection.close();
  }
};

// Ejecutar
seedDB();