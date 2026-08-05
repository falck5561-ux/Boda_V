import React, { useState, useEffect } from 'react';
import SelectorDeSillas from './SelectorDeSillas'; 
import Swal from 'sweetalert2'; // 👈 IMPORTANTE: Asegúrate de tenerlo instalado

const FamiliesManager = ({ onBack }) => {
    // --- ESTADOS PRINCIPALES ---
    const [families, setFamilies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    // --- ESTADOS DEL FORMULARIO ---
    const [repName, setRepName] = useState('');
    const [phone, setPhone] = useState(''); // 👈 ¡TE FALTA ESTA LÍNEA! AGRÉGALA
    const [members, setMembers] = useState([]); 
    const [notes, setNotes] = useState('');
    
    // --- ESTADOS DE UBICACIÓN (MESA Y SILLAS) ---
    const [selectedTable, setSelectedTable] = useState(null); 
    const [selectedSeats, setSelectedSeats] = useState([]);   
    
    // --- ESTADO DE EDICIÓN ---
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);
    // --- FUNCIÓN DE WHATSAPP CORREGIDA ---
    const sendWhatsApp = (family) => {
        // 👇 1. CAMBIO IMPORTANTE: Usamos tu dominio real (el que termina en sooty)
        const dominio = import.meta.env.VITE_APP_URL || window.location.origin; 
        
        // Limpiamos el teléfono (quitamos espacios, guiones, etc)
        let telefono = family.phone ? family.phone.replace(/\D/g, '') : '';
        
        if (!telefono) {
            return Swal.fire({ icon: 'warning', title: 'Sin teléfono', text: 'Edita la familia y agrega un número celular.', background: '#1f2937', color: '#fff' });
        }

        // Si es número de 10 dígitos (México), agregamos 52
        if(telefono.length === 10) telefono = '52' + telefono;

        // 👇 2. CAMBIO IMPORTANTE: Usamos 'accessCode' en el link y emojis estándar
        const mensaje = `Hola ${family.name}, nos encantaría que nos acompañes en nuestra boda. 👰🤵\n\nAquí tienes tu invitación digital y tus pases de entrada:\n${dominio}/invitacion/${family.accessCode}`;
        
        window.open(`https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`, '_blank');
    };
    // 1. CARGA DE DATOS
    const fetchData = async () => {
        setLoading(true);
        try {
            // Usamos la variable de Vercel y, si no existe, usamos la de Render como respaldo
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families`);
            if (!res.ok) throw new Error("Error conectando con el servidor");
            
            const data = await res.json();
            setFamilies(Array.isArray(data) ? data : []);
            setErrorMsg(null);
        } catch (error) {
            console.error(error);
            setErrorMsg("No se pudo conectar al servidor.");
            // Toast discreto para error de conexión
            Swal.fire({
                toast: true,
                position: 'top-end',
                icon: 'error',
                title: 'Error de conexión',
                showConfirmButton: false,
                timer: 3000,
                background: '#330000',
                color: '#fff'
            });
        } finally {
            setLoading(false);
        }
    };

    // 2. ELIMINAR FAMILIA (CORREGIDO)
    const handleDelete = async (id, name) => {
        const result = await Swal.fire({
            title: '¿Eliminar familia?',
            html: `Vas a eliminar a <b>"${name}"</b>.<br/><span style="color:#ff6b6b; font-size: 0.9em;">Esto liberará sus asientos inmediatamente.</span>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            background: '#1f2937', 
            color: '#fff'
        });

        if (!result.isConfirmed) return;

        try {
            // 👇 AQUÍ ESTABA EL ERROR: Cambié API_BASE_URL por import.meta.env.VITE_API_URL
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families/${id}`, { method: 'DELETE' });
            
            if (res.ok) {
                if (editingId === id) resetForm();
                fetchData(); 
                Swal.fire({
                    title: '¡Eliminado!',
                    text: 'La familia ha sido eliminada.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#1f2937', color: '#fff'
                });
            } else {
                throw new Error('Error al eliminar');
            }
        } catch (error) {
            console.error("Error borrando:", error);
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar.', background: '#1f2937', color: '#fff' });
        }
    };

    // 3. CAMBIAR ESTADO RÁPIDO (CON SWEETALERT)
    const handleToggleConfirm = async (family) => {
        const isCurrentlyConfirmed = family.status === 'confirmed' || family.confirmed === true;
        const newStatusBool = !isCurrentlyConfirmed;
        const newStatusString = newStatusBool ? 'confirmed' : 'pending';
        
        const actionText = newStatusBool ? "ACTIVAR PASE" : "PONER EN ESPERA";
        const iconType = newStatusBool ? 'success' : 'info';

        const result = await Swal.fire({
            title: `¿${actionText}?`,
            text: `Cambiarás el estado de "${family.name}"`,
            icon: iconType,
            showCancelButton: true,
            confirmButtonColor: newStatusBool ? '#10B981' : '#D97706', // Verde o Amarillo
            confirmButtonText: 'Sí, cambiar',
            cancelButtonText: 'Cancelar',
            background: '#1f2937', color: '#fff'
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families/${family._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    ...family, 
                    status: newStatusString,
                    confirmed: newStatusBool,
                    declined: newStatusBool ? [] : family.declined 
                })
            });
            if (res.ok) {
                fetchData(); 
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: 'Estado actualizado',
                    showConfirmButton: false,
                    timer: 1500,
                    background: '#1f2937', color: '#fff'
                });
            }
        } catch {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Error de conexión', background: '#1f2937', color: '#fff' });
        }
    };

    // 4. CARGAR DATOS EN EL FORMULARIO
    const handleEdit = (family) => {
        setEditingId(family._id);
        setRepName(family.name);
        setPhone(family.phone || ''); 
        setMembers(family.members || []);
        setNotes(family.notes || '');
        
        let tId = null;
        if (family.tableId) {
            if (typeof family.tableId === 'object') {
                tId = family.tableId.number || family.tableId.id || null;
            } else {
                tId = family.tableId;
            }
        }
        
        setSelectedTable(tId); 
        setSelectedSeats(family.seats ? family.seats.map(Number) : []); 
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // 5. RESETEAR FORMULARIO
    const resetForm = () => {
        setEditingId(null);
        setRepName('');
        setPhone(''); 
        setMembers([]);
        setNotes('');
        setSelectedTable(null);
        setSelectedSeats([]);
    };

    // 6. MANEJO DE INTEGRANTES
    const addMemberField = () => setMembers([...members, '']);
    
    const updateMemberName = (index, value) => {
        const updated = [...members];
        updated[index] = value;
        setMembers(updated);
    };
    
    const removeMemberField = (index) => {
        const updated = members.filter((_, i) => i !== index);
        setMembers(updated);
    };

    // ---------------------------------------------------------
    // 🔥 7. GUARDAR (CON SWEETALERT EN LA LÓGICA DE SILLAS) 🔥
    // ---------------------------------------------------------
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validación básica con Swal
        if (!repName.trim()) {
            return Swal.fire({
                icon: 'warning',
                title: 'Falta información',
                text: 'El nombre del titular es obligatorio',
                background: '#1f2937', color: '#fff',
                confirmButtonColor: '#D4AF37'
            });
        }

        const activeMembers = members.filter(m => m.trim() !== '');
        const totalPersonasReales = 1 + activeMembers.length;

        if (selectedTable && selectedSeats.length === 0) {
            return Swal.fire({
                icon: 'error',
                title: 'Error de Ubicación',
                text: 'Seleccionaste mesa pero NO seleccionaste sillas en el mapa.',
                background: '#1f2937', color: '#fff'
            });
        }

        // --- LÓGICA DE CORRECCIÓN DE ASIENTOS ---
        let finalSeats = [...selectedSeats];
        
        if (finalSeats.length > totalPersonasReales) {
            const sobrantes = finalSeats.length - totalPersonasReales;
            
            // Preguntamos al usuario con Swal (await detiene el código hasta que responda)
            const result = await Swal.fire({
                title: '⚠️ Ajuste de Asientos',
                html: `Hay asignadas <b>${finalSeats.length} sillas</b> pero ahora solo hay <b>${totalPersonasReales} personas</b>.<br/><br/>¿Deseas LIBERAR AUTOMÁTICAMENTE las ${sobrantes} sillas sobrantes?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: `Sí, liberar ${sobrantes}`,
                cancelButtonText: 'No, dejarlas así',
                confirmButtonColor: '#D4AF37',
                cancelButtonColor: '#333',
                background: '#1f2937', color: '#fff'
            });

            if (result.isConfirmed) {
                // Lógica de corte
                finalSeats.sort((a,b) => a - b);
                finalSeats = finalSeats.slice(0, totalPersonasReales);
                
                Swal.fire({
                    toast: true, position: 'top-end', icon: 'success', 
                    title: 'Asientos ajustados', showConfirmButton: false, timer: 1000,
                    background: '#1f2937', color: '#fff'
                });
            }
        }

        // Preparar payload
        const payload = { 
            name: repName, 
            phone: phone, 
            members: activeMembers,
            tableId: selectedTable, 
            seats: finalSeats,
            notes: notes,
            ...(editingId ? {} : { status: 'pending', confirmed: false, declined: [] })
        };

        try {
    const url = editingId 
        // Este código usa la variable que configuramos en Vercel
        ? `${import.meta.env.VITE_API_URL}/api/families/${editingId}`
        : `${import.meta.env.VITE_API_URL}/api/families`;
    
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

            if (res.ok) {
                resetForm(); 
                fetchData(); 
                Swal.fire({
                    icon: 'success',
                    title: editingId ? 'Actualizado' : 'Registrado',
                    text: editingId ? 'Los datos se han guardado correctamente.' : 'Nueva familia registrada.',
                    confirmButtonColor: '#D4AF37',
                    background: '#1f2937', color: '#fff'
                });
            } else {
                throw new Error("Error servidor");
            }
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo guardar la información.',
                background: '#1f2937', color: '#fff'
            });
        }
    };

    return (
        <div className="p-6 max-w-[1600px] mx-auto min-h-screen animate-fade-in pb-20 bg-[#0a0a0a]">
            
            {/* ENCABEZADO */}
            <div className="flex justify-between items-center mb-6 border-b border-yellow-900/30 pb-4">
                <div>
                    <h2 className="text-3xl text-[#D4AF37] font-serif font-bold">Panel de Control: Invitados</h2>
                    <p className="text-gray-500 text-xs mt-1 uppercase tracking-widest">Administración de Asientos y Accesos</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchData} className="px-5 py-2 bg-[#111] border border-gray-700 text-gray-300 rounded hover:text-white hover:border-white transition-all text-xs uppercase tracking-widest font-bold flex items-center gap-2">
                        <span>↻</span> Actualizar
                    </button>
                    <button onClick={onBack} className="px-5 py-2 bg-[#111] text-[#D4AF37] border border-[#D4AF37] rounded hover:bg-[#D4AF37] hover:text-black transition-all text-xs uppercase tracking-widest font-bold">
                        ← Volver
                    </button>
                </div>
            </div>

            {errorMsg && <div className="bg-red-900/50 text-red-200 p-3 rounded mb-4 text-center border border-red-800 animate-pulse">{errorMsg}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* ----------------------------------------------------- */}
                {/* COLUMNA IZQUIERDA: FORMULARIO                         */}
                {/* ----------------------------------------------------- */}
                <div className={`lg:col-span-4 xl:col-span-3 p-6 rounded-xl border h-fit shadow-[0_0_30px_rgba(0,0,0,0.5)] relative transition-all duration-500 ${editingId ? 'bg-[#1a1200] border-[#D4AF37]' : 'bg-[#111] border-[#333]'}`}>
                    
                    <div className={`absolute top-0 left-0 w-1.5 h-full rounded-l ${editingId ? 'bg-[#D4AF37]' : 'bg-gray-600'}`}></div>
                    
                    <div className="flex justify-between items-center mb-6 pl-4">
                        <h3 className={`text-lg font-bold uppercase tracking-wider ${editingId ? 'text-[#D4AF37]' : 'text-white'}`}>
                            {editingId ? '✏️ Editando Familia' : '➕ Nueva Familia'}
                        </h3>
                        {editingId && (
                            <button onClick={resetForm} className="text-[10px] text-red-400 border border-red-900 px-3 py-1 rounded hover:bg-red-900/50 transition-colors uppercase tracking-widest">
                                Cancelar
                            </button>
                        )}
                    </div>
                    
                    <form onSubmit={handleSubmit} className="space-y-6 pl-2">
                        {/* 1. TITULAR Y TELÉFONO */}
<div className="grid grid-cols-1 gap-4">
    <div>
        <label className="block text-[#D4AF37] text-[10px] font-bold uppercase mb-2 tracking-widest">👤 Nombre del Titular</label>
        <input 
            type="text" placeholder="Ej: Familia Hernández" 
            className="w-full bg-[#050505] border border-[#333] text-white p-3 rounded focus:border-[#D4AF37] outline-none transition-colors text-sm" 
            value={repName} onChange={(e) => setRepName(e.target.value)} required 
        />
    </div>
    
</div>

                        {/* 2. ACOMPAÑANTES */}
                        <div className="bg-[#080808] p-4 rounded border border-[#333]">
                            <div className="flex justify-between items-center mb-3">
                                <label className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">👥 Acompañantes</label>
                                <button type="button" onClick={addMemberField} className="text-[10px] bg-[#D4AF37] text-black px-2 py-1 rounded font-bold hover:bg-white transition-colors uppercase">+ Añadir</button>
                            </div>
                            
                            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                                {members.map((m, i) => (
                                    <div key={i} className="flex gap-2 items-center group">
                                        <span className="text-[#444] text-xs font-mono">{i+1}.</span>
                                        <input 
                                            type="text" 
                                            placeholder="Nombre del invitado" 
                                            className="flex-1 bg-[#111] border border-[#333] text-gray-300 p-2 rounded text-xs outline-none focus:border-[#D4AF37] focus:bg-black transition-colors" 
                                            value={m} 
                                            onChange={(e) => updateMemberName(i, e.target.value)} 
                                        />
                                        <button type="button" onClick={() => removeMemberField(i)} className="text-red-900 hover:text-red-500 transition-colors p-1" title="Eliminar persona">
                                            ✖
                                        </button>
                                    </div>
                                ))}
                                {members.length === 0 && <p className="text-gray-700 text-xs text-center italic py-2">Solo asiste el titular</p>}
                            </div>
                            
                            <div className="mt-3 pt-2 border-t border-[#222] text-right">
                                <span className="text-xs text-gray-500 uppercase tracking-wider mr-2">Total Pax:</span>
                                <span className="text-[#D4AF37] font-bold text-lg">{1 + members.filter(m => m.trim() !== '').length}</span>
                            </div>
                        </div>

                        {/* 3. SELECTOR DE SILLAS */}
                        <SelectorDeSillas 
                            currentTableId={selectedTable}
                            currentSeats={selectedSeats}
                            currentFamilyId={editingId}
                            allFamilies={families}
                            onUpdate={(data) => {
                                setSelectedTable(data.tableId);
                                setSelectedSeats(data.seats);
                            }}
                        />

                        {/* 4. NOTAS */}
                        <div>
                            <label className="block text-gray-500 text-[10px] font-bold uppercase mb-2 tracking-widest">📝 Notas Internas</label>
                            <textarea 
                                placeholder="Alergias, restricciones, regalos..." 
                                className="w-full bg-[#050505] border border-[#333] text-white p-3 rounded focus:border-[#D4AF37] outline-none h-20 text-xs resize-none" 
                                value={notes} 
                                onChange={(e) => setNotes(e.target.value)} 
                            />
                        </div>

                        {/* 5. BOTÓN GUARDAR */}
                        <button type="submit" disabled={loading} className={`w-full font-bold py-4 rounded shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] transform active:scale-[0.98] transition-all uppercase tracking-widest text-xs ${editingId ? 'bg-gradient-to-r from-[#D4AF37] to-[#B38728] text-black' : 'bg-[#222] text-white border border-[#444] hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37]'}`}>
                            {editingId ? '💾 Guardar y Actualizar' : '💾 Registrar Familia'}
                        </button>
                    </form>
                </div>

                {/* ----------------------------------------------------- */}
                {/* COLUMNA DERECHA: TABLA DE DATOS                       */}
                {/* ----------------------------------------------------- */}
                <div className="lg:col-span-8 xl:col-span-9 bg-[#111] p-0 rounded-xl border border-[#222] shadow-2xl flex flex-col h-[850px] overflow-hidden">
                    
                    <div className="p-6 border-b border-[#222] bg-[#161616] flex justify-between items-center">
                        <h3 className="text-lg text-white font-bold font-serif">📋 Listado de Invitados ({families.length})</h3>
                        <div className="flex gap-4 text-[10px] uppercase font-bold text-gray-500">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Pase activo</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-600"></span> Pendiente</span>
                        </div>
                    </div>

                    <div className="overflow-x-auto flex-1 custom-scrollbar bg-[#0a0a0a]">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-[#1a1a1a] z-10 shadow-lg">
                                <tr className="text-[#D4AF37] text-[10px] uppercase tracking-[0.2em]">
                                    <th className="p-5 font-bold">Familia / Contacto</th>
                                    <th className="p-5 w-1/3">Estado del pase</th>
                                    <th className="p-5 text-center">Pax</th>
                                    <th className="p-5 text-center">Ubicación</th>
                                    <th className="p-5 text-right">Controles</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#222] text-sm text-gray-300">
                                {families.map((f) => {
                                    const totalPersonas = 1 + (f.members ? f.members.length : 0);
                                    const isConfirmed = f.status === 'confirmed' || f.confirmed === true;
                                    let tableNum = null;
                                    if (f.tableId) {
                                        tableNum = typeof f.tableId === 'object' ? f.tableId.number : f.tableId;
                                    }

                                    return (
                                        <tr key={f._id} className="hover:bg-[#151515] transition group">
                                            {/* NOMBRE Y CONTACTO */}
                                    <td className="p-5 align-top">
                                        <div className="font-bold text-white text-base font-serif mb-1">{f.name}</div>
                                        
                                        {/* Solo mostramos el teléfono (si existe) */}
                                        {f.phone && <div className="text-xs text-green-500 mb-1 font-mono">📞 {f.phone}</div>}
                                        
                                        {/* Notas (si existen) */}
                                        {f.notes && <div className="text-[10px] text-yellow-600 bg-yellow-900/10 px-2 py-1 rounded inline-block border border-yellow-900/30">📝 {f.notes}</div>}
                                    </td>
                                            
                                            {/* ESTADO */}
                                            <td className="p-5 align-top">
                                                {isConfirmed ? (
                                                    <div className="bg-[#0a1a0a] border border-green-900/30 rounded-lg p-3">
                                                        <p className="text-[10px] text-green-500 font-bold mb-2 uppercase tracking-widest">✅ Asisten:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            <span className="px-2 py-1 bg-green-900/20 text-green-400 rounded text-xs border border-green-900/50">👑 {f.name}</span>
                                                            {f.members && f.members.map((m, i) => (
                                                                <span key={`conf-${i}`} className="px-2 py-1 bg-green-900/20 text-gray-300 rounded text-xs border border-green-900/30">✓ {m}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="bg-[#1a1500] border border-yellow-900/30 rounded-lg p-3 opacity-70">
                                                        <p className="text-[10px] text-yellow-600 font-bold mb-1 uppercase tracking-widest">⏳ Pendiente</p>
                                                        <div className="text-gray-600 italic text-xs">Esperando activación del pase...</div>
                                                    </div>
                                                )}

                                                {/* MOSTRAR QUIENES CANCELARON */}
                                                {f.declined && f.declined.length > 0 && (
                                                    <div className="mt-2 pl-2 border-l-2 border-red-900/50">
                                                        <p className="text-[9px] text-red-500/70 font-bold uppercase mb-1">Cancelaron:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {f.declined.map((m, i) => (
                                                                <span key={`dec-${i}`} className="text-[10px] text-red-800 line-through">{m}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            {/* CANTIDAD */}
                                            <td className="p-5 text-center align-top pt-8">
                                                <span className="bg-[#222] text-white px-3 py-1 rounded-full text-xs font-bold border border-[#444] shadow-inner">{totalPersonas}</span>
                                            </td>

                                            {/* MESA Y SILLAS */}
                                            <td className="p-5 text-center align-top">
                                                {tableNum ? (
                                                    <div className="flex flex-col items-center gap-2">
                                                        <span className="bg-[#D4AF37] text-black px-3 py-1 rounded text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-yellow-900/20">
                                                            Mesa {tableNum}
                                                        </span>
                                                        {f.seats && f.seats.length > 0 ? (
                                                            <div className="flex flex-wrap justify-center gap-1 max-w-[120px]">
                                                                {f.seats.map(Number).sort((a,b)=>a-b).map(s => (
                                                                    <span key={s} className="w-6 h-6 rounded-full bg-[#222] border border-[#444] text-gray-400 text-[10px] font-bold flex items-center justify-center">
                                                                        {s}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-[9px] text-red-500 font-bold">Sin sillas</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-700 text-xs italic">--</span>
                                                )}
                                            </td>

                                            {/* BOTONES DE ACCIÓN - MODIFICADO CON WHATSAPP */}
<td className="p-5 text-right align-top pt-6">
    <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
        
        {/* 🔥 NUEVO BOTÓN WHATSAPP 🔥 */}
        <button 
            onClick={() => sendWhatsApp(f)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-green-600 text-green-500 hover:bg-green-600 hover:text-white transition-all shadow-[0_0_10px_rgba(34,197,94,0.2)]"
            title="Enviar Invitación por WhatsApp"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        </button>

        {/* Botón para activar o pausar el pase */}
        <button 
            onClick={() => handleToggleConfirm(f)} 
            className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${isConfirmed ? 'border-green-800 text-green-600 hover:bg-red-900 hover:text-red-500 hover:border-red-500' : 'border-gray-700 text-gray-600 hover:bg-green-900 hover:text-green-400 hover:border-green-400'}`}
        >
            {isConfirmed ? '✔' : '⚡'}
        </button>

        {/* Editar */}
        <button onClick={() => handleEdit(f)} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-700 text-gray-400 hover:border-[#D4AF37] hover:text-[#D4AF37]">
            ✏️
        </button>
        
        {/* Eliminar */}
        <button onClick={() => handleDelete(f._id, f.name)} className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-700 text-gray-400 hover:border-red-600 hover:text-red-500">
            🗑️
        </button>
    </div>
</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {families.length === 0 && (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-600">
                            <span className="text-4xl mb-4">📭</span>
                            <p>No hay invitados registrados aún.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FamiliesManager;