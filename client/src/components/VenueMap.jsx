import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Agregamos isInteractive para saber si debe tener estilos de botón o estáticos
const getStyles = (isDark, isInteractive) => ({
    container: isDark ? "bg-[#0a0a0a] border-white/5" : "bg-white border-[#D4AF37]/20 shadow-2xl",
    textPrimary: isDark ? "text-white" : "text-[#2A2A2A]",
    textSecondary: isDark ? "text-[#BF953F]" : "text-[#B8860B]",
    
    // Asientos (Se eliminan los cursores y hovers si no es interactivo)
    seatMy: `bg-gradient-to-tr from-[#BF953F] to-[#FCF6BA] text-black font-extrabold ring-2 ring-white/30 shadow-[0_0_15px_rgba(191,149,63,0.6)] z-20 ${isInteractive ? 'cursor-pointer' : ''}`,
    seatOther: isDark 
        ? `bg-neutral-900 text-neutral-500 border border-neutral-700 shadow-inner ${isInteractive ? 'cursor-pointer hover:border-neutral-500 hover:text-neutral-300' : ''}` 
        : `bg-neutral-50 text-neutral-400 border border-neutral-200 shadow-inner ${isInteractive ? 'cursor-pointer hover:border-[#D4AF37] hover:text-[#B8860B]' : ''}`,
    
    // Mesa Central
    tableCenter: isDark 
        ? "bg-gradient-to-br from-[#111] to-black border border-[#BF953F]/40 shadow-[inset_0_0_20px_rgba(191,149,63,0.1)]" 
        : "bg-gradient-to-br from-[#F9F7F2] to-white border border-[#D4AF37]/50 shadow-[inset_0_0_20px_rgba(212,175,55,0.1)]",
        
    // Anillo guía (Plano)
    guideRing: isDark ? "border-neutral-800" : "border-[#D4AF37]/10"
});

const VenueMap = ({ tableId, capacity = 10, assignedSeats = [], onToggleSeat, isDark }) => {
    // Si recibe la función onToggleSeat (Admin), es interactivo. Si no (Invitados), es estático.
    const isInteractive = typeof onToggleSeat === 'function';
    const styles = getStyles(isDark, isInteractive);
    const isPending = !tableId || String(tableId).toLowerCase() === 'gral';

    // Ajuste matemático dinámico
    const radius = 105; 
    const containerSize = 320; 
    
    // 🔥 SOLUCIÓN: Calculamos dinámicamente cuántas sillas dibujar en total
    const maxAssignedSeat = assignedSeats.length > 0 ? Math.max(...assignedSeats.map(Number)) : 0;
    const totalSeatsToRender = Math.max(capacity, maxAssignedSeat);

    // Inteligencia UI: Si hay muchas sillas, las hacemos un poco más pequeñas para que no se encimen
    const isCrowded = totalSeatsToRender > 12;
    const seatSizeClass = isCrowded ? "w-7 h-7 text-[9px]" : "w-10 h-10 text-[11px]";

    const handleSeatClick = (seatNum) => {
        if (isInteractive) {
            onToggleSeat(tableId, seatNum);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-sm mx-auto mt-6 mb-4"
        >
            {/* Encabezado Elegante */}
            <div className="text-center mb-5 flex flex-col items-center justify-center">
                <span className={`text-[10px] font-bold tracking-[0.4em] uppercase opacity-80 ${styles.textSecondary}`}>
                    Ubicación en Salón
                </span>
                <div className={`h-px w-12 mt-2 opacity-50 ${isDark ? 'bg-[#BF953F]' : 'bg-[#B8860B]'}`}></div>
            </div>

            <div className={`relative w-full rounded-[2rem] border p-6 flex items-center justify-center transition-colors duration-500 overflow-hidden ${styles.container}`}>
                
                {/* Textura sutil de fondo */}
                <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none"></div>

                <AnimatePresence mode="wait">
                    {isPending ? (
                        // ESTADO: MESA SIN ASIGNAR (Esqueleto Elegante)
                        <motion.div 
                            key="pending"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="h-[250px] flex flex-col items-center justify-center opacity-40"
                        >
                            <div className={`w-24 h-24 rounded-full border-2 border-dashed flex items-center justify-center ${styles.guideRing} animate-[spin_20s_linear_infinite]`}>
                                <div className={`w-12 h-12 rounded-full border ${styles.guideRing}`}></div>
                            </div>
                            <p className="mt-4 text-xs tracking-widest uppercase font-mono">Entrada General</p>
                        </motion.div>
                    ) : (
                        // ESTADO: MESA ASIGNADA
                        <motion.div 
                            key="assigned"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative" 
                            style={{ width: `${containerSize}px`, height: `${containerSize}px` }}
                        >
                            {/* Anillo guía (Estilo arquitectónico) */}
                            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-50 ${styles.guideRing}`} 
                                 style={{ width: `${radius * 2}px`, height: `${radius * 2}px` }}>
                            </div>
                            
                            {/* Mesa central */}
                            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85px] h-[85px] rounded-full flex flex-col items-center justify-center z-10 transition-colors duration-500 ${styles.tableCenter}`}>
                                <span className={`text-[12px] font-bold ${styles.textPrimary}`}>Mesa</span>
                                <span className={`text-[16px] font-serif font-bold leading-none mt-1 ${styles.textSecondary}`}>{tableId}</span>
                                <span className={`text-[8px] uppercase tracking-widest opacity-40 mt-1 ${styles.textPrimary}`}>{capacity} Pax</span>
                            </div>

                            {/* Asientos */}
                            {Array.from({ length: totalSeatsToRender }, (_, i) => i + 1).map((seatNum, index) => {
                                const isMySeat = assignedSeats.includes(seatNum);
                                
                                // 🔥 SOLUCIÓN: Usamos totalSeatsToRender para que el círculo se cierre perfecto sea el número que sea
                                const angle = (index / totalSeatsToRender) * (2 * Math.PI) - (Math.PI / 2);
                                const x = Math.cos(angle) * radius;
                                const y = Math.sin(angle) * radius;

                                // Renderizamos un <motion.button> si es para el admin, o un simple <div> estático si es para el invitado
                                const SeatElement = isInteractive ? motion.button : "div";
                                
                                // Propiedades de animación exclusivas para cuando es interactivo (modo Admin)
                                const animationProps = isInteractive ? {
                                    whileHover: { scale: 1.15, zIndex: 30 },
                                    whileTap: { scale: 0.9 },
                                    transition: { type: "spring", stiffness: 400, damping: 17 }
                                } : {};

                                return (
                                    <SeatElement
                                        key={`seat-${tableId}-${seatNum}`}
                                        onClick={isInteractive ? () => handleSeatClick(seatNum) : undefined}
                                        {...animationProps}
                                        style={{
                                            position: 'absolute',
                                            top: `calc(50% + ${y}px)`,
                                            left: `calc(50% + ${x}px)`,
                                            transform: 'translate(-50%, -50%)'
                                        }}
                                        className={`rounded-full flex items-center justify-center transition-colors duration-300 ${seatSizeClass} ${isMySeat ? styles.seatMy : styles.seatOther}`}
                                        title={isMySeat ? "Tu asiento" : `Asiento ${seatNum}`}
                                    >
                                        {seatNum}
                                        
                                        {/* Pequeño destello si es el asiento del usuario */}
                                        {isMySeat && (
                                            <span className="absolute -top-1 -right-1 flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                                            </span>
                                        )}
                                    </SeatElement>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default VenueMap;