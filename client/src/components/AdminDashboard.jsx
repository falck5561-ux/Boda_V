// client/src/components/AdminDashboard.jsx
import React, { useState } from 'react';
import FamiliesManager from './FamiliesManager';
import QRScanner from './QRScanner';
import RequestsManager from './RequestsManager'; // <--- IMPORTAMOS EL NUEVO COMPONENTE

const AdminDashboard = ({ user, onLogout }) => {
  // Estado para saber qué herramienta mostrar: 'menu', 'families', 'scanner', 'requests'
  const [currentView, setCurrentView] = useState('menu');

  // RENDERIZADO CONDICIONAL DE VISTAS
  if (currentView === 'families') {
    return <FamiliesManager onBack={() => setCurrentView('menu')} />;
  }

  if (currentView === 'scanner') {
    return <QRScanner onBack={() => setCurrentView('menu')} />;
  }

  if (currentView === 'requests') {
    return <RequestsManager onBack={() => setCurrentView('menu')} />;
  }

  // VISTA POR DEFECTO: EL MENÚ PRINCIPAL
  return (
    <div className="min-h-screen bg-[#0a0a0a] p-6 animate-fade-in flex flex-col items-center">
      
      {/* Barra Superior */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-12 border-b border-gray-800 pb-6">
        <div>
          <h1 className="text-3xl font-serif text-yellow-500">Panel de Control</h1>
          <p className="text-gray-500 text-sm">Bienvenido, {user.name}</p>
        </div>
        <button 
          onClick={onLogout}
          className="text-red-400 hover:text-red-300 text-sm underline underline-offset-4"
        >
          Cerrar Sesión
        </button>
      </div>

      {/* Grid de Botones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        
        {/* TARJETA 1: GESTIONAR FAMILIAS */}
        <div 
          onClick={() => setCurrentView('families')}
          className="bg-neutral-900 p-8 rounded-2xl border border-gray-800 hover:border-yellow-600/50 cursor-pointer group transition-all duration-300 hover:transform hover:-translate-y-1 hover:shadow-2xl"
        >
          <div className="w-12 h-12 bg-neutral-800 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">
            👥
          </div>
          <h2 className="text-xl text-white font-serif mb-2 group-hover:text-yellow-500">Gestionar Invitados</h2>
          <p className="text-gray-500 text-sm">Crear invitados, asignar mesas y administrar sus pases digitales.</p>
        </div>

        {/* TARJETA 2: ESCANEAR QR */}
        <div 
          onClick={() => setCurrentView('scanner')}
          className="bg-neutral-900 p-8 rounded-2xl border border-gray-800 hover:border-yellow-600/50 cursor-pointer group transition-all duration-300 hover:transform hover:-translate-y-1 hover:shadow-2xl"
        >
          <div className="w-12 h-12 bg-neutral-800 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">
            📷
          </div>
          <h2 className="text-xl text-white font-serif mb-2 group-hover:text-yellow-500">Escanear QR</h2>
          <p className="text-gray-500 text-sm">Validar pases en la entrada y registrar check-in en tiempo real.</p>
        </div>

        {/* TARJETA 3: SOLICITUDES (NUEVA) */}
        <div 
          onClick={() => setCurrentView('requests')}
          className="bg-neutral-900 p-8 rounded-2xl border border-gray-800 hover:border-yellow-600/50 cursor-pointer group transition-all duration-300 hover:transform hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden"
        >
          {/* Notificación de ejemplo */}
          <div className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
          <div className="absolute top-4 right-4 w-3 h-3 bg-red-500 rounded-full"></div>

          <div className="w-12 h-12 bg-neutral-800 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">
            💌
          </div>
          <h2 className="text-xl text-white font-serif mb-2 group-hover:text-yellow-500">Solicitudes </h2>
          <p className="text-gray-500 text-sm">Aprobar pagos de invitados extras para liberar sus QRs.</p>
        </div>

      </div>

      <div className="mt-12 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900 border border-gray-800 text-xs text-gray-500">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          Sistema Activo • BodaSync
        </span>
      </div>

    </div>
  );
};

export default AdminDashboard;