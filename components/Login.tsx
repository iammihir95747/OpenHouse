import React, { useState } from 'react';
import { UserRole } from '../types';
import { login, loginWithGoogle } from '../services/mockApi';
import { Loader2, Mail, Lock, ShieldCheck, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (role: UserRole, user: any) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  onNavigate: (path: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, notify, onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<UserRole>(UserRole.REALTOR);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success && result.role) {
        onLoginSuccess(result.role, result.user);
        notify('success', `Welcome back, ${result.user.name}`);
      } else {
        notify('error', 'Invalid credentials');
      }
    } catch (err) {
      notify('error', 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success && result.role) {
        onLoginSuccess(result.role, result.user);
        notify('success', `Welcome back, ${result.user.name}`);
      }
    } catch (err) {
      notify('error', 'Google login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCreds = (demoRole: UserRole) => {
    if (demoRole === UserRole.REALTOR) {
        setEmail('demo@realtor.com');
        setPassword('demo123');
        setRole(UserRole.REALTOR);
    } else {
        setEmail('demo@admin.com');
        setPassword('admin123');
        setRole(UserRole.ADMIN);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] animate-in fade-in duration-500 relative">
        
        {/* Back Link */}
        <button 
           onClick={() => onNavigate('/')} 
           className="absolute top-6 left-6 z-20 flex items-center gap-2 text-white/80 hover:text-white transition-colors bg-black/20 p-2 rounded-lg backdrop-blur-sm md:bg-transparent md:p-0"
        >
           <ArrowLeft size={20} /> <span className="text-sm font-bold">Back to Home</span>
        </button>

        {/* Left Side - Visual */}
        <div className="w-full md:w-1/2 bg-slate-900 relative p-12 text-white flex flex-col justify-between">
           <div className="absolute inset-0 z-0">
             <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200" className="w-full h-full object-cover opacity-20" alt="Building" />
             <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900/90 to-blue-900/40"></div>
           </div>
           
           <div className="relative z-10 mt-10 md:mt-0">
              <div className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                 <ShieldCheck className="text-white w-7 h-7" />
              </div>
              <h1 className="text-4xl font-bold tracking-tight mb-4">OpenHouse<span className="text-blue-400">24/7</span></h1>
              <p className="text-slate-300 text-lg leading-relaxed">
                 The enterprise standard for high-conversion virtual open houses. Gate premium content, verify leads, and close deals faster.
              </p>
           </div>

           <div className="relative z-10 space-y-6 hidden md:block">
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                 <p className="font-medium italic text-slate-200">"This platform revolutionized how we capture leads at our luxury listings. The SMS verification is a game changer."</p>
                 <div className="mt-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold text-xs">SJ</div>
                    <div>
                        <p className="text-sm font-bold">Sarah Jenkins</p>
                        <p className="text-xs text-slate-400">Prestige Realty Group</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white relative">
           {/* Mobile Back Link Color Fix */}
           <button 
               onClick={() => onNavigate('/')} 
               className="md:hidden absolute top-4 left-4 flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
           >
               <ArrowLeft size={20} /> <span className="text-sm font-bold">Back</span>
           </button>

           <div className="max-w-sm mx-auto w-full pt-8 md:pt-0">
             <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h2>
             <p className="text-gray-500 mb-8">Please enter your details to sign in.</p>

             {/* Role Toggles (For Demo Clarity) */}
             <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
                <button 
                  onClick={() => fillDemoCreds(UserRole.REALTOR)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${role === UserRole.REALTOR ? 'bg-white shadow text-slate-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Agent Portal
                </button>
                <button 
                   onClick={() => fillDemoCreds(UserRole.ADMIN)}
                   className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${role === UserRole.ADMIN ? 'bg-white shadow text-slate-900' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Admin Suite
                </button>
             </div>

             <form onSubmit={handleLogin} className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                   <input 
                     type="email" 
                     value={email}
                     onChange={(e) => setEmail(e.target.value)}
                     className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                     placeholder="name@company.com"
                     required
                   />
                 </div>
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                 <div className="relative">
                   <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                   <input 
                     type="password" 
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                     placeholder="••••••••"
                     required
                   />
                 </div>
               </div>
               
               <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-gray-500">Remember me</span>
                  </label>
                  <a href="#" className="font-bold text-blue-600 hover:text-blue-700">Forgot password?</a>
               </div>

               <button 
                 type="submit" 
                 disabled={loading}
                 className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-70 flex items-center justify-center gap-2"
               >
                 {loading ? <Loader2 className="animate-spin" /> : 'Sign in'}
               </button>
             </form>

             <div className="relative my-8">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
               <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or continue with</span></div>
             </div>

             <button 
               type="button"
               onClick={handleGoogleLogin}
               disabled={loading}
               className="w-full bg-white border border-gray-200 text-slate-700 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
             >
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign in with Google
             </button>
             
             <div className="mt-8 text-center text-xs text-gray-400">
               <p>Demo Credentials:</p>
               <p>Agent: demo@realtor.com / demo123</p>
               <p>Admin: demo@admin.com / admin123</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};