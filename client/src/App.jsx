import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// IMPORTACIONES DE COMPONENTES
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import GuestView from './components/GuestView';
import FamilySearch from './components/FamilySearch';
import ScannerResult from './components/ScannerResult';
import LandingPage from './components/LandingPage';
import QRScanner from './components/QRScanner';

function MainContent({ initialView = 'landing' }) {
  const [initialSession] = useState(() => {
    const savedUser = localStorage.getItem('weddingUser');

    if (!savedUser) {
      return { user: null, view: initialView };
    }

    try {
      return { user: JSON.parse(savedUser), view: 'guest' };
    } catch (error) {
      console.error('Error al recuperar sesión:', error);
      localStorage.removeItem('weddingUser');
      return { user: null, view: initialView };
    }
  });

  const [user, setUser] = useState(initialSession.user);
  const [currentView, setCurrentView] = useState(initialSession.view);

  // --- NAVEGACIÓN ---
  const handleStartSearch = () => setCurrentView('search');
  const handleBackToHome = () => setCurrentView('landing');

  // --- LOGIN ADMINISTRADOR ---
  const handleAdminLogin = (adminData) => {
    setUser(adminData);
    localStorage.setItem('weddingUser', JSON.stringify(adminData));
    setCurrentView('guest');
  };

  // --- SELECCIÓN DE FAMILIA (INVITADO) ---
  const handleFamilySelect = (familyData) => {
    console.log("📥 Datos recibidos del servidor:", familyData);

    // 1. Lógica robusta para procesar el nombre de la mesa
    let finalTableName = "Mesa Asignada";
    let finalTableId = null;

    if (familyData.tableId) {
      if (typeof familyData.tableId === 'object' && familyData.tableId !== null) {
        // Maneja si tableId es un objeto poblado
        finalTableId = familyData.tableId._id || familyData.tableId.id;
        const rawName = familyData.tableId.name || familyData.tableId.number;
        if (rawName) {
          finalTableName = (!isNaN(rawName) || rawName.toString().length < 3) 
            ? `Mesa ${rawName}` : rawName;
        }
      } else {
        // Maneja si tableId es solo un ID o número directo
        finalTableId = familyData.tableId;
        finalTableName = `Mesa ${familyData.tableId}`;
      }
    } else if (familyData.mesa) {
      finalTableName = familyData.mesa;
    }

    // 2. CREACIÓN DEL OBJETO DE USUARIO
    const userData = {
      ...familyData, // Copiamos TODO lo que viene del backend primero
      
      // Sobrescribimos/Normalizamos propiedades para la UI
      _id: familyData._id || familyData.id,
      familia: familyData.name || familyData.familia || "Familia Invitada",
      mesa: finalTableName,
      tableId: finalTableId,
      integrantes: familyData.members || familyData.integrantes || [],
      confirmed: familyData.confirmed || familyData.status === 'confirmed',
      asientos: familyData.seats || familyData.asientos || [], // Vital para el mapa
      
      // Datos de seguridad/contacto explícitos
      hasPassword: familyData.hasPassword, 
      email: familyData.email
    };
    
    console.log("💾 Objeto userData guardado en sesión:", userData);

    setUser(userData);
    localStorage.setItem('weddingUser', JSON.stringify(userData));
    setCurrentView('guest');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('weddingUser');
    setCurrentView('landing');
  };

  // --- RENDERIZADO DE VISTAS (SPA MANUAL) ---
  
  if (user && currentView === 'guest') {
    // Verificamos si es ADMIN por rol o por código
    if (user.role === 'admin' || user.accessCode === 'BODA-ADMIN') {
      return <AdminDashboard user={user} onLogout={handleLogout} />;
    }
    // Si no es admin, es INVITADO
    return <GuestView guestData={user} onLogout={handleLogout} />;
  }

  if (currentView === 'search') {
    return <FamilySearch onSelectFamily={handleFamilySelect} onBack={handleBackToHome} />;
  }

  if (currentView === 'login') {
    return <Login onLogin={handleAdminLogin} onBack={handleBackToHome} />;
  }

  // Vista por defecto: Landing Page
  return (
    <LandingPage onStart={handleStartSearch} />
  );
}

// --- APP PRINCIPAL CON RUTAS ---
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta para el resultado del escaneo (Público) */}
        <Route path="/scan/:code" element={<ScannerResult />} />
        
        {/* Ruta para la cámara */}
        <Route path="/camara" element={<QRScanner onBack={() => window.location.href = '/'} />} />

        {/* El panel sigue disponible por URL, pero sin acceso visible en la invitación. */}
        <Route path="/admin" element={<MainContent initialView="login" />} />

        {/* Ruta principal que maneja la lógica visual (Landing/Guest) */}
        <Route path="/*" element={<MainContent />} />
      </Routes>
    </BrowserRouter>
  );
}