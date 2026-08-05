import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';

const RequestsManager = ({ onBack }) => {
  const [families, setFamilies] = useState([]); 
  const [songs, setSongs] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('messages');
  // Estado extra para saber si estamos actualizando manualmente
  const [isRefreshing, setIsRefreshing] = useState(false);

  // FUNCIÓN PARA CARGAR DATOS
  const loadData = async () => {
    try {
      if (!loading) setIsRefreshing(true); 
      
      // 1. CARGAR FAMILIAS
      // ✅ Usa COMILLAS INVERTIDAS (backticks) y la variable de Vercel
      const resFam = await fetch(`${import.meta.env.VITE_API_URL}/api/families`);
      const dataFam = await resFam.json();
      
      // 2. CARGAR CANCIONES
      // ✅ BIEN: Usa COMILLAS INVERTIDAS (backticks) y la variable de Vercel
     const resSongs = await fetch(`${import.meta.env.VITE_API_URL}/api/requests`);
      const dataSongs = await resSongs.json();

      // ORDENAR: Lo nuevo primero
      if (dataSongs.length > 0 && dataSongs[0].createdAt) {
          dataSongs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else {
          dataSongs.reverse(); // Fallback
      }

      setFamilies(dataFam);
      setSongs(dataSongs);
      
    } catch (err) {
      console.error("Error cargando datos:", err);
      Swal.fire({ icon: 'error', title: 'Error de conexión', text: 'No se pudieron cargar los datos', toast: true, position: 'top-end', timer: 3000, showConfirmButton: false });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // --- NUEVA FUNCIÓN: ELIMINAR CANCIÓN ---
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar canción?',
      text: "Esta acción no se puede deshacer",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      background: '#1f2937', 
      color: '#fff'
    });

    if (result.isConfirmed) {
      try {
        // Petición al servidor para borrar
        // ✅ Usa la variable de entorno de Vercel
          const response = await fetch(`${import.meta.env.VITE_API_URL}/api/requests/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          // Actualizamos la lista visualmente quitando la canción borrada
          setSongs(prevSongs => prevSongs.filter(song => song._id !== id));
          
          Swal.fire({
            title: '¡Eliminado!',
            text: 'La canción ha sido borrada.',
            icon: 'success',
            background: '#1f2937',
            color: '#fff',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          throw new Error('Error del servidor');
        }
      } catch (error) {
        console.error(error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudo eliminar (verifica que tu Backend tenga la ruta DELETE creada).',
          background: '#1f2937',
          color: '#fff'
        });
      }
    }
  };

  // CARGAR AL INICIO
  useEffect(() => {
    loadData();
  }, []);

  // FILTROS
  const messagesList = families.filter(f => f.guestbook && f.guestbook.trim() !== "");
  const musicList = songs; 

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 md:p-8 animate-fade-in">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8 border-b border-gray-800 pb-6">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 bg-neutral-800 hover:bg-neutral-700 rounded-full text-white transition-colors">←</button>
            <h1 className="text-3xl font-serif text-yellow-500">Centro de Solicitudes</h1>
          </div>
          <div className="flex items-center gap-4">
             {/* BOTÓN DE REFRESCAR MANUAL */}
             <button 
                onClick={loadData}
                disabled={isRefreshing}
                className={`p-2 rounded-lg text-sm font-bold border border-gray-700 transition-all flex items-center gap-2
                  ${isRefreshing ? 'bg-yellow-900/30 text-yellow-500 cursor-wait' : 'bg-neutral-800 hover:bg-neutral-700 text-gray-300'}
                `}
             >
                <span className={isRefreshing ? "animate-spin" : ""}>↻</span>
                {isRefreshing ? "Actualizando..." : "Actualizar Lista"}
             </button>
          </div>
        </div>

        {/* TABS DE NAVEGACIÓN */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button 
            onClick={() => setActiveTab('messages')}
            className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${activeTab === 'messages' ? 'bg-yellow-600 text-white' : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700'}`}
          >
            📖 Libro de Deseos <span className="bg-black/20 px-2 rounded-md text-xs">{messagesList.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('music')}
            className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${activeTab === 'music' ? 'bg-purple-600 text-white' : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700'}`}
          >
            🎵 Peticiones DJ <span className="bg-black/20 px-2 rounded-md text-xs">{musicList.length}</span>
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="animate-fade-in">
            
            {/* VISTA 1: LIBRO DE DESEOS */}
            {activeTab === 'messages' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {messagesList.length === 0 ? (
                  <p className="text-gray-500 italic col-span-full text-center py-10">Nadie ha firmado el libro aún.</p>
                ) : (
                  messagesList.map(fam => (
                    <div key={fam._id} className="bg-neutral-900 border border-gray-800 p-6 rounded-2xl relative group hover:border-yellow-600/30 transition-all">
                      <div className="text-4xl text-yellow-600/20 absolute top-4 right-4 font-serif">“</div>
                      <p className="text-gray-300 font-serif italic mb-6 leading-relaxed relative z-10">"{fam.guestbook}"</p>
                      <div className="flex items-center gap-3 border-t border-gray-800 pt-4">
                        <div className="w-8 h-8 rounded-full bg-yellow-500/10 text-yellow-500 flex items-center justify-center text-xs font-bold border border-yellow-500/20">
                          {(fam.name || "?").charAt(0)}
                        </div>
                        <p className="text-yellow-500 text-sm font-bold">{fam.name}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VISTA 2: DJ MUSIC */}
            {activeTab === 'music' && (
              <div className="bg-neutral-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left">
                  <thead className="bg-neutral-800 text-gray-400 text-xs uppercase tracking-widest">
                    <tr>
                      <th className="p-5">Canción Solicitada</th>
                      <th className="p-5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {musicList.length === 0 ? (
                      <tr><td colSpan="2" className="p-10 text-center text-gray-500 italic">No hay peticiones musicales.</td></tr>
                    ) : (
                      musicList.map((item, index) => {
                        const songName = item.content || "Canción sin nombre";
                        
                        return (
                          <tr key={item._id || index} className="hover:bg-white/[0.02] transition-colors animate-fade-in-up">
                            <td className="p-5 text-white">
                              <div className="flex items-center gap-3">
                                <span className="w-8 h-8 rounded bg-purple-500/10 flex items-center justify-center text-purple-400">🎵</span>
                                <span className="font-medium text-lg">{songName}</span>
                                {index === 0 && <span className="bg-green-500/20 text-green-400 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">Nueva</span>}
                              </div>
                            </td>
                            {/* COLUMNA DE ACCIONES MODIFICADA */}
                            <td className="p-5 text-right">
                              <div className="flex justify-end gap-2">
                                {/* Botón Copiar */}
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText(songName);
                                    Swal.fire({ toast: true, position: 'top-end', title: 'Copiado', icon: 'success', showConfirmButton: false, timer: 1000, background: '#1f2937', color: '#fff' });
                                  }}
                                  className="text-xs bg-neutral-800 hover:bg-neutral-700 text-gray-300 px-4 py-2 rounded-lg transition-all border border-gray-700"
                                >
                                  Copiar
                                </button>

                                {/* Botón Eliminar */}
                                <button 
                                  onClick={() => handleDelete(item._id)}
                                  className="text-xs bg-red-900/20 hover:bg-red-900/40 text-red-400 px-4 py-2 rounded-lg transition-all border border-red-900/30 flex items-center gap-1"
                                >
                                  <span>🗑️</span> Eliminar
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestsManager;