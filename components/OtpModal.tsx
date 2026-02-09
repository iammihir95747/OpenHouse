import React, { useState, useEffect } from 'react';
import { sendOtp, verifyOtp, registerVisitor, loginVisitor } from '../services/mockApi';
import { Loader2, Smartphone, Lock, CheckCircle2, X, MapPin, Key, User } from 'lucide-react';
import { Visitor } from '../types';

interface OtpModalProps {
  isOpen: boolean;
  onSuccess: (name: string, phone: string, city: string, visitor?: Visitor) => void | Promise<void>;
  onClose: () => void;
  initialTab?: 'REGISTER' | 'LOGIN';
}

export const OtpModal: React.FC<OtpModalProps> = ({ isOpen, onSuccess, onClose, initialTab = 'REGISTER' }) => {
  // Tabs: 'REGISTER' (default, Phone OTP) or 'LOGIN' (Password)
  const [activeTab, setActiveTab] = useState<'REGISTER' | 'LOGIN'>(initialTab);
  
  useEffect(() => {
      if (isOpen) {
          setActiveTab(initialTab);
          setStep('PHONE');
          setError('');
          setLoading(false);
      }
  }, [isOpen, initialTab]);
  
  // Registration Flow: PHONE -> CODE -> PASSWORD_SETUP (Optional)
  const [step, setStep] = useState<'PHONE' | 'CODE' | 'PASSWORD_SETUP'>('PHONE');
  
  // Form Data
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [code, setCode] = useState('');
  
  // Login Data
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [createPassword, setCreatePassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  // --- REGISTER FLOW ---

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !city) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      await sendOtp(phone);
      setStep('CODE');
    } catch (err) {
      setError("Failed to send code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const isValid = await verifyOtp(phone, code);
      if (isValid) {
        // Success! Now offer to create password or skip
        setLoading(false); // Stop loading before showing next step
        setStep('PASSWORD_SETUP');
      } else {
        setError("Invalid code. Please try '1234'.");
        setLoading(false);
      }
    } catch (err) {
      setError("Verification failed.");
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async (skipPassword = false) => {
      setLoading(true);
      setError('');
      
      try {
          // If setting a password, register as a full Visitor
          if (!skipPassword && createPassword) {
              const newVisitor = await registerVisitor({ name, phone, city, email: '' }); // Simplified, could ask for email
              await onSuccess(name, phone, city, newVisitor);
          } else {
              // Just a verified lead, not a "registered" visitor account yet
              await onSuccess(name, phone, city);
          }
      } catch (e) {
          console.error("Completion error:", e);
          setError("An error occurred. Please try again.");
      } finally {
          setLoading(false);
      }
  };

  // --- LOGIN FLOW ---

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');
      
      try {
          const res = await loginVisitor(loginIdentifier, loginPassword);
          if (res.success && res.user) {
              await onSuccess(res.user.name, res.user.phone, res.user.city, res.user);
          } else {
              setError('Invalid credentials. Try phone & "password"');
          }
      } catch (e) {
          setError('Login failed');
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-all z-10"
        >
          <X size={24} />
        </button>
        <div className="bg-blue-600 p-6 text-center">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4">
            <Lock className="text-white w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Unlock Full Tour</h2>
          <p className="text-blue-100 mt-2 text-sm">Access floor plans, 3D tours, and pricing.</p>
        </div>

        {/* TABS */}
        {step !== 'PASSWORD_SETUP' && (
            <div className="flex border-b border-gray-100">
                <button 
                    onClick={() => { setActiveTab('REGISTER'); setStep('PHONE'); setError(''); }}
                    className={`flex-1 py-3 text-sm font-bold text-center transition-colors ${activeTab === 'REGISTER' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    New Visitor
                </button>
                <button 
                    onClick={() => { setActiveTab('LOGIN'); setError(''); }}
                    className={`flex-1 py-3 text-sm font-bold text-center transition-colors ${activeTab === 'LOGIN' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Log In
                </button>
            </div>
        )}

        <div className="p-6 md:p-8">
          
          {/* --- LOGIN TAB --- */}
          {activeTab === 'LOGIN' && (
              <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone or Email</label>
                    <div className="relative">
                        <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                        <input 
                            type="text" 
                            value={loginIdentifier}
                            onChange={(e) => setLoginIdentifier(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Email or Phone"
                            required
                        />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <div className="relative">
                        <Key className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                        <input 
                            type="password" 
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Password"
                            required
                        />
                    </div>
                  </div>
                  {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : "Sign In & Unlock"}
                  </button>
              </form>
          )}

          {/* --- REGISTER TAB --- */}
          {activeTab === 'REGISTER' && (
              <>
                {step === 'PHONE' ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                        placeholder="Jane Doe"
                        required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                            <input 
                                type="text" 
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                                placeholder="New York"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                        <div className="relative">
                        <Smartphone className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                        <input 
                            type="tel" 
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                            placeholder="(555) 555-5555"
                            required
                        />
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    <div className="space-y-3">
                        <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-lg transition-colors flex items-center justify-center shadow-lg active:scale-95 disabled:opacity-70"
                        >
                        {loading ? <Loader2 className="animate-spin" /> : "Send Verification Code"}
                        </button>
                    </div>
                    <p className="text-[10px] text-center text-gray-400 mt-4 px-4 leading-relaxed">By continuing, you agree to receive a one-time verification SMS.</p>
                    </form>
                ) : step === 'CODE' ? (
                    <form onSubmit={handleVerify} className="space-y-6">
                    <div className="text-center">
                        <p className="text-gray-600 mb-4">Enter the 4-digit code sent to <span className="font-semibold text-gray-900">{phone}</span></p>
                        <div className="flex justify-center space-x-3">
                            <input 
                            type="text" 
                            maxLength={4}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="w-32 text-center text-3xl tracking-widest py-3 rounded-lg border-2 border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-900"
                            placeholder="0000"
                            autoFocus
                            />
                        </div>
                    </div>
                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-lg transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-2"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle2 size={20} /> <span>Verify Number</span></>}
                    </button>
                    <div className="flex flex-col gap-2">
                        <button 
                        type="button" 
                        onClick={() => setStep('PHONE')}
                        className="w-full text-blue-600 text-sm font-semibold hover:underline"
                        >
                        Wrong number? Go back.
                        </button>
                    </div>
                    </form>
                ) : (
                    /* PASSWORD SETUP STEP */
                    <div className="space-y-6">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <CheckCircle2 size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900">Number Verified!</h3>
                            <p className="text-gray-500 text-sm">Save time next time by creating a password.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Create Password (Optional)</label>
                            <input 
                                type="password" 
                                value={createPassword}
                                onChange={(e) => setCreatePassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Min 6 characters"
                            />
                        </div>
                        
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                        <div className="space-y-3">
                            <button 
                                onClick={() => handleCompleteRegistration(false)}
                                disabled={loading}
                                className="w-full bg-slate-900 text-white font-bold py-3.5 rounded-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : "Create Account & Unlock"}
                            </button>
                            <button 
                                onClick={() => handleCompleteRegistration(true)}
                                disabled={loading}
                                className="w-full text-gray-500 text-sm hover:text-gray-700 font-medium"
                            >
                                Skip & Unlock (One-time only)
                            </button>
                        </div>
                    </div>
                )}
              </>
          )}
        </div>
      </div>
    </div>
  );
};