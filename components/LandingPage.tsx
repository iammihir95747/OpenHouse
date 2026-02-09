import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, CheckCircle2, Smartphone, Lock, PlayCircle, Zap, BarChart3, QrCode, Check, Menu, X, Users, Globe, ChevronRight, LayoutDashboard, LogOut } from 'lucide-react';
import { UserRole, Visitor } from '../types';
import { VisitorHubModal } from './VisitorHubModal';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [hubModalOpen, setHubModalOpen] = useState(false);

  useEffect(() => {
      // Simple check for auth state in local storage/session simulation
      const storedVisitor = localStorage.getItem('openhouse_verified_user');
      if (storedVisitor) {
          try {
              const u = JSON.parse(storedVisitor);
              setUser(u);
              setRole(UserRole.VISITOR);
          } catch(e) {}
      }
  }, []);

  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  const handleSignOut = () => {
      localStorage.removeItem('openhouse_verified_user');
      setUser(null);
      setRole(null);
      setHubModalOpen(false);
      window.location.reload();
  };

  const handleProfileUpdate = (updatedVisitor: Visitor) => {
      setUser(updatedVisitor);
      localStorage.setItem('openhouse_verified_user', JSON.stringify(updatedVisitor));
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden">
      {/* Navbar */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-md fixed top-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">OpenHouse<span className="text-blue-600">24/7</span></span>
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo('features')} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">How it Works</button>
            <button onClick={() => scrollTo('pricing')} className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">Pricing</button>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
                <button 
                    onClick={() => {
                        if (role === UserRole.REALTOR) {
                            onNavigate('/dashboard');
                        } else {
                            setHubModalOpen(true);
                        }
                    }}
                    className="flex items-center gap-3 bg-slate-50 border border-gray-200 pl-4 pr-2 py-1.5 rounded-full hover:bg-slate-100 transition-colors"
                >
                    <span className="text-sm font-bold text-slate-700">{user.name}</span>
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                        {user.name.charAt(0)}
                    </div>
                </button>
            ) : (
                <>
                    <button onClick={() => onNavigate('/login')} className="text-sm font-bold text-slate-600 hover:text-slate-900 px-4 py-2">Log In</button>
                    <button onClick={() => onNavigate('/login')} className="bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 transform hover:-translate-y-0.5">
                    Start Free Trial
                    </button>
                </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-gray-100 p-6 flex flex-col gap-4 shadow-xl animate-in slide-in-from-top-5">
            <button onClick={() => scrollTo('features')} className="text-left text-lg font-medium text-slate-600">Features</button>
            <button onClick={() => scrollTo('how-it-works')} className="text-left text-lg font-medium text-slate-600">How it Works</button>
            <button onClick={() => scrollTo('pricing')} className="text-left text-lg font-medium text-slate-600">Pricing</button>
            <hr className="border-gray-100" />
            {user ? (
                <>
                    <button onClick={() => role === UserRole.REALTOR ? onNavigate('/dashboard') : setHubModalOpen(true)} className="flex items-center gap-3 py-2 text-left">
                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                            {user.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-900">{user.name}</span>
                    </button>
                    <button onClick={handleSignOut} className="text-left font-bold text-red-600 py-2">Sign Out</button>
                </>
            ) : (
                <>
                    <button onClick={() => onNavigate('/login')} className="text-center font-bold text-slate-900 py-2">Log In</button>
                    <button onClick={() => onNavigate('/login')} className="text-center bg-blue-600 text-white py-3 rounded-xl font-bold">Get Started</button>
                </>
            )}
          </div>
        )}
      </nav>

      {/* Hero */}
      <div className="pt-32 pb-20 px-6 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wide shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Now with AI Lead Verification
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
              Turn Open House Visitors into <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Verified Leads</span>.
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed max-w-lg">
              Stop using paper sign-in sheets. Gate your premium 3D tours and video content behind an SMS-verified digital handshake.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button onClick={() => onNavigate('/login')} className="bg-blue-600 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-2 transform hover:-translate-y-1">
                Create Free Account <ArrowRight size={20} />
              </button>
              <button onClick={() => onNavigate('/property/prop-101')} className="bg-white text-slate-700 border border-gray-200 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                See Live Demo
              </button>
            </div>
            <div className="flex items-center gap-6 text-sm font-medium text-slate-500 pt-4">
              <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-green-500" /> No App Download Required</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-green-500" /> Works with Matterport</span>
            </div>
          </div>

          <div className="relative animate-in zoom-in-95 duration-1000 delay-200 mt-12 md:mt-0 flex justify-center md:block">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-blue-200/50 to-purple-200/50 rounded-full blur-3xl -z-10"></div>
             
             {/* Mock Phone UI */}
             <div className="relative mx-auto border-gray-800 bg-gray-800 border-[14px] rounded-[2.5rem] h-[600px] w-[300px] shadow-2xl md:rotate-3 hover:rotate-0 transition-transform duration-500 scale-75 sm:scale-90 md:scale-100 origin-top">
                <div className="h-[32px] w-[3px] bg-gray-800 absolute -start-[17px] top-[72px] rounded-s-lg"></div>
                <div className="h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[124px] rounded-s-lg"></div>
                <div className="h-[46px] w-[3px] bg-gray-800 absolute -start-[17px] top-[178px] rounded-s-lg"></div>
                <div className="h-[64px] w-[3px] bg-gray-800 absolute -end-[17px] top-[142px] rounded-e-lg"></div>
                <div className="rounded-[2rem] overflow-hidden h-[572px] w-[272px] bg-white relative">
                   {/* Simulated App Screen */}
                   <div className="h-full w-full bg-slate-100 relative group cursor-default overflow-hidden">
                      <img 
                        src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=800" 
                        className="absolute inset-0 w-full h-full object-cover" 
                        alt="App Screen" 
                        loading="eager"
                      />
                      
                      {/* Gradient Bottom Overlay Only */}
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90"></div>
                      
                      {/* Bottom Content */}
                      <div className="absolute bottom-0 w-full p-6 text-center pb-12 z-10">
                         <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg border border-white/20">
                           <Lock size={20} />
                         </div>
                         <h3 className="text-white font-bold text-xl mb-1">Unlock Tour</h3>
                         <p className="text-white/80 text-xs mb-5">Verify phone to access full details.</p>
                         <button className="w-full bg-white text-slate-900 py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-blue-50 transition-colors">
                           Verify Now
                         </button>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Social Proof */}
      <div className="py-10 border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Trusted by top producing teams at</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
             <span className="text-2xl font-black font-serif text-slate-800">Sotheby's</span>
             <span className="text-2xl font-bold text-slate-800 tracking-tight">Compass</span>
             <span className="text-2xl font-bold font-serif italic text-slate-800">The Agency</span>
             <span className="text-2xl font-bold text-slate-800">KW <span className="text-red-600">Luxury</span></span>
             <span className="text-2xl font-light text-slate-800 tracking-widest">DOUGLAS ELLIMAN</span>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div id="how-it-works" className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
           <div className="text-center max-w-3xl mx-auto mb-20">
             <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">How it Works</h2>
             <p className="text-slate-500 text-xl">The simplest way to upgrade your open house workflow. Set up in less than 5 minutes.</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
              {/* Step 1 */}
              <div className="text-center space-y-4 relative">
                <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-100 shadow-sm transform hover:rotate-6 transition-transform duration-300">
                  <PlayCircle size={32} className="text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">1. Upload Your Tour</h3>
                <p className="text-slate-500 leading-relaxed">
                   Paste your Matterport, Zillow 3D, or YouTube walkthrough link. We automatically generate a beautiful landing page.
                </p>
              </div>

              {/* Step 2 */}
              <div className="text-center space-y-4 relative">
                <div className="hidden md:block absolute top-10 -left-1/2 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-200 to-transparent -z-10"></div>
                <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-purple-100 shadow-sm transform hover:-rotate-6 transition-transform duration-300">
                  <QrCode size={32} className="text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">2. Display QR Code</h3>
                <p className="text-slate-500 leading-relaxed">
                   Print the generated QR code on your open house sign-in sheet or flyers. Visitors scan to unlock the digital content.
                </p>
              </div>

              {/* Step 3 */}
              <div className="text-center space-y-4 relative">
                 <div className="w-20 h-20 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-green-100 shadow-sm transform hover:scale-110 transition-transform duration-300">
                  <Zap size={32} className="text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">3. Receive Verified Leads</h3>
                <p className="text-slate-500 leading-relaxed">
                   Visitors verify their phone number to view the tour. You get an instant SMS with their real contact info.
                </p>
              </div>
           </div>
        </div>
      </div>

      {/* Features Grid */}
      <div id="features" className="py-24 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
              <div>
                 <div className="inline-block px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold uppercase tracking-wide mb-6">Features</div>
                 <h2 className="text-4xl font-bold mb-6">Everything you need to close more deals.</h2>
                 <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                   Agents using OpenHouse24/7 report a 300% increase in valid lead capture compared to paper sign-in sheets.
                 </p>
                 
                 <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                        <Smartphone className="text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">SMS Verification</h4>
                        <p className="text-slate-400 text-sm">Eliminate fake numbers. Every lead is verified via OTP before accessing your content.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                        <BarChart3 className="text-purple-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">Real-time Analytics</h4>
                        <p className="text-slate-400 text-sm">Track scans, views, and conversion rates for every property in your dashboard.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                        <Globe className="text-green-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">Universal Compatibility</h4>
                        <p className="text-slate-400 text-sm">Works with Matterport, Zillow 3D, Vimeo, YouTube, and standard image galleries.</p>
                      </div>
                    </div>
                 </div>
              </div>
              <div className="relative">
                 <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800" className="rounded-2xl shadow-2xl border border-slate-700 opacity-90" alt="Dashboard" />
                 <div className="absolute -bottom-6 -left-6 bg-blue-600 p-6 rounded-xl shadow-xl hidden md:block">
                    <p className="text-4xl font-bold">3.4x</p>
                    <p className="text-sm text-blue-100">Higher Conversion Rate</p>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Pricing */}
      <div id="pricing" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
           <div className="text-center mb-16">
             <h2 className="text-3xl font-bold text-slate-900 mb-4">Simple, Transparent Pricing</h2>
             <p className="text-slate-500">Start for free, upgrade when you scale.</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Starter */}
              <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                 <h3 className="font-bold text-xl text-slate-900 mb-2">Starter</h3>
                 <div className="text-4xl font-bold mb-6">$49<span className="text-lg text-gray-400 font-medium">/mo</span></div>
                 <p className="text-gray-500 text-sm mb-8">Perfect for new agents.</p>
                 <ul className="space-y-4 mb-8">
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> 2 Active Listings</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> Basic Analytics</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> Standard QR Codes</li>
                 </ul>
                 <button onClick={() => onNavigate('/login')} className="block w-full py-3 border border-slate-200 text-slate-700 font-bold text-center rounded-xl hover:bg-gray-50 transition-colors">Start Free Trial</button>
              </div>

              {/* Growth */}
              <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl transform md:-translate-y-4 relative z-10">
                 <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-wider">Popular</div>
                 <h3 className="font-bold text-xl mb-2">Growth</h3>
                 <div className="text-4xl font-bold mb-6">$99<span className="text-lg text-slate-400 font-medium">/mo</span></div>
                 <p className="text-slate-300 text-sm mb-8">For active agents.</p>
                 <ul className="space-y-4 mb-8">
                   <li className="flex items-center gap-3 text-sm"><Check size={16} className="text-blue-400" /> 5 Active Listings</li>
                   <li className="flex items-center gap-3 text-sm"><Check size={16} className="text-blue-400" /> Advanced Analytics</li>
                   <li className="flex items-center gap-3 text-sm"><Check size={16} className="text-blue-400" /> Priority Support</li>
                   <li className="flex items-center gap-3 text-sm"><Check size={16} className="text-blue-400" /> Custom Branding</li>
                 </ul>
                 <button onClick={() => onNavigate('/login')} className="block w-full py-3 bg-blue-600 text-white font-bold text-center rounded-xl hover:bg-blue-700 transition-colors shadow-lg">Get Started</button>
              </div>

               {/* Pro */}
              <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                 <h3 className="font-bold text-xl text-slate-900 mb-2">Pro Agent</h3>
                 <div className="text-4xl font-bold mb-6">$199<span className="text-lg text-gray-400 font-medium">/mo</span></div>
                 <p className="text-gray-500 text-sm mb-8">For top producers.</p>
                 <ul className="space-y-4 mb-8">
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> 15 Active Listings</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> CRM Integration (Zapier)</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> Dedicated Success Mgr</li>
                 </ul>
                 <button onClick={() => onNavigate('/login')} className="block w-full py-3 border border-slate-200 text-slate-700 font-bold text-center rounded-xl hover:bg-gray-50 transition-colors">Upgrade to Pro</button>
              </div>

              {/* Enterprise */}
              <div className="bg-gray-50 p-8 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                 <h3 className="font-bold text-xl text-slate-900 mb-2">Enterprise</h3>
                 <div className="text-4xl font-bold mb-6">Custom</div>
                 <p className="text-gray-500 text-sm mb-8">For teams managing volume.</p>
                 <ul className="space-y-4 mb-8">
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> Unlimited Listings</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> Team Management</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> API Access</li>
                   <li className="flex items-center gap-3 text-sm text-slate-700"><Check size={16} className="text-green-500" /> White-labeling</li>
                 </ul>
                 <button onClick={() => onNavigate('/login')} className="block w-full py-3 bg-slate-900 text-white font-bold text-center rounded-xl hover:bg-slate-800 transition-colors">Contact Sales</button>
              </div>
           </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-20 bg-white border-t border-gray-100">
         <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">Ready to upgrade your open houses?</h2>
            <p className="text-lg text-slate-500 mb-8">Join 2,500+ agents capturing more leads today.</p>
            <button onClick={() => onNavigate('/login')} className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-800 transition-all shadow-xl">
               Get Started for Free <ChevronRight size={20} />
            </button>
         </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
             <div className="col-span-2 md:col-span-1">
               <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-6 bg-slate-900 rounded-md flex items-center justify-center">
                    <ShieldCheck className="text-white w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-900">OpenHouse24/7</span>
               </div>
               <p className="text-xs text-slate-500 leading-relaxed">
                 The standard for secure, verified open house lead generation.
               </p>
             </div>
             <div>
               <h4 className="font-bold text-slate-900 mb-4 text-sm">Product</h4>
               <ul className="space-y-2 text-sm text-slate-500">
                 <li><a href="#" className="hover:text-blue-600">Features</a></li>
                 <li><a href="#" className="hover:text-blue-600">Pricing</a></li>
                 <li><a href="#" className="hover:text-blue-600">Showcase</a></li>
               </ul>
             </div>
             <div>
               <h4 className="font-bold text-slate-900 mb-4 text-sm">Company</h4>
               <ul className="space-y-2 text-sm text-slate-500">
                 <li><a href="#" className="hover:text-blue-600">About</a></li>
                 <li><a href="#" className="hover:text-blue-600">Blog</a></li>
                 <li><a href="#" className="hover:text-blue-600">Contact</a></li>
               </ul>
             </div>
             <div>
               <h4 className="font-bold text-slate-900 mb-4 text-sm">Access</h4>
               <ul className="space-y-2 text-sm text-slate-500">
                 <li><button onClick={() => onNavigate('/login')} className="hover:text-blue-600 font-medium">Agent Login</button></li>
                 <li><button onClick={() => onNavigate('/login')} className="hover:text-purple-600 font-medium">Admin Portal</button></li>
               </ul>
             </div>
          </div>
          <div className="border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400">
            <p>&copy; 2024 OpenHouse24/7 Inc. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
               <a href="#" className="hover:text-gray-600">Privacy Policy</a>
               <a href="#" className="hover:text-gray-600">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
      
      {user && (
          <VisitorHubModal 
            isOpen={hubModalOpen} 
            onClose={() => setHubModalOpen(false)}
            visitor={user as Visitor}
            onUpdate={handleProfileUpdate}
            onNavigate={onNavigate}
            onSignOut={handleSignOut}
            notify={() => {}} 
          />
      )}
    </div>
  );
}