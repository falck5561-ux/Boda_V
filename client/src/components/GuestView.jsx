import React, { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react'; 
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import VenueMap from './VenueMap'; 
import { toPng } from 'html-to-image'; 

const MySwal = withReactContent(Swal);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const MAX_CHARS = 200; 
const BLACK_TEXTURE = "bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')]";
const PAPER_TEXTURE = "bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]"; 

const getStyles = (isDark) => ({
    wrapper: isDark ? `bg-neutral-900 ${BLACK_TEXTURE}` : `bg-[#F9F7F2] ${PAPER_TEXTURE}`,
    card: isDark ? "bg-neutral-900 border-yellow-600/50" : "bg-white border-[#D4AF37]/40 shadow-xl",
    title: isDark ? "text-white" : "text-[#2A2A2A]",
    subtitle: isDark ? "text-yellow-500" : "text-[#B8860B]", 
    text: isDark ? "text-gray-400" : "text-gray-600",
    divider: isDark ? "from-yellow-700 via-yellow-400 to-yellow-700" : "from-[#B8860B] via-[#D4AF37] to-[#B8860B]",
    inputSection: isDark ? "bg-neutral-800/30 border-neutral-700/50" : "bg-[#F5F5F0] border-[#E5E5E5]",
    listItem: isDark ? "bg-neutral-800/80 border-yellow-500/50" : "bg-white border-[#D4AF37]/30 shadow-sm",
    checkboxItem: (checked) => {
        if (isDark) return checked ? 'bg-neutral-800 border-transparent' : 'bg-red-900/10 border-red-900/30';
        return checked ? 'bg-white border-gray-200' : 'bg-red-50 border-red-200';
    },
    inputText: isDark 
        ? "bg-black border-gray-600 text-white focus:border-yellow-500 placeholder-gray-500"
        : "bg-white border-gray-300 text-gray-800 focus:border-[#B8860B] placeholder-gray-400 shadow-sm",
    confirmButton: isDark 
        ? "bg-yellow-500 hover:bg-yellow-400 text-black" 
        : "bg-gradient-to-r from-[#B8860B] to-[#D4AF37] hover:brightness-110 text-white shadow-md",
    actionButton: isDark
        ? "bg-neutral-800 border border-yellow-600/50 hover:bg-yellow-600/20 text-yellow-500 disabled:opacity-50"
        : "bg-white border border-[#B8860B] hover:bg-[#B8860B]/10 text-[#B8860B] disabled:opacity-50",
    giftSection: isDark ? "bg-neutral-800/50 border-yellow-600/30" : "bg-[#FFF] border-[#D4AF37]/20 shadow-md",
    giftText: isDark ? "text-gray-400" : "text-gray-600",
    clabeBox: isDark ? "bg-black/40 border-gray-700" : "bg-gray-200 border-gray-200",
    clabeInner: isDark ? "bg-black border-gray-800" : "bg-white border-gray-200",
    copyButton: isDark 
        ? "bg-neutral-800 hover:bg-yellow-600 text-gray-300 hover:text-black"
        : "bg-gray-50 border border-gray-300 hover:bg-white hover:border-[#D4AF37] hover:text-[#B8860B] text-gray-600 shadow-sm transition-all"
});

const GuestView = ({ guestData, onLogout }) => {
  const [isDark] = useState(() => {
    if (typeof window !== "undefined") {
        const saved = localStorage.getItem('weddingTheme');
        return saved !== null ? JSON.parse(saved) : false; 
    }
    return false;
  });

  const styles = getStyles(isDark);
  
  const currentSeats = guestData.asientos || guestData.seats || [];
  
  const [membersList, setMembersList] = useState(() => (guestData.integrantes || []).map((member) => ({
      name: typeof member === 'object' ? member.name : member
  })));

  const [loadingAction, setLoadingAction] = useState(false);
  const [guestbookName, setGuestbookName] = useState('');
  const [guestbookInput, setGuestbookInput] = useState('');
  const [hasSignedBook, setHasSignedBook] = useState(false); 
  const [finalMessage, setFinalMessage] = useState(null); 
  
  let nombreMesa = "Gral";
  let cupoMesa = 10; 
  if (guestData.tableId) {
      if (typeof guestData.tableId === 'object') {
          nombreMesa = guestData.tableId.number || guestData.tableId.id || String(guestData.tableId.label).replace(/\D/g, '') || "Gral";
          cupoMesa = parseInt(guestData.tableId.capacity || guestData.tableId.cupo || 10, 10);
      } else {
          nombreMesa = String(guestData.tableId).replace(/\D/g, '');
          cupoMesa = parseInt(guestData.tableCapacity || guestData.tableCupo || guestData.cupo || 10, 10);
      }
  } else if (guestData.mesa) {
      nombreMesa = String(guestData.mesa).replace(/\D/g, '');
      cupoMesa = parseInt(guestData.tableCapacity || guestData.tableCupo || guestData.cupo || 10, 10);
  }

  const paxCount = 1 + membersList.length;
  const qrData = guestData.accessCode || JSON.stringify({ id: guestData._id, fam: guestData.familia });
  
  const displayPassword = guestData.accessCode || 'INVITADO';
  const asientosVisibles = [...currentSeats].sort((a, b) => a - b).slice(0, paxCount);
  useEffect(() => {
      setMembersList((guestData.integrantes || []).map((member) => ({
          name: typeof member === 'object' ? member.name : member
      })));
  }, [guestData.integrantes]);
  useEffect(() => {
    if (guestData.guestbook && typeof guestData.guestbook === 'string' && guestData.guestbook.length > 0) {
        setHasSignedBook(true);
        setFinalMessage({ author: guestData.guestbookAuthor || guestData.familia, message: guestData.guestbook });
    }
  }, [guestData]);

  const handleDownload = async () => {
    MySwal.fire({ 
        title: 'Generando Pase...', 
        text: 'Incluyendo lista de invitados...', 
        allowOutsideClick: false, 
        didOpen: () => Swal.showLoading(),
        customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4' }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    const element = document.getElementById('ticket-capture');
    if (!element) { Swal.close(); return; }

    try {
        const dataUrl = await toPng(element, { cacheBust: true, backgroundColor: '#F9F7F2', pixelRatio: 2, style: { opacity: '1', visibility: 'visible' }});
        const link = document.createElement('a');
        link.download = `Pase_Boda_${guestData.familia.replace(/\s+/g, '_')}.png`;
        link.href = dataUrl;
        link.click();
        Swal.close();
        MySwal.fire({ 
            icon: 'success', 
            title: '¡Descarga Exitosa!', 
            text: 'Tu pase se ha guardado en tu galería.', 
            confirmButtonColor: '#D4AF37',
            customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4 text-sm' }
        });
    } catch {
        Swal.close();
        MySwal.fire({ 
            icon: 'error', 
            title: 'Error', 
            text: 'Intenta tomar captura de pantalla.',
            customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4' }
        });
    }
  };
  
  const handleSendGuestbook = async () => {
    if (!guestbookInput.trim() || !guestbookName.trim()) {
        return MySwal.fire({ 
            icon: 'warning', 
            title: 'Faltan datos', 
            text: 'Escribe tu nombre y mensaje.',
            customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4' }
        });
    }
    setLoadingAction(true);
    const messageObj = { author: guestbookName, message: guestbookInput };
    try {
        const res = await fetch(`${API_URL}/api/families/guestbook`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ familyId: guestData._id, message: guestbookInput, author: guestbookName })
        });
        const data = await res.json();
        setLoadingAction(false);
        if(data.success){
            setFinalMessage(messageObj); setHasSignedBook(true);
            MySwal.fire({ icon: 'success', title: '¡Mensaje Guardado!', timer: 2000, showConfirmButton: false, customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4' } });
        } else throw new Error("Error del servidor");
    } catch {
        setLoadingAction(false);
        MySwal.fire({ icon: 'error', title: 'Error', text: 'No se pudo guardar el mensaje.', customClass: { popup: 'w-[85%] max-w-sm rounded-2xl p-4' } });
    }
  };

  return (
    <div translate="no" className={`min-h-screen relative z-0 w-full overflow-x-hidden flex flex-col items-center justify-center p-4 animate-fade-in pb-20 transition-colors duration-700 ${styles.wrapper}`}>
      
      {/* ================= INICIO DEL TICKET PARA DESCARGAR ================= */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', overflow: 'hidden', zIndex: -1000, pointerEvents: 'none' }}>
          <div id="ticket-capture" style={{ width: '500px', opacity: 0, backgroundColor: '#F9F7F2', padding: '40px', border: '15px solid #D4AF37', fontFamily: 'serif', textAlign: 'center', color: '#1a1a1a' }}>
                  
                  {/* Encabezado */}
                  <div style={{ paddingBottom: '15px', marginBottom: '15px' }}>
                     <p style={{ fontSize: '14px', letterSpacing: '4px', textTransform: 'uppercase', color: '#666', marginBottom: '5px' }}>ENLACE MATRIMONIAL</p>
                     <h1 style={{ fontSize: '38px', margin: '5px 0', color: '#B8860B', fontWeight: 'bold' }}>SOFÍA & MATEO</h1>
                     <p style={{ fontSize: '14px', color: '#555', fontStyle: 'italic', marginBottom: '15px' }}>18 de julio de 2026 • Campeche</p>
                     
                     {/* Hora de Entrada */}
                     <div style={{ display: 'inline-block', backgroundColor: '#B8860B', color: '#FFF', padding: '6px 18px', borderRadius: '25px', fontSize: '13px', fontWeight: 'bold', letterSpacing: '1.5px', textTransform: 'uppercase', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                        Recepción: 19:00 Hrs
                     </div>
                  </div>

                  {/* Frase Lindo / Agradecimiento */}
                  <p style={{ fontSize: '15px', color: '#4a4a4a', fontStyle: 'italic', padding: '0 25px', marginBottom: '15px', lineHeight: '1.5' }}>
                      "Nos hace inmensamente felices compartir este momento tan especial y crear recuerdos inolvidables junto a ustedes."
                  </p>

                  <div style={{ width: '100%', height: '2px', backgroundColor: '#D4AF37', margin: '15px 0' }}></div>
                  
                  <div style={{ margin: '15px 0' }}>
                      <p style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '3px', color: '#D4AF37', marginBottom: '5px', fontWeight: 'bold' }}>INVITACIÓN PERSONAL</p>
                      <h2 style={{ fontSize: '32px', margin: '0 0 5px 0', color: '#000', fontWeight: 'bold' }}>{guestData.familia}</h2>
                  </div>
                  
                  {/* Lista de Invitados */}
                  <div style={{ backgroundColor: '#fff', border: '1px solid #e5e5e5', borderRadius: '8px', padding: '15px', margin: '15px 20px', textAlign: 'left' }}>
                      
                      {/* Los que SÍ asisten */}
                      <p style={{ fontSize: '11px', color: '#B8860B', textTransform: 'uppercase', borderBottom: '1px solid #eee', paddingBottom: '5px', marginBottom: '8px', fontWeight: 'bold' }}>
                          INVITADOS INCLUIDOS ({paxCount}):
                      </p>
                      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                          <li style={{ fontSize: '14px', marginBottom: '4px', fontWeight: 'bold', color: '#333' }}>• {guestData.familia} (Titular)</li>
                          {membersList.map((m, i) => (
                              <li key={`conf-${i}`} style={{ fontSize: '14px', marginBottom: '4px', color: '#555' }}>• {m.name}</li>
                          ))}
                      </ul>

                  </div>
                  
                  <div style={{ background: '#fff', padding: '10px', display: 'inline-block', border: '1px solid #ddd', borderRadius: '10px', marginTop: '10px' }}>
                      <QRCodeCanvas value={qrData} size={180} level="H" bgColor="#FFFFFF" fgColor="#000000" includeMargin={true} />
                  </div>
                  
                  <div style={{ width: '100%', height: '2px', backgroundColor: '#D4AF37', margin: '20px 0' }}></div>
                  
                  {/* Footer Mesa y Clave */}
                  <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', backgroundColor: '#f0e6d2', padding: '15px', borderRadius: '8px' }}>
                      <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', marginBottom: '2px' }}>MESA</p>
                          <strong style={{ fontSize: '24px', color: '#B8860B' }}>{nombreMesa !== "Gral" ? nombreMesa : 'Gral'}</strong>
                      </div>
                      <div style={{ width: '1px', height: '40px', backgroundColor: '#D4AF37' }}></div>
                      <div style={{ textAlign: 'center' }}>
                          <p style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', marginBottom: '2px' }}>CLAVE DE ACCESO</p>
                          <strong style={{ fontSize: '24px', color: '#000', letterSpacing: '2px' }}>{displayPassword}</strong>
                      </div>
                  </div>
          </div>
      </div>
      {/* ================= FIN DEL TICKET PARA DESCARGAR ================= */}

      <div className={`border rounded-2xl shadow-2xl max-w-md w-full overflow-hidden relative mt-10 transition-colors duration-500 z-10 ${styles.card}`}>
        
        <button 
            onClick={onLogout} 
            title="Cerrar Sesión" 
            className="absolute top-4 right-4 z-20 bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white text-red-500 p-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center backdrop-blur-sm"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
        </button>

        <div className={`h-2 bg-gradient-to-r ${styles.divider}`}></div>
        
        <div className="p-6 text-center mt-2">
          <p className={`tracking-[0.3em] text-xs font-bold mb-2 ${styles.subtitle}`}>BODASYNC · SOFÍA & MATEO</p>
          <h1 className={`text-3xl font-serif mb-4 ${styles.title}`}>{guestData.familia}</h1>

          <div className="animate-fade-in mb-8">
               <p className={`text-[10px] font-black uppercase tracking-[0.35em] mb-4 ${styles.subtitle}`}>Tu pase digital está listo</p>
               <div className="bg-white p-3 rounded-lg inline-block shadow-lg mb-2"><QRCodeCanvas value={qrData} size={150} level="M" /></div>
               
               <p className={`text-xs mt-2 mb-4 ${styles.text}`}>Accesos incluidos: {paxCount}</p>
               
               <button onClick={handleDownload} className="bg-[#D4AF37] text-white text-xs px-6 py-3 rounded-full font-bold shadow-lg hover:bg-[#b8860b] hover:scale-105 transition-transform mb-6 flex items-center justify-center gap-2 mx-auto">
                 <span>📸</span> DESCARGAR PASE (IMAGEN)
               </button>
               <div className={`p-5 rounded-2xl border text-left relative overflow-hidden ${styles.giftSection} mb-6`}>
                  <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-yellow-500/10 blur-2xl"></div>
                  <h3 className={`font-serif text-lg mb-3 relative z-10 flex items-center gap-2 ${styles.subtitle}`}>🎁 <span className="border-b border-yellow-600/50 pb-1">Detalles de regalo</span></h3>
                  <p className={`text-xs mb-4 relative z-10 leading-relaxed ${styles.giftText}`}>Su presencia es el mejor regalo. La pareja podrá agregar aquí una mesa de regalos o información para lluvia de sobres.</p>
                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 relative z-10`}>
                      <div className={`p-4 rounded-xl border ${styles.clabeInner}`}>
                          <p className="text-xl mb-2">🛍️</p>
                          <p className={`text-xs font-bold ${styles.title}`}>Mesa de regalos</p>
                          <p className="text-[10px] text-gray-500 mt-1">Información configurable</p>
                      </div>
                      <div className={`p-4 rounded-xl border ${styles.clabeInner}`}>
                          <p className="text-xl mb-2">✉️</p>
                          <p className={`text-xs font-bold ${styles.title}`}>Lluvia de sobres</p>
                          <p className="text-[10px] text-gray-500 mt-1">Sin datos bancarios reales</p>
                      </div>
                  </div>
               </div>

               <div className={`relative overflow-hidden transition-all duration-700 rounded-xl border mb-6 ${styles.inputSection} ${hasSignedBook ? 'min-h-[160px]' : 'min-h-[280px]'}`}>
                   <div className={`absolute w-full h-full p-5 top-0 left-0 transition-all duration-700 transform ${hasSignedBook ? '-translate-x-full opacity-0 pointer-events-none' : 'translate-x-0 opacity-100 relative'}`}>
                       <h3 className={`font-serif text-lg mb-2 flex items-center gap-2 ${styles.subtitle}`}>📖 <span className="border-b border-yellow-600/50 pb-1">Libro de Deseos</span></h3>
                       <p className={`text-xs mb-3 ${styles.text}`}>Déjanos un mensaje para recordar este día.</p>
                       <input type="text" placeholder="Nombre / Familia que escribe" value={guestbookName} onChange={(e) => setGuestbookName(e.target.value)} className={`w-full p-2 rounded text-sm mb-2 ${styles.inputText}`} />
                       <div className="relative">
                           <textarea rows="3" placeholder="Escribe tus buenos deseos aquí..." maxLength={MAX_CHARS} value={guestbookInput} onChange={(e) => setGuestbookInput(e.target.value)} className={`w-full p-2 rounded text-sm mb-1 ${styles.inputText}`} />
                           <div className={`text-[10px] text-right mb-2 ${guestbookInput.length >= MAX_CHARS ? 'text-red-500 font-bold' : 'opacity-60 text-gray-500'}`}>{guestbookInput.length} / {MAX_CHARS}</div>
                       </div>
                       <button onClick={handleSendGuestbook} disabled={loadingAction} className={`w-full py-2 rounded text-xs font-bold uppercase tracking-widest transition-all ${styles.actionButton}`}>
                           {loadingAction ? 'Guardando...' : 'FIRMAR LIBRO'}
                       </button>
                   </div>
                   <div className={`absolute w-full h-full p-5 top-0 left-0 flex flex-col justify-center items-center text-center transition-all duration-700 transform ${hasSignedBook ? 'translate-x-0 opacity-100 relative' : 'translate-x-full opacity-0 pointer-events-none absolute'}`}>
                       <div className="text-3xl mb-1 animate-bounce">💌</div>
                       <h3 className={`font-serif text-lg font-bold mb-1 ${styles.title}`}>¡Mensaje Enviado!</h3>
                       <div className={`w-full p-4 mt-2 rounded-lg border relative shadow-md ${isDark ? 'bg-black/40 border-gray-700' : 'bg-white border-gray-100'}`}>
                           <div className="absolute -top-3 -left-1 text-4xl text-yellow-500 opacity-30 font-serif">“</div>
                           <p className={`italic font-serif text-sm px-2 break-words ${styles.title}`}>{finalMessage?.message}</p>
                           <div className="absolute -bottom-4 -right-1 text-4xl text-yellow-500 opacity-30 font-serif rotate-180">“</div>
                           <p className={`text-[10px] mt-3 font-bold uppercase tracking-widest text-right ${styles.subtitle}`}>— {finalMessage?.author}</p>
                       </div>
                   </div>
               </div>
            </div>
          
          <VenueMap tableId={nombreMesa} capacity={cupoMesa} assignedSeats={asientosVisibles} isDark={isDark} />
          
          {/* ================= MAPA INTERACTIVO REFINADO ================= */}
<div className={`mt-8 mb-8 rounded-2xl overflow-hidden border shadow-xl relative transition-all duration-300 ${isDark ? 'border-neutral-800 bg-neutral-900' : 'border-[#D4AF37]/30 bg-white'}`}>
    
    {/* Encabezado */}
    <div className={`px-5 py-4 border-b ${isDark ? 'border-neutral-800' : 'border-[#D4AF37]/10'}`}>
        <p className={`text-[11px] font-black uppercase tracking-[0.3em] text-center ${styles?.subtitle || 'text-[#B8860B]'}`}>
            ¿Cómo llegar?
        </p>
    </div>

    {/* Contenedor del Mapa */}
    <div className="relative w-full h-72 flex items-center justify-center bg-neutral-200 overflow-hidden">
        
        {/* Mapa Fondo con Filtro Suave */}
        <iframe 
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3744.175133604085!2d-90.5379653240217!3d19.82269992921509!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x85f8339b61d56353%3A0x1b70d4400e238914!2sHoliday%20Inn%20Campeche!5e0!3m2!1ses-419!2smx!4v1718360000000"
            className="absolute inset-0 w-full h-full grayscale-[40%] contrast-[1.1] opacity-80"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            title="Mapa"
        ></iframe>

        {/* Overlay para Abrir en Maps (Botón Flotante) */}
        <a 
            href="https://www.google.com/maps/search/?api=1&query=Holiday+Inn+Campeche&query_place_id=ChIJA2Mrc_wz-IURww8JtjFaToQ" 
            target="_blank" 
            rel="noreferrer" 
            className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-5 pointer-events-none"
        >
            <div className="pointer-events-auto bg-black/70 backdrop-blur-md px-6 py-2.5 rounded-full border border-white/20 text-white text-[9px] font-bold uppercase tracking-widest hover:bg-[#D4AF37] hover:border-[#D4AF37] transition-all duration-300 shadow-lg">
                Abrir en Google Maps
            </div>
        </a>

        {/* Pin Interactivo Elegante */}
        <button 
            onClick={(e) => {
                e.preventDefault();
                MySwal.fire({
                    // Limpiamos los estilos por defecto de Swal para un control total
                    customClass: {
                        popup: 'rounded-[1.5rem] p-0 bg-white shadow-2xl border-0 overflow-hidden w-11/12 max-w-md',
                        htmlContainer: 'm-0',
                        confirmButton: 'bg-[#B8860B] text-white px-10 py-3 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-md hover:bg-[#996515] transition-colors mb-6',
                        title: 'hidden' // Ocultamos el título nativo para construirlo en HTML
                    },
                    buttonsStyling: false, // Desactiva estilos por defecto de botones
                    // HTML Personalizado: Evita la deformación de la imagen y añade elegancia
                    html: `
                        <div class="relative w-full h-56">
                            <img src="/photos/mapa.jpg" class="w-full h-full object-cover" alt="Holiday Inn Campeche" />
                            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                            <div class="absolute bottom-4 left-0 right-0 px-4 text-center">
                                <p class="text-white/80 text-[10px] uppercase tracking-widest mb-1 font-semibold">Recepción</p>
                                <h3 class="text-white font-serif text-3xl tracking-wide drop-shadow-md">Holiday Inn</h3>
                            </div>
                        </div>
                        <div class="pt-6 pb-2 px-6 flex flex-col items-center gap-3">
                            <p class="text-gray-600 font-sans text-sm text-center leading-relaxed">
                                Nos emociona mucho compartir este momento tan especial contigo. Celebremos juntos en una noche inolvidable.
                            </p>
                            <div class="h-px w-12 bg-[#D4AF37]/50 my-2"></div>
                            <p class="text-[10px] uppercase tracking-[0.2em] text-[#B8860B] font-bold">Campeche, México</p>
                        </div>
                    `,
                    confirmButtonText: 'CERRAR',
                    backdrop: `rgba(0,0,0,0.7) backdrop-blur-sm`
                });
            }}
            className="relative z-20 flex flex-col items-center group cursor-pointer hover:-translate-y-1 transition-transform duration-300"
        >
            {/* Nuevo Pin SVG con onda dorada */}
            <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-[#D4AF37] rounded-full animate-ping opacity-50 duration-1000"></div>
                <div className="relative w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl border border-[#D4AF37]/30">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-[#B8860B]" viewBox="0 0 24 24" fill="currentColor">
                        <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                </div>
            </div>
            
            {/* Etiqueta Minimalista (En lugar del "Tócame" o "Ver Foto") */}
            <span className="mt-3 bg-white/95 backdrop-blur px-4 py-1.5 rounded-full text-black/80 text-[8px] font-bold uppercase tracking-[0.2em] shadow-sm border border-gray-100 group-hover:bg-[#D4AF37] group-hover:text-white group-hover:border-[#D4AF37] transition-all duration-300">
                Ver Detalles
            </span>
        </button>
    </div>

    {/* Footer Dirección */}
    <div className={`p-5 text-center ${isDark ? 'bg-neutral-800' : 'bg-[#F9F7F2]'}`}>
        <p className={`text-[12px] italic font-serif text-gray-500`}>
            Av. Resurgimiento 127, Col. Del Prado, Campeche.
        </p>
    </div>
</div>
        </div>
      </div>
    </div>
  );
};

export default GuestView;