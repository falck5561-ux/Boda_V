import React, { useState } from 'react';
// Asegúrate de tener lucide-react o usa íconos SVG manuales
import { Eye, EyeOff, Lock } from 'lucide-react'; 

export default function Login({ onLogin, onBack }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulación de una pequeña espera para dar feedback visual
    setTimeout(() => {
      // NOTA DE SEGURIDAD: Idealmente esto debería ser una llamada a API
      // e.g., const res = await api.post('/login', { password });
      
      const SECRET_PASS = import.meta.env.VITE_ADMIN_PASSWORD;

      if (!SECRET_PASS) {
        setError('Configura VITE_ADMIN_PASSWORD en el archivo .env del cliente.');
        setIsLoading(false);
        return;
      }

      if (password === SECRET_PASS) { 
        const adminUser = {
          _id: 'admin-main',
          accessCode: 'BODA-ADMIN',
          name: 'Administrador Principal',
          role: 'admin'
        };
        onLogin(adminUser);
      } else {
        setError('Contraseña incorrecta');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans">
      <div className="w-full max-w-sm bg-[#111] p-8 rounded-xl border border-gray-800 shadow-2xl relative overflow-hidden">
        
        {/* Decoración superior */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700 opacity-50"></div>

        <div className="flex justify-center mb-4">
          <div className="p-3 bg-gray-900 rounded-full border border-gray-800">
            <Lock className="w-6 h-6 text-yellow-500" />
          </div>
        </div>

        <h2 className="text-3xl font-serif text-center mb-2 text-yellow-500">Organizador</h2>
        <p className="text-center text-gray-500 text-xs tracking-[0.2em] mb-8 uppercase">Acceso Restringido</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if(error) setError('');
              }}
              className={`w-full p-4 rounded-lg bg-black border ${error ? 'border-red-900' : 'border-gray-700'} focus:border-yellow-600 text-white text-center tracking-widest outline-none transition placeholder-gray-600`}
              placeholder="CONTRASEÑA"
              disabled={isLoading}
            />
            
            {/* Botón para mostrar/ocultar contraseña */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white transition"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          
          {error && (
            <div className="bg-red-900/20 p-2 rounded border border-red-900/50 animate-pulse">
              <p className="text-red-400 text-xs text-center font-bold">{error}</p>
            </div>
          )}
          
          <button 
            type="submit"
            disabled={isLoading || !password}
            className={`w-full py-3 rounded-lg transition uppercase tracking-wider text-sm font-bold
              ${isLoading 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-yellow-700 hover:bg-yellow-600 text-white shadow-lg shadow-yellow-900/20'
              }`}
          >
            {isLoading ? 'Verificando...' : 'Entrar al Panel'}
          </button>
        </form>

        <button 
          onClick={onBack}
          className="w-full mt-6 text-gray-600 text-xs hover:text-yellow-500 transition uppercase tracking-widest flex items-center justify-center gap-2 group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Regresar a la invitación
        </button>
      </div>
    </div>
  );
}