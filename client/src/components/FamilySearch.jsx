import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

// --- CONFIGURACIÓN SWEET ALERT ---
const MySwal = withReactContent(Swal);

// --- RECURSOS ---
const BLACK_TEXTURE = "bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')]";
const PAPER_TEXTURE = "bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]";

// --- ESTILOS DINÁMICOS ---
const getStyles = (isDark) => ({
  wrapper: isDark ? `bg-neutral-900 ${BLACK_TEXTURE}` : `bg-[#F9F7F2] ${PAPER_TEXTURE}`,
  title: isDark ? "text-yellow-500" : "text-[#B8860B]", 
  subtitle: isDark ? "text-gray-400" : "text-gray-600",
  backButton: isDark ? "text-gray-500 hover:text-white" : "text-gray-500 hover:text-[#B8860B]",
  loading: isDark ? "text-yellow-500" : "text-[#B8860B]",
  input: isDark
    ? "bg-neutral-800 border-yellow-600/50 text-white placeholder-gray-500 focus:ring-yellow-500"
    : "bg-white border-[#D4AF37]/50 text-gray-800 placeholder-gray-400 focus:ring-[#B8860B] shadow-sm",
  card: isDark
    ? "bg-neutral-800 border-gray-700 hover:border-yellow-500 hover:bg-neutral-750"
    : "bg-white border-[#D4AF37]/30 hover:border-[#B8860B] hover:bg-white shadow-sm", 
  cardText: isDark ? "text-white" : "text-[#2A2A2A]",
  cardSubText: isDark ? "text-gray-400" : "text-gray-500",
  cardArrow: isDark ? "text-yellow-700 group-hover:text-yellow-400" : "text-[#D4AF37]/60 group-hover:text-[#B8860B]"
});

const FamilySearch = ({ onSelectFamily, onBack }) => {
  const [busqueda, setBusqueda] = useState("");
  const [invitadosReales, setInvitadosReales] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. LEER EL TEMA GUARDADO
  const [isDark] = useState(() => {
    const saved = localStorage.getItem('weddingTheme');
    return saved !== null ? JSON.parse(saved) : false; 
  });
  
  const styles = getStyles(isDark);

  // 2. CONECTAR CON LA BASE DE DATOS
  useEffect(() => {
    // Usa COMILLAS INVERTIDAS (backticks) y la variable
    fetch(`${import.meta.env.VITE_API_URL}/api/families`)
      .then(res => {
        if (!res.ok) throw new Error('Error al conectar con el servidor');
        return res.json();
      })
      .then(data => {
        setInvitadosReales(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("No se pudo cargar la lista de invitados.");
        setLoading(false);
      });
  }, []);

  // 3. FILTRADO BLINDADO
  const resultados = invitadosReales.filter(invitado => {
    const nombre = invitado.name ? invitado.name.toLowerCase() : '';
    const busquedaNorm = busqueda.toLowerCase();

    if (nombre.includes('administrador')) return false;
    if (nombre.includes('admin ')) return false;
    if (nombre === 'admin') return false;
    if (invitado.accessCode === 'BODA-ADMIN') return false;

    return nombre.includes(busquedaNorm);
  });

  // =========================================================
  // 🔥 LÓGICA DE PROTECCIÓN CON CONTRASEÑA 🔥
  // =========================================================
  const handleProtectedSelect = async (invitado) => {
    
    // CASO A: TIENE CONTRASEÑA (YA REGISTRADO)
    if (invitado.hasPassword) {
        const { value: password } = await MySwal.fire({
            title: '🔒 Invitación Protegida',
            text: 'Esta invitación está protegida. Ingresa tu contraseña para ver el pase QR.',
            input: 'password',
            inputPlaceholder: 'Tu contraseña de seguridad',
            confirmButtonText: 'Acceder',
            confirmButtonColor: '#B8860B', // Dorado elegante
            showCancelButton: true,
            cancelButtonText: 'Cancelar',
            background: isDark ? '#1f2937' : '#fff',
            color: isDark ? '#fff' : '#333',
            inputAttributes: {
                autocapitalize: 'off',
                autocorrect: 'off'
            },
            preConfirm: (pass) => {
                if (!pass) Swal.showValidationMessage('Escribe tu contraseña')
            }
        });

        // Si cancela, no hacemos nada
        if (!password) return;

        // Intentamos LOGIN
        try {
            // Nota las comillas invertidas (backticks) y la variable dinámica
                const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    accessCode: invitado.accessCode, 
                    password: password 
                })
            });

            const data = await res.json();

            if (res.ok) {
                // ✅ CONTRASEÑA CORRECTA -> PASAMOS A LA VISTA
                const Toast = Swal.mixin({
                    toast: true, position: 'top-end', showConfirmButton: false, timer: 3000, timerProgressBar: true,
                    background: isDark ? '#1f2937' : '#fff', color: isDark ? '#fff' : '#333'
                });
                Toast.fire({ icon: 'success', title: 'Acceso concedido' });
                
                onSelectFamily(data); // <--- AQUÍ LE PASAMOS LA DATA COMPLETA AL PADRE
            } else {
                // ❌ ERROR
                MySwal.fire({
                    icon: 'error',
                    title: 'Acceso Denegado',
                    text: 'Contraseña incorrecta.',
                    background: isDark ? '#1f2937' : '#fff', color: isDark ? '#fff' : '#333',
                    confirmButtonColor: '#d33'
                });
            }
        } catch (error) {
            console.error(error);
            MySwal.fire({ icon: 'error', title: 'Error de conexión', text: 'Intenta de nuevo.' });
        }

    } 
    // CASO B: NO TIENE CONTRASEÑA (PRIMERA VEZ)
    else {
        // Hacemos login "sin password" para obtener los detalles completos (mesas, asientos, etc)
        try {
            // Usa COMILLAS INVERTIDAS (backticks) y la variable dinámica
                const res = await fetch(`${import.meta.env.VITE_API_URL}/api/families/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    accessCode: invitado.accessCode,
                    password: "" // Vacío porque es la primera vez
                })
            });
            const data = await res.json();
            
            if (res.ok) {
                onSelectFamily(data); // <--- PASAMOS DIRECTO
            } else {
                 MySwal.fire({ icon: 'error', title: 'Error', text: 'No se pudo cargar la invitación.' });
            }
        } catch (error) {
            console.error("Error cargando familia", error);
        }
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-start pt-20 p-4 animate-fade-in transition-colors duration-700 ${styles.wrapper}`}>
      <div className="w-full max-w-md">
        
        <button onClick={onBack} className={`mb-6 text-sm flex items-center gap-2 transition-colors ${styles.backButton}`}>
          <span>←</span> Volver al inicio
        </button>

        <h2 className={`text-3xl font-serif mb-2 text-center ${styles.title}`}>Bienvenido</h2>
        <p className={`text-center mb-8 text-sm ${styles.subtitle}`}>Busca tu invitación por apellido o familia.</p>

        <div className="relative">
          <input 
            type="text"
            placeholder="Ej. Hernández, Martínez..."
            className={`w-full p-4 pl-5 rounded-xl border outline-none focus:ring-2 text-lg mb-6 shadow-lg transition-all ${styles.input}`}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            autoFocus
          />
        </div>

        {loading && <div className={`text-center animate-pulse font-serif ${styles.loading}`}>Cargando lista de invitados...</div>}
        {error && <div className="text-center text-red-400 bg-red-900/20 p-2 rounded border border-red-900">{error}</div>}

        <div className="space-y-3">
          {!loading && !error && busqueda.length > 0 && resultados.map((invitado) => (
            <div 
              key={invitado._id} 
              onClick={() => handleProtectedSelect(invitado)} // <--- AQUÍ USAMOS LA NUEVA FUNCIÓN
              className={`p-4 rounded-lg border cursor-pointer transition-all transform hover:scale-[1.02] flex justify-between items-center group shadow-md ${styles.card}`}
            >
              <div>
                <h3 className={`text-xl font-serif capitalize transition-colors ${styles.cardText}`}>
                  {invitado.name}
                </h3>
                
                {/* 🔒 INDICADOR VISUAL SI TIENE CONTRASEÑA */}
                {invitado.hasPassword ? (
                    <div className="flex items-center gap-1 mt-1 text-xs text-yellow-600 font-bold uppercase tracking-wider">
                        <span>🔒</span> Protegido
                    </div>
                ) : (
                    <p className={`text-xs mt-1 ${styles.cardSubText}`}>
                        Toque para abrir
                    </p>
                )}
              </div>
              <div className={`text-2xl transition-transform group-hover:translate-x-1 ${styles.cardArrow}`}>→</div>
            </div>
          ))}

          {!loading && busqueda.length > 0 && resultados.length === 0 && (
            <div className="text-center py-8">
                <p className={styles.subtitle}>No encontramos esa familia.</p>
                <p className={`text-sm mt-1 opacity-70 ${styles.subtitle}`}>Intenta buscar solo por el primer apellido.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FamilySearch;