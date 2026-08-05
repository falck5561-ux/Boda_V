import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';

const QRScanner = ({ onBack }) => {
  const navigate = useNavigate();
  
  // Estados para la Cámara
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState('');

  // --- NUEVOS ESTADOS PARA BÚSQUEDA MANUAL ---
  const [mode, setMode] = useState('camera'); // 'camera' | 'manual'
  const [families, setFamilies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Cargar las familias al entrar a la pantalla
  useEffect(() => {
    const fetchFamilies = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families`);
        const data = await res.json();
        // Ordenar alfabéticamente para que sea más fácil buscar
        const sorted = (Array.isArray(data) ? data : []).sort((a, b) => {
            const nameA = a.name || a.familia || "";
            const nameB = b.name || b.familia || "";
            return nameA.localeCompare(nameB);
        });
        setFamilies(sorted);
      } catch (err) {
        console.error("Error cargando lista de invitados:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFamilies();
  }, []);

  const handleScan = (detectedCodes) => {
    if (detectedCodes && detectedCodes.length > 0) {
      const rawValue = detectedCodes[0].rawValue;
      let finalCode = rawValue;

      if (rawValue.includes('/scan/')) {
        finalCode = rawValue.split('/scan/')[1]; 
      }

      setScanResult(finalCode);
    }
  };

  const handleError = (err) => {
    console.error(err);
    setError('Error al acceder a la cámara. Revisa los permisos.');
  };

  // Redirigir usando escáner
  const handleValidate = () => {
    if (scanResult) navigate(`/scan/${scanResult}`);
  };

  // Redirigir usando búsqueda manual
  const handleManualSelect = (fam) => {
      // Usamos el código de acceso o el ID de Mongo como respaldo
      const codeToUse = fam.accessCode || fam._id;
      navigate(`/scan/${codeToUse}`);
  };

  // Filtrar invitados en vivo mientras escribe
  const filteredFamilies = families.filter(f => {
      const matchName = (f.name || f.familia || "").toLowerCase();
      return matchName.includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 animate-fade-in">
      
      <div className="w-full max-w-md text-center mb-6">
        <h2 className="text-yellow-500 font-serif text-2xl mb-2">Control de Acceso</h2>
        <button onClick={onBack} className="text-gray-500 text-sm underline hover:text-white transition-colors">
          ← Volver al Menú
        </button>
      </div>

      {/* TABS DE NAVEGACIÓN (CÁMARA / MANUAL) */}
      <div className="flex bg-neutral-900 rounded-lg p-1 w-full max-w-md mb-4 border border-gray-800 shadow-xl">
          <button 
            onClick={() => setMode('camera')} 
            className={`flex-1 py-3 rounded-md text-sm font-bold transition-all flex items-center justify-center gap-2 ${mode === 'camera' ? 'bg-yellow-600 text-black shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
              <span>📷</span> Escáner QR
          </button>
          <button 
            onClick={() => setMode('manual')} 
            className={`flex-1 py-3 rounded-md text-sm font-bold transition-all flex items-center justify-center gap-2 ${mode === 'manual' ? 'bg-yellow-600 text-black shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
              <span>📝</span> Lista Manual
          </button>
      </div>

      {/* ========================================= */}
      {/* MODO 1: CÁMARA */}
      {/* ========================================= */}
      {mode === 'camera' && (
          <div className="w-full max-w-md bg-neutral-900 border-2 border-yellow-600/50 rounded-xl overflow-hidden relative shadow-2xl aspect-[4/5] sm:aspect-square">
            {!scanResult ? (
              <Scanner 
                onScan={handleScan} 
                onError={handleError}
                components={{ audio: false, finder: false }} 
                styles={{ container: { width: '100%', height: '100%' } }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-800 p-6 text-center">
                <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-4 border border-green-500">
                    <span className="text-4xl text-green-500">✓</span>
                </div>
                <h3 className="text-2xl text-white font-bold mb-2 font-serif">¡Código Detectado!</h3>
                <p className="text-gray-400 text-sm mb-6">Contenido del QR:</p>
                <p className="text-yellow-500 font-mono text-xl font-bold bg-black px-4 py-2 rounded border border-yellow-600/30 mb-8 truncate max-w-full">
                  {scanResult}
                </p>
                
                <button 
                  onClick={handleValidate}
                  className="w-full bg-gradient-to-r from-yellow-600 to-yellow-500 text-black font-bold py-4 rounded shadow-lg hover:scale-105 transition-transform tracking-widest uppercase text-sm"
                >
                  Validar Entrada
                </button>
                
                <button 
                  onClick={() => setScanResult(null)}
                  className="mt-6 text-gray-400 text-sm underline hover:text-white transition-colors"
                >
                  Escanear otro código
                </button>
              </div>
            )}

            {/* MARCO DE MIRA */}
            {!scanResult && (
              <div className="absolute inset-0 border-[40px] border-black/60 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-64 border-2 border-yellow-500 relative opacity-80 animate-pulse">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-yellow-500 -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-yellow-500 -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-yellow-500 -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-yellow-500 -mb-1 -mr-1"></div>
                </div>
              </div>
            )}
          </div>
      )}

      {/* ========================================= */}
      {/* MODO 2: BÚSQUEDA MANUAL */}
      {/* ========================================= */}
      {mode === 'manual' && (
          <div className="w-full max-w-md bg-neutral-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[60vh] min-h-[450px] animate-slide-up">
              
              {/* Buscador */}
              <div className="p-4 border-b border-gray-800 bg-black/60 sticky top-0 z-10">
                  <div className="relative">
                      <span className="absolute left-3 top-3 text-gray-500">🔍</span>
                      <input 
                          type="text" 
                          placeholder="Buscar por apellido o nombre..." 
                          value={search} 
                          onChange={(e)=>setSearch(e.target.value)} 
                          className="w-full bg-black border border-gray-700 text-white p-3 pl-10 rounded-lg focus:border-yellow-500 outline-none transition-colors" 
                      />
                  </div>
              </div>

              {/* Lista */}
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                  {loading ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-500">
                          <div className="w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                          <p className="animate-pulse text-sm">Cargando invitados...</p>
                      </div>
                  ) : filteredFamilies.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-gray-600 p-6 text-center">
                          <span className="text-4xl mb-2">📭</span>
                          <p>No se encontraron invitados con ese nombre.</p>
                      </div>
                  ) : (
                      <div className="divide-y divide-gray-800/50">
                          {filteredFamilies.map(f => {
                              const totalPax = 1 + (f.members?.length || f.integrantes?.length || 0);
                              let tableNum = f.tableId?.number || f.tableId || f.mesa || 'S/A';
                              const isConfirmed = f.status === 'confirmed' || f.confirmado === true;

                              return (
                                  <div 
                                      key={f._id} 
                                      onClick={() => handleManualSelect(f)} 
                                      className="p-4 hover:bg-neutral-800 cursor-pointer flex justify-between items-center transition-colors group"
                                  >
                                      <div>
                                          <p className="text-white font-bold font-serif text-lg group-hover:text-yellow-500 transition-colors">
                                              {f.name || f.familia}
                                          </p>
                                          <div className="flex items-center gap-3 mt-1">
                                              <span className="text-[10px] bg-neutral-800 text-gray-400 px-2 py-0.5 rounded uppercase tracking-widest border border-gray-700">
                                                  Mesa {tableNum}
                                              </span>
                                              <span className="text-[10px] text-gray-500">
                                                  👥 {totalPax} Pax
                                              </span>
                                              {isConfirmed && (
                                                  <span className="text-[10px] text-green-500 font-bold ml-1">
                                                      ✓ Pase activo
                                                  </span>
                                              )}
                                          </div>
                                      </div>
                                      <button className="text-yellow-500 bg-yellow-500/10 w-10 h-10 flex items-center justify-center rounded-full border border-yellow-500/30 group-hover:bg-yellow-500 group-hover:text-black transition-all">
                                          →
                                      </button>
                                  </div>
                              );
                          })}
                      </div>
                  )}
              </div>
          </div>
      )}

      {error && mode === 'camera' && (
        <p className="text-red-500 mt-4 text-sm bg-red-900/20 px-4 py-2 rounded">{error}</p>
      )}

    </div>
  );
};

export default QRScanner;