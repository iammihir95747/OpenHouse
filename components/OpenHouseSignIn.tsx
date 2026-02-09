import React, { useEffect, useState, useRef } from 'react';
import { Property, AuthState, UserRole } from '../types';
import { fetchPropertyById, submitLead, sendOtp, verifyOtp } from '../services/mockApi';
import { MapPin, Loader2, ShieldCheck, ArrowRight, Home, LayoutDashboard } from 'lucide-react';

interface OpenHouseSignInProps {
  propertyId: string;
  onNavigate: (path: string) => void;
  authState?: AuthState;
}

export const OpenHouseSignIn: React.FC<OpenHouseSignInProps> = ({ propertyId, onNavigate, authState }) => {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Auto-reset timer
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchPropertyById(propertyId);
      setProperty(data || null);
      setLoading(false);
    };
    loadData();
    
    return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [propertyId]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    
    setSubmitting(true);
    setError('');
    
    try {
      await sendOtp(phone);
      setStep('OTP');
    } catch (err) {
      setError('Could not send verification code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const isValid = await verifyOtp(phone, otp);
      if (isValid && property) {
        await submitLead({
            name,
            phone,
            propertyId: property.id,
            source: 'Open House'
        });
        
        // Persist verification so BuyerFlow automatically unlocks
        localStorage.setItem('openhouse_verified_user', JSON.stringify({
            id: `lead-${Date.now()}`,
            name, 
            phone, 
            city: '', // Open House form doesn't ask for city currently
            timestamp: Date.now(),
            wishlist: [],
            following: []
        }));

        // Redirect immediately to the listing page using parent navigator
        onNavigate(`/property/${property.id}`);
      } else {
        setError('Invalid code. Try "1234".');
        setSubmitting(false);
      }
    } catch (err) {
      setError('Verification failed.');
      setSubmitting(false);
    }
  };

  const handleExit = () => {
      if (authState?.isAuthenticated && authState.role === UserRole.REALTOR) {
          onNavigate('/dashboard');
      } else {
          onNavigate('/');
      }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-slate-400" /></div>;
  if (!property) return <div className="h-screen flex items-center justify-center text-slate-500">Property not found.</div>;

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row font-sans overflow-hidden">
      
      {/* Left Panel - Visuals */}
      <div className="md:w-1/2 lg:w-2/5 bg-slate-900 relative hidden md:flex flex-col justify-between p-12 text-white">
         <div className="absolute inset-0 z-0">
            <img src={property.teaserImage} className="w-full h-full object-cover opacity-40" alt="Background" />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/90"></div>
         </div>

         <div className="relative z-10">
            <div 
                onClick={handleExit}
                className="flex items-center gap-2 mb-8 opacity-80 cursor-pointer hover:opacity-100 transition-opacity w-fit"
                title="Exit to Dashboard/Home"
            >
                <ShieldCheck size={24} />
                <span className="text-lg font-bold tracking-tight">OpenHouse<span className="text-blue-400">24/7</span></span>
            </div>
            <div className="inline-block px-4 py-1.5 rounded-full bg-green-500/20 text-green-300 font-bold uppercase tracking-wider text-xs mb-6 border border-green-500/30">
                Welcome In
            </div>
            <h1 className="text-5xl font-bold leading-tight mb-4">{property.address}</h1>
            <p className="text-xl text-slate-300 flex items-center gap-2">
                <MapPin size={20} className="text-blue-400" /> {property.city}, {property.state}
            </p>
         </div>

         <div className="relative z-10 mt-auto">
             <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                 <h3 className="font-bold text-lg mb-2">Why Sign In?</h3>
                 <ul className="space-y-3 text-slate-300 text-sm">
                     <li className="flex items-start gap-3"><ShieldCheck className="text-green-400 shrink-0" size={18} /> Receive digital brochure & floor plans instantly.</li>
                     <li className="flex items-start gap-3"><ShieldCheck className="text-green-400 shrink-0" size={18} /> Get notified of similar upcoming listings.</li>
                     <li className="flex items-start gap-3"><ShieldCheck className="text-green-400 shrink-0" size={18} /> Verify your visit for the homeowner.</li>
                 </ul>
             </div>
         </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col justify-center p-8 md:p-16 lg:p-24 bg-white relative">
         {/* Exit Button */}
         <button 
            onClick={handleExit}
            className="absolute top-6 right-6 z-50 p-3 text-slate-400 hover:text-slate-900 transition-colors rounded-full hover:bg-slate-50 border border-transparent hover:border-slate-200"
            title={authState?.role === UserRole.REALTOR ? "Back to Dashboard" : "Exit Kiosk Mode"}
         >
            {authState?.role === UserRole.REALTOR ? <LayoutDashboard size={24} /> : <Home size={24} />}
         </button>

         <div className="max-w-md w-full mx-auto">
            
            {/* Mobile Property Header */}
            <div className="md:hidden mb-8 text-center">
                <h2 className="text-2xl font-bold text-slate-900">{property.address}</h2>
                <p className="text-slate-500">{property.city}, {property.state}</p>
            </div>

            {step === 'FORM' && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                    <h2 className="text-3xl font-bold text-slate-900 mb-2">Visitor Sign-In</h2>
                    <p className="text-slate-500 mb-8">Please enter your details to check in.</p>

                    <form onSubmit={handleSendOtp} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Full Name</label>
                            <input 
                                type="text" 
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-xl text-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                placeholder="Jane Doe"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Mobile Number</label>
                            <input 
                                type="tel" 
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-xl text-lg outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                placeholder="(555) 123-4567"
                            />
                        </div>

                        {error && <div className="text-red-500 text-sm font-medium bg-red-50 p-3 rounded-lg">{error}</div>}

                        <button 
                            type="submit" 
                            disabled={submitting}
                            className="w-full bg-slate-900 text-white font-bold text-lg py-5 rounded-xl hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3"
                        >
                            {submitting ? <Loader2 className="animate-spin" /> : <>Check In <ArrowRight /></>}
                        </button>
                    </form>
                </div>
            )}

            {step === 'OTP' && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-500 text-center">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShieldCheck size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Verify Your Number</h2>
                    <p className="text-slate-500 mb-8">We sent a 4-digit code to <strong>{phone}</strong></p>

                    <form onSubmit={handleVerify} className="space-y-6">
                        <div className="flex justify-center">
                            <input 
                                type="text" 
                                maxLength={4}
                                autoFocus
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-48 text-center text-4xl font-mono tracking-widest py-4 border-b-4 border-slate-200 focus:border-blue-600 outline-none transition-all bg-transparent"
                                placeholder="0000"
                            />
                        </div>

                        {error && <div className="text-red-500 text-sm font-medium">{error}</div>}

                        <button 
                            type="submit" 
                            disabled={submitting}
                            className="w-full bg-blue-600 text-white font-bold text-lg py-5 rounded-xl hover:bg-blue-700 transition-all shadow-xl active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
                        >
                            {submitting ? <Loader2 className="animate-spin" /> : 'Confirm Code'}
                        </button>
                        
                        <button 
                            type="button" 
                            onClick={() => setStep('FORM')}
                            className="text-slate-400 hover:text-slate-600 text-sm font-medium"
                        >
                            Change Phone Number
                        </button>
                    </form>
                </div>
            )}

         </div>
         
         {/* Footer branding */}
         <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-slate-300">
             Powered by OpenHouse24/7
         </div>
      </div>
    </div>
  );
};