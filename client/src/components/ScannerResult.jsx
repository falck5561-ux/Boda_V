import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; 

const ScannerResult = () => {
  const { code } = useParams(); 
  const navigate = useNavigate(); 
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- LÓGICA DE FONTS ---
  useEffect(() => {
    const link = document.createElement('link');
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Playfair+Display:ital,wght@0,400;1,400&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    // 🔥🔥 AQUÍ ESTÁ EL CAMBIO CRÍTICO 🔥🔥
    // Usamos 'admin-scan' para que NO pida contraseña al escanear
    // ✅ BIEN: Usa la variable dinámica con COMILLAS INVERTIDAS exelente
      fetch(`${import.meta.env.VITE_API_URL}/api/families/admin-scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessCode: code })
    })
    .then(res => {
      if (!res.ok) throw new Error('Invitación no encontrada o código inválido');
      return res.json();
    })
    .then(result => {
      setData(result);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setError("No se pudo leer el código. Intenta de nuevo.");
      setLoading(false);
    });
  }, [code]);

  // --- 1. CARGA DE LUJO ---
  if (loading) return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-yellow-900/20 via-black to-black"></div>
        <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 border-t-2 border-b-2 border-[#D4AF37] rounded-full animate-spin mb-8 shadow-[0_0_30px_rgba(212,175,55,0.3)]"></div>
            <p className="text-[#D4AF37] font-[Cinzel] tracking-[0.3em] uppercase text-sm animate-pulse">Verificando Pase...</p>
        </div>
    </div>
  );

  // --- 2. ERROR DE LUJO ---
  if (error) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center relative">
        <div className="absolute inset-0 border-[1px] border-red-900/30 m-4 pointer-events-none"></div>
        <h1 className="text-red-600 font-[Cinzel] text-4xl mb-4 tracking-widest font-bold">ACCESO DENEGADO</h1>
        <p className="text-gray-400 font-serif italic mb-10">"{error}"</p>
        
        <button 
            onClick={() => navigate('/camara')} 
            className="px-10 py-4 bg-transparent border border-red-800 text-red-500 font-[Cinzel] text-xs uppercase tracking-[0.2em] hover:bg-red-950/30 transition-all"
        >
            Escanear de Nuevo
        </button>
    </div>
  );

  // --- DATOS ---
  // Nos aseguramos de que los datos existan antes de renderizar
  if (!data) return null;

  const totalPax = 1 + (data.integrantes ? data.integrantes.length : 0);
  const nombreFamilia = data.familia || "Invitado";
  const numeroMesa = data.mesa || data.tableId || "S/A"; // Usamos data.mesa si viene formateado
  const listaAsientos = data.asientos || data.seats || [];
  const confirmado = data.confirmado;

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-x-hidden font-sans selection:bg-[#D4AF37] selection:text-black">
      
      {/* FONDO AMBIENTAL */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#1a1500] via-[#000000] to-[#000000] pointer-events-none"></div>
      <div className="fixed inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] pointer-events-none"></div>

      <div className="relative z-10 max-w-lg mx-auto min-h-screen flex flex-col">
        
        {/* --- HEADER: STATUS --- */}
        <div className={`pt-12 pb-6 px-6 text-center transition-all duration-700 transform translate-y-0 opacity-100`}>
             <div className={`inline-flex items-center gap-3 px-6 py-2 rounded-full border backdrop-blur-md shadow-2xl ${confirmado ? 'border-green-500/30 bg-green-950/20' : 'border-yellow-500/30 bg-yellow-950/20'}`}>
                <span className={`w-2 h-2 rounded-full animate-pulse ${confirmado ? 'bg-green-400' : 'bg-yellow-400'}`}></span>
                <span className={`font-[Cinzel] text-xs font-bold tracking-[0.2em] uppercase ${confirmado ? 'text-green-400' : 'text-yellow-400'}`}>
                    {confirmado ? 'Acceso Autorizado' : 'Pase pendiente'}
                </span>
             </div>
        </div>

        {/* --- TARJETA PRINCIPAL (GLASSMORPHISM) --- */}
        <div className="mx-4 flex-1">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2px] shadow-[0_0_60px_rgba(212,175,55,0.05)] overflow-hidden relative group">
                
                {/* Brillo dorado superior */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-50"></div>

                {/* --- SECCIÓN 1: IDENTIDAD --- */}
                <div className="p-10 text-center relative">
                    <p className="text-[#888] font-[Cinzel] text-[10px] tracking-[0.4em] uppercase mb-4">Bienvenida Familia</p>
                    <h1 className="text-4xl md:text-5xl font-[Playfair_Display] text-white italic leading-tight drop-shadow-lg bg-clip-text text-transparent bg-gradient-to-b from-[#fff] to-[#aaa]">
                        {nombreFamilia}
                    </h1>
                </div>

                {/* --- SECCIÓN 2: DATOS CRÍTICOS (MESA Y PAX) --- */}
                <div className="grid grid-cols-2 border-y border-white/5">
                    {/* MESA */}
                    <div className="p-8 text-center border-r border-white/5 bg-black/20">
                        <p className="text-[#D4AF37] font-[Cinzel] text-[9px] tracking-[0.2em] uppercase mb-2">Mesa Asignada</p>
                        <p className="text-4xl font-[Playfair_Display] text-white">{numeroMesa}</p>
                    </div>
                    {/* PAX */}
                    <div className="p-8 text-center bg-black/20">
                        <p className="text-[#D4AF37] font-[Cinzel] text-[9px] tracking-[0.2em] uppercase mb-2">Total Personas</p>
                        <p className="text-5xl font-[Playfair_Display] text-white">{totalPax}</p>
                    </div>
                </div>

                {/* --- SECCIÓN 3: ASIENTOS --- */}
                <div className="p-8 text-center bg-[#080808]">
                    <p className="text-[#666] font-[Cinzel] text-[9px] tracking-[0.3em] uppercase mb-6">Asientos Reservados</p>
                    
                    {listaAsientos.length > 0 ? (
                        <div className="flex flex-wrap justify-center gap-4">
                            {listaAsientos.map((num) => (
                                <div key={num} className="w-12 h-12 rounded-full border border-[#D4AF37]/40 bg-gradient-to-br from-[#1a1a1a] to-[#000] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.1)] relative group cursor-default hover:border-[#D4AF37] transition-colors">
                                    <span className="font-[Cinzel] text-[#D4AF37] text-lg font-bold">{num}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                         <p className="text-gray-600 text-xs italic font-serif">Asignación general</p>
                    )}
                </div>

                {/* --- SECCIÓN 4: LISTA DE INVITADOS --- */}
                <div className="px-8 py-10 bg-[#050505]">
                    <div className="flex items-center justify-center gap-4 mb-8 opacity-50">
                        <div className="h-[1px] w-12 bg-[#D4AF37]"></div>
                        <span className="font-[Cinzel] text-[10px] tracking-[0.3em] text-[#D4AF37]">INVITADOS</span>
                        <div className="h-[1px] w-12 bg-[#D4AF37]"></div>
                    </div>

                    <ul className="space-y-6">
                        {/* TITULAR */}
                        <li className="flex items-center justify-between group">
                            <span className="text-[#eee] font-[Playfair_Display] text-lg italic">{nombreFamilia}</span>
                            <span className="text-[9px] font-[Cinzel] text-[#D4AF37] border border-[#D4AF37]/30 px-2 py-1 rounded">TITULAR</span>
                        </li>
                        {/* RESTO */}
                        {data.integrantes && data.integrantes.map((member, i) => (
                            <li key={i} className="flex items-center gap-4 pl-4 border-l border-white/10">
                                <span className="text-gray-400 font-serif text-sm">{member}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* NOTAS */}
                {data.notes && (
                    <div className="bg-[#1a0505] p-4 text-center border-t border-red-900/20">
                        <p className="text-red-400/80 font-[Cinzel] text-[9px] tracking-widest uppercase mb-1">Nota Especial</p>
                        <p className="text-gray-400 text-xs italic">{data.notes}</p>
                    </div>
                )}
            </div>
        </div>

        {/* --- FOOTER: BOTÓN DE ACCIÓN --- */}
        <div className="p-8 pb-12 mt-auto">
            <button 
                onClick={() => navigate('/camara')} 
                className="group relative w-full py-5 bg-transparent overflow-hidden rounded-[2px]"
            >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] opacity-10 group-hover:opacity-20 transition-opacity"></div>
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"></div>
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-20"></div>
                
                <span className="relative z-10 font-[Cinzel] text-[#D4AF37] font-bold text-xs tracking-[0.4em] uppercase group-hover:tracking-[0.5em] transition-all duration-500">
                    Escanear Siguiente
                </span>
            </button>
        </div>

      </div>
    </div>
  );
};

export default ScannerResult;