import React, { useState, useMemo, useEffect } from 'react';
import Swal from 'sweetalert2';

const DEFAULT_TABLES = [
  { id: 1, label: 'Mesa 1', cupo: 10 },
  { id: 2, label: 'Mesa 2', cupo: 10 },
  { id: 3, label: 'Mesa 3', cupo: 10 },
  { id: 4, label: 'Mesa 4', cupo: 10 },
  { id: 5, label: 'Mesa 5', cupo: 10 },
  { id: 6, label: 'Mesa 6', cupo: 10 },
  { id: 7, label: 'Mesa 7', cupo: 10 },
  { id: 8, label: 'Mesa 8', cupo: 10 },
];

const SelectorDeSillas = ({ 
  currentTableId, 
  currentSeats = [], 
  onUpdate, 
  allFamilies = [], 
  currentFamilyId 
}) => {
  
  // --- 0. ESTADO DINÁMICO DE MESAS ---
  const [tables, setTables] = useState(() => {
    const saved = localStorage.getItem('weddingTablesConfig');
    if (saved) return JSON.parse(saved);
    return DEFAULT_TABLES;
  });

  useEffect(() => {
    localStorage.setItem('weddingTablesConfig', JSON.stringify(tables));
  }, [tables]);

  const [viewingTable, setViewingTable] = useState(null);
  const [tempSeats, setTempSeats] = useState([]);

  // --- 1. SINCRONIZACIÓN ---
  useEffect(() => {
    if (currentTableId) {
      const found = tables.find(t => String(t.id) === String(currentTableId));
      if (found) {
          setViewingTable(found);
          const safeSeats = Array.isArray(currentSeats) ? currentSeats.map(Number) : [];
          setTempSeats(safeSeats);
      }
    } else {
      setViewingTable(null);
      setTempSeats([]);
    }
  }, [currentTableId, currentSeats, tables]);

  // --- 2. MAPA DE ASIENTOS OCUPADOS ---
  const blockedSeatsMap = useMemo(() => {
    const map = {}; 
    tables.forEach(t => map[t.id] = []);

    allFamilies.forEach(fam => {
      if (fam._id === currentFamilyId) return;

      let fTableId = fam.tableId;
      if (typeof fTableId === 'object' && fTableId !== null) {
          fTableId = fTableId.number || fTableId.id; 
      }

      if (fTableId && map[fTableId] !== undefined) {
          if (Array.isArray(fam.seats) && fam.seats.length > 0) {
              const occupied = fam.seats.map(Number);
              map[fTableId] = [...map[fTableId], ...occupied];
          }
      }
    });

    return map;
  }, [allFamilies, currentFamilyId, tables]);

  // --- 3. SELECCIONAR MESA ---
  const handleTableClick = (table) => {
    if (viewingTable?.id !== table.id) {
        setTempSeats([]); 
        onUpdate({ tableId: table.id, seats: [] });
    }
    setViewingTable(table);
  };

  // --- 4. SELECCIONAR SILLA ---
  const toggleSeat = (seatNum) => {
    const isBlocked = blockedSeatsMap[viewingTable.id]?.includes(seatNum);
    if (isBlocked) return;

    let newSeats;
    if (tempSeats.includes(seatNum)) {
      newSeats = tempSeats.filter(s => s !== seatNum); 
    } else {
      newSeats = [...tempSeats, seatNum]; 
    }
    
    newSeats.sort((a, b) => a - b);
    setTempSeats(newSeats);
    onUpdate({ tableId: viewingTable.id, seats: newSeats });
  };

  // --- 5. FUNCIONES PARA AGREGAR Y ELIMINAR MESAS ---
  const handleAddTable = async () => {
    const { value: cupo } = await Swal.fire({
      title: 'Nueva Mesa',
      input: 'number',
      inputLabel: '¿Cuántas sillas tendrá esta mesa?',
      inputValue: 10,
      inputAttributes: { min: 1, max: 20 },
      showCancelButton: true,
      confirmButtonText: 'Crear',
      cancelButtonText: 'Cancelar',
      background: '#1f2937', color: '#fff', confirmButtonColor: '#D4AF37'
    });

    if (cupo) {
      const newId = tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1;
      const newTable = { id: newId, label: `Mesa ${newId}`, cupo: parseInt(cupo, 10) };
      setTables([...tables, newTable]);
      
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Mesa creada', showConfirmButton: false, timer: 1500, background: '#1f2937', color: '#fff' });
    }
  };

  const handleDeleteTable = (idMesa, e) => {
    e.stopPropagation(); 
    
    Swal.fire({
      title: '¿Eliminar mesa?',
      text: "Se borrará la mesa de la configuración.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      background: '#1f2937', color: '#fff'
    }).then((result) => {
      if (result.isConfirmed) {
        setTables(prev => prev.filter(t => t.id !== idMesa));
        
        if (viewingTable?.id === idMesa) {
          setViewingTable(null);
          setTempSeats([]);
          onUpdate({ tableId: null, seats: [] });
        }
      }
    });
  };

  // --- 6. FUNCIONES PARA AGREGAR Y QUITAR SILLAS ---
  const handleAddSeatToTable = () => {
    const updatedTables = tables.map(t => {
      if (t.id === viewingTable.id) {
        return { ...t, cupo: t.cupo + 1 };
      }
      return t;
    });
    setTables(updatedTables);
    setViewingTable({ ...viewingTable, cupo: viewingTable.cupo + 1 });
  };

  const handleRemoveSeatFromTable = () => {
    if (viewingTable.cupo <= 1) return; 
    
    const seatToRemove = viewingTable.cupo;
    
    const updatedTables = tables.map(t => {
      if (t.id === viewingTable.id) {
        return { ...t, cupo: t.cupo - 1 };
      }
      return t;
    });
    
    setTables(updatedTables);
    setViewingTable({ ...viewingTable, cupo: viewingTable.cupo - 1 });
    
    if (tempSeats.includes(seatToRemove)) {
      const newSeats = tempSeats.filter(s => s !== seatToRemove);
      setTempSeats(newSeats);
      onUpdate({ tableId: viewingTable.id, seats: newSeats });
    }
  };

  return (
    <div className="w-full mt-4 bg-neutral-900 border border-gray-700 rounded-xl overflow-hidden shadow-inner animate-fade-in">
      
      {/* ================= HEADER MESA ================= */}
      <div className="p-4 sm:p-5 bg-neutral-800 border-b border-gray-700">
        
        <div className="flex justify-between items-center mb-5 gap-2">
            <h3 className="text-yellow-500 font-bold text-sm uppercase flex items-center gap-1.5 whitespace-nowrap">
                <span>📍</span> 1. Mesa
            </h3>
            <button 
              type="button" 
              onClick={handleAddTable} 
              className="text-xs bg-[#D4AF37] text-black px-3 py-1.5 rounded font-bold hover:bg-white transition-colors uppercase shadow-md flex items-center gap-1 whitespace-nowrap"
            >
                <span>➕</span> Añadir
            </button>
        </div>

        {/* Grid de Mesas - SOLUCIÓN: Cambiado a Flexbox para que no se apriete en móvil */}
        <div className="flex flex-wrap gap-3 max-h-56 overflow-y-auto custom-scrollbar p-2 justify-center sm:justify-start">
          {tables.map((table) => {
            const blockedList = blockedSeatsMap[table.id] || [];
            const blockedCount = blockedList.length;
            const isFull = blockedCount >= table.cupo;
            const isSelected = viewingTable?.id === table.id;

            let colorClass = "bg-neutral-700 text-gray-300 border-transparent hover:bg-neutral-600";
            
            if (isSelected) {
                colorClass = "bg-yellow-600 text-white border-yellow-400 ring-1 ring-yellow-500/50 font-bold transform scale-[1.02]";
            } else if (isFull) {
                colorClass = "bg-red-900/30 text-red-400 border-red-900/50 cursor-not-allowed opacity-70";
            } else if (blockedCount > 0) {
                colorClass = "bg-blue-900/30 text-blue-300 border-blue-800/50";
            }

            return (
              <button
                key={table.id}
                type="button"
                onClick={() => handleTableClick(table)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all relative group shadow-sm min-h-[60px] min-w-[70px] flex-grow sm:flex-grow-0 ${colorClass}`}
              >
                <span className="text-xs sm:text-sm font-semibold truncate w-full text-center whitespace-nowrap">
                  {table.label}
                </span>
                <span className="text-[10px] mt-0.5 opacity-80 whitespace-nowrap">
                  {blockedCount}/{table.cupo}
                </span>
                
                <div 
                  onClick={(e) => handleDeleteTable(table.id, e)}
                  className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-red-500 z-10"
                  title="Eliminar mesa"
                >
                  ✕
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= HEADER SILLAS ================= */}
      {viewingTable && (
        <div className="p-4 sm:p-6 bg-black/40 animate-slide-up">
          
          <div className="flex flex-col gap-4 mb-6 border-b border-gray-800 pb-5">
             
             <div className="flex justify-between items-start w-full">
                <div>
                    <h3 className="text-white font-bold text-sm md:text-base flex items-center gap-2 mb-1">
                        <span>🪑</span> 2. Elige Asientos
                    </h3>
                    <p className="text-xs text-gray-400 font-mono">
                        {viewingTable.label} <span className="opacity-50 mx-1">|</span> Cupo: {viewingTable.cupo}
                    </p>
                </div>
                
                <div className="text-center bg-neutral-900/80 px-3 py-1.5 rounded-lg border border-gray-700/50 shadow-md min-w-[50px]">
                    <span className="text-yellow-500 font-extrabold text-xl leading-none block">{tempSeats.length}</span>
                    <span className="text-[9px] text-gray-400 uppercase tracking-widest block mt-0.5">Sel.</span>
                </div>
             </div>
             
             <div className="flex items-center gap-3 w-full mt-2">
                <button 
                  type="button" 
                  onClick={handleRemoveSeatFromTable} 
                  className="flex-1 flex items-center justify-center py-2.5 text-xs sm:text-sm font-bold border border-red-500/50 text-red-400 bg-red-500/10 hover:bg-red-500 hover:text-white rounded-lg transition-all shadow-sm"
                >
                  <span className="mr-2">➖</span> Quitar
                </button>

                <button 
                  type="button" 
                  onClick={handleAddSeatToTable} 
                  className="flex-1 flex items-center justify-center py-2.5 text-xs sm:text-sm uppercase font-bold tracking-wider border border-[#D4AF37]/50 text-[#D4AF37] bg-[#D4AF37]/10 hover:bg-[#D4AF37] hover:text-black rounded-lg transition-all shadow-sm"
                >
                  <span className="mr-2">➕</span> Silla
                </button>
             </div>
          </div>

          {/* CUADRÍCULA DE SILLAS - SOLUCIÓN: Renderizado dinámico basado en máximos */}
          <div className="flex flex-wrap gap-3 sm:gap-4 justify-center mb-6 px-2">
            {(() => {
              const highestBlocked = Math.max(0, ...(blockedSeatsMap[viewingTable.id] || []));
              const highestSelected = Math.max(0, ...tempSeats);
              const maxSeatsToRender = Math.max(viewingTable.cupo, highestBlocked, highestSelected);

              return Array.from({ length: maxSeatsToRender }, (_, i) => i + 1).map((seatNum) => {
                const isBlocked = blockedSeatsMap[viewingTable.id]?.includes(seatNum);
                const isSelected = tempSeats.includes(seatNum);

                let seatStyle = "bg-neutral-700 hover:bg-neutral-600 text-gray-300 cursor-pointer hover:scale-110 shadow-md"; 
                
                if (isBlocked) {
                    seatStyle = "bg-red-900/40 text-red-500/50 cursor-not-allowed border border-red-900/30 shadow-none"; 
                } else if (isSelected) {
                    seatStyle = "bg-yellow-500 text-black font-extrabold scale-110 shadow-[0_0_15px_rgba(234,179,8,0.6)] ring-2 ring-yellow-200 border-yellow-500"; 
                } else {
                    seatStyle = "bg-green-900/20 text-green-500/70 border border-green-800/30 hover:bg-green-800/40 hover:text-green-300 shadow-sm";
                }

                return (
                  <button
                    key={seatNum}
                    type="button"
                    onClick={() => toggleSeat(seatNum)}
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-sm md:text-base transition-all duration-200 ${seatStyle}`}
                    disabled={isBlocked}
                    title={isBlocked ? "Ocupado" : `Silla ${seatNum}`}
                  >
                    {seatNum}
                  </button>
                );
              });
            })()}
          </div>
          
          <div className="flex flex-wrap gap-4 justify-center text-[10px] sm:text-[11px] text-gray-400 mt-2 bg-neutral-900/50 py-3 px-2 rounded-lg border border-gray-800">
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-green-900/50 border border-green-700"></div> Libre</span>
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-red-900/50 border border-red-700"></div> Ocupado</span>
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-yellow-500 shadow-sm shadow-yellow-500/50"></div> Tu Selección</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectorDeSillas;