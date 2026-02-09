import React, { useEffect, useState } from 'react';
import { fetchProperties, fetchAgentById, toggleWishlist, registerVisitor } from '../services/mockApi';
import { Property, Realtor, AuthState, PropertyStatus, UserRole, Visitor } from '../types';
import { MapPin, Bed, Bath, ArrowRight, Mail, Phone, Share2, ShieldCheck, ExternalLink, Linkedin, Facebook, Instagram, Globe, LayoutDashboard, User, Heart, Loader2 } from 'lucide-react';
import { OtpModal } from './OtpModal';
import { VisitorHubModal } from './VisitorHubModal';

interface AgentPublicProfileProps {
  agentId: string;
  onNavigate: (path: string) => void;
  authState: AuthState;
}

export const AgentPublicProfile: React.FC<AgentPublicProfileProps> = ({ agentId, onNavigate, authState }) => {
  const [agent, setAgent] = useState<Realtor | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  
  // Visitor State
  const [localVisitor, setLocalVisitor] = useState<Visitor | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [pendingWishlistId, setPendingWishlistId] = useState<string | null>(null);
  
  // Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'LOGIN' | 'REGISTER'>('REGISTER');
  const [hubModalOpen, setHubModalOpen] = useState(false);

  // Determine effective user (Global Auth or Local Session)
  const isVisitor = authState.role === UserRole.VISITOR || !!localVisitor;
  const effectiveUser = authState.user || localVisitor;

  useEffect(() => {
    // Check for existing local session on mount
    const storedLead = localStorage.getItem('openhouse_verified_user');
    if (storedLead) {
        try {
            const parsed = JSON.parse(storedLead);
            setLocalVisitor(parsed);
            if (parsed.wishlist) setWishlist(parsed.wishlist);
        } catch(e) {}
    }

    const loadData = async () => {
      setLoading(true);
      const [agentData, propsData] = await Promise.all([
        fetchAgentById(agentId),
        fetchProperties(agentId)
      ]);
      setAgent(agentData || null);
      setProperties(propsData);
      
      // If globally authenticated as visitor, sync wishlist
      if (authState.isAuthenticated && authState.role === UserRole.VISITOR && authState.user) {
          const userWishlist = (authState.user as any).wishlist || [];
          setWishlist(userWishlist);
      }
      
      setLoading(false);
    };
    loadData();
  }, [agentId, authState]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    });
  };

  // Auth Handlers
  const handleLoginClick = () => {
      setAuthTab('LOGIN');
      setAuthModalOpen(true);
  };

  const handleAuthSuccess = async (name: string, phone: string, city: string, visitor?: Visitor) => {
      // Create visitor object if not provided (registration flow)
      const visitorObj = visitor || {
          id: `visitor-${Date.now()}`,
          name,
          phone,
          city,
          email: '',
          wishlist: [],
          following: []
      };

      // Handle Pending Wishlist Item
      let updatedWishlist = visitorObj.wishlist || [];
      if (pendingWishlistId && !updatedWishlist.includes(pendingWishlistId)) {
          updatedWishlist = [...updatedWishlist, pendingWishlistId];
          visitorObj.wishlist = updatedWishlist;
          // In a real app, we would fire an API call here to persist the like for the newly logged-in user
      }

      // Update state
      setLocalVisitor(visitorObj);
      setWishlist(updatedWishlist);
      localStorage.setItem('openhouse_verified_user', JSON.stringify(visitorObj));
      
      setPendingWishlistId(null);
      setAuthModalOpen(false);
  };

  const handleProfileUpdate = (updatedVisitor: Visitor) => {
      setLocalVisitor(updatedVisitor);
      localStorage.setItem('openhouse_verified_user', JSON.stringify(updatedVisitor));
  };

  const handleSignOut = () => {
      localStorage.removeItem('openhouse_verified_user');
      setLocalVisitor(null);
      setWishlist([]);
      setHubModalOpen(false);
      window.location.reload(); 
  };

  const handleToggleWishlist = async (e: React.MouseEvent, propId: string) => {
      e.stopPropagation(); // Prevent card click
      
      // If not logged in, trigger generic visitor login/register
      if (!isVisitor) {
          setPendingWishlistId(propId);
          setAuthTab('LOGIN'); // Default to login, modal allows switch
          setAuthModalOpen(true);
          return;
      }

      const userId = (effectiveUser as any)?.id;
      // Optimistic Update
      const isInWishlist = wishlist.includes(propId);
      const newWishlist = isInWishlist 
          ? wishlist.filter(id => id !== propId)
          : [...wishlist, propId];
      
      setWishlist(newWishlist);

      // Update Local Storage Object to persist
      if (localVisitor) {
          const updatedVisitor = { ...localVisitor, wishlist: newWishlist };
          setLocalVisitor(updatedVisitor);
          localStorage.setItem('openhouse_verified_user', JSON.stringify(updatedVisitor));
      }

      // API Call if we have an ID
      if (userId) {
          await toggleWishlist(userId, propId);
      }
  };

  const getStatusColor = (status: PropertyStatus) => {
      switch (status) {
          case PropertyStatus.ACTIVE: return 'bg-green-500/90';
          case PropertyStatus.PENDING: return 'bg-orange-500/90';
          case PropertyStatus.SOLD: return 'bg-red-500/90';
          default: return 'bg-slate-500/90';
      }
  };

  const formatPrice = (price: number) => {
      if (price >= 2000000) {
          return `$${(price / 1000000).toFixed(2)}M`;
      }
      return `$${price.toLocaleString()}`;
  };

  // Sorting: Active/Pending first, Sold last
  const sortedProperties = [...properties].sort((a, b) => {
      if (a.status === PropertyStatus.SOLD && b.status !== PropertyStatus.SOLD) return 1;
      if (a.status !== PropertyStatus.SOLD && b.status === PropertyStatus.SOLD) return -1;
      return 0; 
  });

  const getPriceDisplay = (prop: Property) => {
      if (prop.status === PropertyStatus.SOLD && prop.soldPrice) {
          const diff = prop.soldPrice - prop.price;
          const diffFormatted = Math.abs(diff) >= 1000000 
            ? `$${(Math.abs(diff)/1000000).toFixed(2)}M` 
            : `$${Math.abs(diff).toLocaleString()}`;
          
          return (
              <div className="flex flex-col items-end">
                  <div className="bg-red-600/95 backdrop-blur-md text-white px-4 py-1.5 rounded-t-xl text-sm font-bold shadow-lg">
                      Sold: {formatPrice(prop.soldPrice)}
                  </div>
                  <div className={`bg-white/95 backdrop-blur-md px-3 py-1 rounded-b-xl text-[10px] font-bold shadow-lg flex items-center ${diff >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {diff >= 0 ? '+' : '-'}{diffFormatted} {diff >= 0 ? 'over' : 'under'} ask
                  </div>
              </div>
          );
      }
      return (
         <div className="bg-white/95 backdrop-blur-md text-slate-900 px-4 py-2 rounded-xl text-sm font-bold shadow-lg">
            {formatPrice(prop.price)}
         </div>
      );
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-pulse flex flex-col items-center gap-4"><div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div><p className="text-slate-400 font-medium">Loading Profile...</p></div></div>;
  if (!agent) return <div className="min-h-screen flex items-center justify-center p-10 text-center text-gray-500">Agent profile not found.</div>;

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      
       {/* Agent Hero */}
       <div className="relative bg-slate-900 text-white overflow-hidden pb-12 md:pb-0">
          
          {/* Transparent Header Overlay */}
          <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-30">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('/')}>
                  <div className="bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/10 shadow-lg">
                      <ShieldCheck className="text-white w-5 h-5" />
                  </div>
                  <span className="font-bold text-white tracking-tight text-lg drop-shadow-md hidden sm:inline">OpenHouse<span className="text-blue-400">24/7</span></span>
              </div>
              
              <div className="flex items-center gap-4">
                  {(authState.isAuthenticated && authState.role === UserRole.REALTOR) ? (
                      <button 
                          onClick={() => onNavigate('/dashboard')} 
                          className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full hover:bg-white/20 transition-all font-bold text-sm"
                      >
                          <LayoutDashboard size={16} />
                          <span>Dashboard</span>
                      </button>
                  ) : isVisitor ? (
                      <button 
                          onClick={() => setHubModalOpen(true)}
                          className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full hover:bg-white/20 transition-all font-bold text-sm"
                      >
                          <User size={16} />
                          <span>My Account</span>
                      </button>
                  ) : (
                      <button 
                          onClick={handleLoginClick}
                          className="bg-white/10 backdrop-blur-md border border-white/10 text-white px-5 py-2.5 rounded-full font-bold text-sm hover:bg-white/20 transition-all shadow-lg"
                      >
                          Log In
                      </button>
                  )}
              </div>
          </div>

          {/* Decorative background elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
          
          <div className="max-w-7xl mx-auto px-6 pt-32 pb-32 relative z-10">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
                 {/* Avatar */}
                 <div className="w-32 h-32 md:w-48 md:h-48 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-purple-500 shadow-2xl flex-shrink-0">
                    <img 
                        src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400" 
                        className="w-full h-full object-cover rounded-full border-4 border-slate-900" 
                        alt={agent.name} 
                    />
                 </div>
                 
                 {/* Info */}
                 <div className="text-center md:text-left flex-1 space-y-4">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2">{agent.name}</h1>
                        <p className="text-blue-300 text-lg font-medium flex items-center justify-center md:justify-start gap-2">
                            Licensed Real Estate Agent <span className="w-1 h-1 rounded-full bg-blue-300"></span> Prestige Realty
                        </p>
                    </div>

                    <p className="text-slate-300 max-w-2xl text-lg leading-relaxed mx-auto md:mx-0">
                        Helping families find their dream homes across the region. Specializing in luxury properties and first-time buyers with over 10 years of experience.
                    </p>
                    
                    <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
                        <a href={`tel:${agent.phone}`} className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-all text-sm font-semibold border border-white/10">
                            <Phone size={16} className="text-blue-400" /> {agent.phone}
                        </a>
                        <a href={`mailto:${agent.email}`} className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-all text-sm font-semibold border border-white/10">
                            <Mail size={16} className="text-blue-400" /> {agent.email}
                        </a>
                        <button onClick={handleShare} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-full transition-all text-sm font-bold shadow-lg shadow-blue-900/50">
                            <Share2 size={16} /> {copied ? 'Link Copied!' : 'Share Profile'}
                        </button>
                    </div>

                    <div className="flex justify-center md:justify-start gap-6 pt-4 text-slate-400">
                        <a href="#" className="hover:text-white transition-colors"><Linkedin size={20} /></a>
                        <a href="#" className="hover:text-white transition-colors"><Facebook size={20} /></a>
                        <a href="#" className="hover:text-white transition-colors"><Instagram size={20} /></a>
                        <a href="#" className="hover:text-white transition-colors"><Globe size={20} /></a>
                    </div>
                 </div>

                 {/* Stats Box (Desktop) */}
                 <div className="hidden lg:block bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 min-w-[200px]">
                     <div className="text-center space-y-4">
                         <div>
                             <p className="text-3xl font-bold text-white">{properties.length}</p>
                             <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Active Listings</p>
                         </div>
                         <div className="w-full h-px bg-white/10"></div>
                         <div>
                             <p className="text-3xl font-bold text-white">128</p>
                             <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Sold Homes</p>
                         </div>
                     </div>
                 </div>
              </div>
          </div>
       </div>

       {/* Listings Grid Section */}
       <div className="max-w-7xl mx-auto px-6 -mt-24 pb-24 relative z-20">
          <div className="flex items-center gap-3 mb-8 ml-2">
             <div className="h-8 w-1 bg-blue-500 rounded-full"></div>
             <h2 className="text-2xl font-bold text-white text-shadow-sm">Featured Properties</h2>
             <span className="bg-white/20 backdrop-blur px-2 py-0.5 rounded-full text-xs font-bold text-white">{properties.length}</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {sortedProperties.map(prop => (
                <div key={prop.id} className={`bg-white rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl transition-all duration-300 group flex flex-col h-full ${prop.status === PropertyStatus.SOLD ? 'opacity-90 grayscale-[0.3] hover:grayscale-0' : 'hover:scale-[1.02]'}`}>
                    {/* Image Area */}
                    <div className="h-72 relative overflow-hidden bg-gray-200">
                        <img 
                            src={prop.teaserImage} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" 
                            alt={prop.address} 
                        />
                        
                        {/* Status Badge */}
                        <div className="absolute top-4 left-4 pointer-events-none">
                            <span className={`${getStatusColor(prop.status)} backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm flex items-center gap-1.5`}>
                                {prop.status === PropertyStatus.ACTIVE && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>}
                                {prop.status}
                            </span>
                        </div>

                        {/* Like Button - Top Right */}
                        <button 
                            onClick={(e) => handleToggleWishlist(e, prop.id)}
                            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/20 backdrop-blur-md border border-white/10 text-white hover:bg-black/40 hover:scale-110 transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                            title={wishlist.includes(prop.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                        >
                            <Heart size={20} className={wishlist.includes(prop.id) ? "fill-red-500 text-red-500" : "text-white"} />
                        </button>

                        {/* Price Badge - Handles Sold Logic */}
                        <div className="absolute bottom-4 right-4 pointer-events-none">
                             {getPriceDisplay(prop)}
                        </div>

                        {/* Overlay Gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 pointer-events-none"></div>
                    </div>

                    {/* Content Area */}
                    <div className="p-6 flex flex-col flex-1">
                        <div className="mb-4">
                            <h3 className="font-bold text-xl text-slate-900 mb-2 leading-tight group-hover:text-blue-600 transition-colors">{prop.address}</h3>
                            <p className="text-slate-500 flex items-center gap-1.5 text-sm font-medium">
                                <MapPin size={16} className="text-slate-400" /> {prop.city}, {prop.state}
                            </p>
                        </div>
                        
                        <div className="flex items-center justify-between py-4 border-t border-slate-100 mb-6">
                            <div className="text-center flex-1 border-r border-slate-100 last:border-0">
                                <div className="text-slate-900 font-bold flex items-center justify-center gap-1.5">
                                    <Bed size={18} className="text-blue-500" /> {prop.beds}
                                </div>
                                <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mt-1">Beds</div>
                            </div>
                            <div className="text-center flex-1 border-r border-slate-100 last:border-0">
                                <div className="text-slate-900 font-bold flex items-center justify-center gap-1.5">
                                    <Bath size={18} className="text-blue-500" /> {prop.baths}
                                </div>
                                <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mt-1">Baths</div>
                            </div>
                            <div className="text-center flex-1">
                                <div className="text-slate-900 font-bold flex items-center justify-center gap-1.5">
                                    <ExternalLink size={18} className="text-blue-500" /> {prop.sqft.toLocaleString()}
                                </div>
                                <div className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mt-1">SqFt</div>
                            </div>
                        </div>

                        <button 
                            onClick={() => onNavigate(`/property/${prop.id}`)}
                            className="mt-auto w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-lg group-hover:shadow-blue-200"
                        >
                            View Details <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
             ))}
             
             {properties.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white rounded-3xl shadow-sm border border-slate-100">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MapPin className="text-slate-300" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No Listings Found</h3>
                    <p className="text-slate-400">This agent currently has no active properties listed.</p>
                </div>
             )}
          </div>
       </div>

       {/* Footer */}
       <footer className="bg-white border-t border-gray-200 py-12 mt-12">
            <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="text-slate-900 w-5 h-5" />
                    <span className="font-bold text-slate-900">OpenHouse24/7</span>
                </div>
                <p className="text-sm text-slate-500">© 2024. Powered by OpenHouse24/7 for {agent.name}.</p>
                <div className="flex gap-6 text-sm font-medium text-slate-500">
                    <a href="#" className="hover:text-slate-900">Privacy</a>
                    <a href="#" className="hover:text-slate-900">Terms</a>
                    <a href="#" className="hover:text-slate-900">Contact</a>
                </div>
            </div>
       </footer>

       {/* Auth Modal */}
       <OtpModal 
          isOpen={authModalOpen} 
          onClose={() => setAuthModalOpen(false)} 
          initialTab={authTab}
          onSuccess={handleAuthSuccess}
       />

       {/* Visitor Hub */}
       {localVisitor && (
           <VisitorHubModal 
                isOpen={hubModalOpen}
                onClose={() => setHubModalOpen(false)}
                visitor={localVisitor}
                onUpdate={handleProfileUpdate}
                onNavigate={onNavigate}
                onSignOut={handleSignOut}
                notify={(type, msg) => console.log(msg)} // Replace with real toast trigger if available
           />
       )}

    </div>
  );
};