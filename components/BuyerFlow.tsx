import React, { useEffect, useState } from 'react';
import { Property, AuthState, UserRole, PropertyStatus, Visitor } from '../types';
import { fetchPropertyById, submitLead, getRealtorProfile, toggleWishlist, toggleFollow } from '../services/mockApi';
import { OtpModal } from './OtpModal';
import { VisitorHubModal } from './VisitorHubModal';
import { MapPin, Bed, Bath, Expand, PlayCircle, Phone, Lock, CheckCircle2, Mail, ShieldCheck, LayoutDashboard, Share2, Smartphone, Info, User, ChevronRight, Image as ImageIcon, Box, X, ChevronLeft, Grid, Calendar, DollarSign, Car, Layers, Star, Heart, Video, LogOut, MessageSquare, ExternalLink, Edit } from 'lucide-react';

interface BuyerFlowProps {
  propertyId: string;
  onNavigate: (path: string) => void;
  authState: AuthState;
  mode?: 'normal' | 'open-house';
  notify?: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const FREE_IMAGE_LIMIT = 5;

const getEmbedUrl = (url: string | undefined) => {
  if (!url) return '';
  if (url.includes('youtube.com/embed/')) return url;
  
  let videoId = '';
  const matchV = url.match(/[?&]v=([^&]+)/);
  if (matchV) {
      videoId = matchV[1];
  } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0];
  } else if (url.includes('youtube.com/live/')) {
      videoId = url.split('live/')[1]?.split('?')[0];
  } else if (url.includes('youtube.com/shorts/')) {
      videoId = url.split('shorts/')[1]?.split('?')[0];
  }
  
  if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  return url;
};

export const BuyerFlow: React.FC<BuyerFlowProps> = ({ propertyId, onNavigate, authState, mode = 'normal', notify }) => {
  const [property, setProperty] = useState<Property | null>(null);
  const [agent, setAgent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // Interactive States
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  
  // UI States
  const [localVisitor, setLocalVisitor] = useState<any>(null);
  const [otpModalTab, setOtpModalTab] = useState<'REGISTER' | 'LOGIN'>('REGISTER');
  const [hubModalOpen, setHubModalOpen] = useState(false);
  
  // Media Toggle State
  const [mediaMode, setMediaMode] = useState<'3d' | 'video'>('3d');

  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Determine effective user (Global Auth or Local Storage)
  const effectiveUser = authState.isAuthenticated ? authState.user : localVisitor;
  const isVisitorLoggedIn = !!effectiveUser;

  useEffect(() => {
    setIsUnlocked(false);
    setShowModal(false);
    setLoading(true);
    window.scrollTo(0, 0);

    // Check for local visitor session immediately
    const storedLead = localStorage.getItem('openhouse_verified_user');
    if (storedLead) {
        try {
            setLocalVisitor(JSON.parse(storedLead));
            setIsUnlocked(true);
        } catch(e) {}
    }

    const loadData = async () => {
      const data = await fetchPropertyById(propertyId);
      setProperty(data || null);
      
      // Smart Default Media
      if (data) {
          if (!data.matterportUrl && data.videoUrl) {
              setMediaMode('video');
          } else {
              setMediaMode('3d');
          }
      }

      if (data) {
          document.title = `${data.address} | Virtual Open House`;
      }

      const agentData = await getRealtorProfile();
      setAgent(agentData);

      // Check unlock status (Realtor/Admin override)
      if (authState.isAuthenticated && authState.role !== UserRole.VISITOR) {
        setIsUnlocked(true); 
      }
      
      // Sync Wishlist state if user data has it
      if (effectiveUser && 'wishlist' in effectiveUser && Array.isArray(effectiveUser.wishlist)) {
          setIsInWishlist(effectiveUser.wishlist.includes(propertyId));
          if(effectiveUser.following && Array.isArray(effectiveUser.following)) {
              setIsFollowing(effectiveUser.following.includes(agentData.id));
          }
      }

      setLoading(false);
    };
    loadData();
    
    return () => {
        document.title = '24/7 Virtual Open House';
    };
  }, [propertyId, authState.isAuthenticated, authState.user]); // Re-run if auth changes

  const handleLoginClick = () => {
      setOtpModalTab('LOGIN');
      setShowModal(true);
  };

  const handleUnlockClick = () => {
    setOtpModalTab('REGISTER');
    setShowModal(true);
  };

  const handleVerificationSuccess = async (name: string, phone: string, city: string, visitor?: any) => {
    if (property) {
      // Only submit lead if it's a new interaction or unlock
      if (!isUnlocked) {
          await submitLead({
            name,
            phone,
            city,
            propertyId: property.id,
            source: mode === 'open-house' ? 'Open House' : 'Web'
          });
      }
      
      // Use full visitor object if available (e.g. from login)
      // Ensure arrays exist to prevent crashes in Hub
      const visitorObj = visitor || { 
          id: `lead-${Date.now()}`,
          name, 
          phone, 
          city, 
          timestamp: Date.now(),
          wishlist: [],
          following: []
      };
      
      // If we got a visitor object (logged in/registered), persist it
      if (visitor) {
          localStorage.setItem('openhouse_verified_user', JSON.stringify(visitorObj));
      } else if (!localVisitor) {
          // If no existing local session, save basic lead info
          localStorage.setItem('openhouse_verified_user', JSON.stringify(visitorObj));
      }
      
      setLocalVisitor(visitorObj);
      setIsUnlocked(true);
      setShowModal(false);
    }
  };

  const handleProfileUpdate = (updatedVisitor: Visitor) => {
      setLocalVisitor(updatedVisitor);
      localStorage.setItem('openhouse_verified_user', JSON.stringify(updatedVisitor));
  };

  const handleInstantUnlock = async () => {
      if (!property || !effectiveUser || !('phone' in effectiveUser)) return;
      
      setLoading(true);
      await submitLead({
          name: effectiveUser.name,
          phone: effectiveUser.phone,
          city: (effectiveUser as any).city || 'Unknown',
          propertyId: property.id,
          source: 'Web'
      });
      setIsUnlocked(true);
      setLoading(false);
  };

  const handleWishlistToggle = async () => {
      if (!isVisitorLoggedIn) {
          handleUnlockClick();
          return;
      }
      if (effectiveUser && 'id' in effectiveUser) {
          await toggleWishlist(effectiveUser.id, propertyId);
          setIsInWishlist(!isInWishlist);
      }
  };

  const handleFollowToggle = async () => {
      if (!isVisitorLoggedIn) {
          handleUnlockClick();
          return;
      }
      if (effectiveUser && 'id' in effectiveUser && agent) {
          await toggleFollow(effectiveUser.id, agent.id);
          setIsFollowing(!isFollowing);
      }
  };

  const handleAgentProfileClick = () => {
    if (property && property.agentId) {
      onNavigate(`/agent/${property.agentId}`);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property?.address || 'Property',
          text: `Check out this property at ${property?.address}`,
          url: window.location.href,
        });
      } catch (err) {
        console.debug('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard');
    }
  };

  // Lightbox Navigation
  const handlePrevImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (lightboxIndex !== null && property?.images) {
          setLightboxIndex(lightboxIndex === 0 ? property.images.length - 1 : lightboxIndex - 1);
      }
  };

  const handleNextImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (lightboxIndex !== null && property?.images) {
          const nextIndex = lightboxIndex === property.images.length - 1 ? 0 : lightboxIndex + 1;
          
          if (!isUnlocked && nextIndex >= FREE_IMAGE_LIMIT) {
              setLightboxIndex(null); 
              handleUnlockClick(); 
              return;
          }

          setLightboxIndex(nextIndex);
      }
  };

  const handleSignOut = () => {
      localStorage.removeItem('openhouse_verified_user');
      setLocalVisitor(null);
      setHubModalOpen(false);
      window.location.reload(); 
  };

  const getStatusColor = (status: PropertyStatus | string) => {
      switch (status) {
          case PropertyStatus.ACTIVE: return 'bg-green-600';
          case PropertyStatus.PENDING: return 'bg-orange-500';
          case PropertyStatus.SOLD: return 'bg-red-600';
          default: return 'bg-slate-600';
      }
  };

  const getPricingDisplay = () => {
      if (!property) return null;
      
      if (property.status === PropertyStatus.SOLD && property.soldPrice) {
          const diff = property.soldPrice - property.price;
          const diffFormatted = Math.abs(diff).toLocaleString();
          
          return (
              <div className="flex flex-col md:block">
                  <div className="flex justify-between md:block items-center">
                      <p className="text-[10px] md:text-xs text-slate-300 font-bold uppercase tracking-widest mb-0 md:mb-1">Sold Price</p>
                      <p className="text-2xl md:text-5xl font-bold tracking-tight text-white">${property.soldPrice.toLocaleString()}</p>
                  </div>
                  <div className={`mt-2 inline-flex items-center px-2 py-1 rounded text-xs font-bold ${diff >= 0 ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>
                      {diff >= 0 ? '+' : '-'}${diffFormatted} {diff >= 0 ? 'Over Asking' : 'Under Asking'}
                  </div>
              </div>
          );
      }
      return (
          <div className="flex md:block justify-between items-center">
              <p className="text-[10px] md:text-xs text-slate-300 font-bold uppercase tracking-widest mb-0 md:mb-1">Asking Price</p>
              <p className="text-2xl md:text-5xl font-bold tracking-tight text-white">${property.price.toLocaleString()}</p>
          </div>
      );
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 text-sm font-medium">Loading property...</p>
      </div>
    </div>
  );

  if (!property) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-bold text-slate-900">Property Not Found</h2>
      <button onClick={() => onNavigate('/')} className="mt-4 text-blue-600 font-bold">Return Home</button>
    </div>
  );

  const galleryImages = property.images && property.images.length > 0 
    ? property.images 
    : [property.teaserImage, property.teaserImage, property.teaserImage, property.teaserImage, property.teaserImage];

  const visibleImages = isUnlocked ? galleryImages : galleryImages.slice(0, FREE_IMAGE_LIMIT);
  
  const displayHighlights = property.highlights && property.highlights.length > 0 
      ? property.highlights 
      : (property.basementDetails || []);

  return (
    <div className="bg-white min-h-screen font-sans text-slate-900 pb-24">
      {/* ... (Hero section) ... */}
      <div className="relative h-[75vh] md:h-[80vh] w-full bg-slate-900 overflow-hidden group">
        {/* Full height background image fixed */}
        <div className="absolute inset-0 w-full h-full">
             <img src={property.teaserImage} className="w-full h-full object-cover opacity-90" alt="Hero" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40"></div>
        </div>
        
        {/* Navigation Overlay */}
        <div className="absolute top-0 left-0 right-0 p-4 md:p-6 flex justify-between items-center z-20">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('/')}>
                <div className="bg-white/10 backdrop-blur-md p-2 rounded-lg border border-white/10"><ShieldCheck className="text-white w-5 h-5" /></div>
                <span className="font-bold text-white tracking-tight hidden md:inline">OpenHouse<span className="text-blue-400">24/7</span></span>
            </div>
            <div className="flex items-center gap-3">
                <button onClick={handleWishlistToggle} className={`bg-black/30 backdrop-blur-md border border-white/10 text-white p-2 rounded-full hover:bg-black/50 transition-all ${isInWishlist ? 'text-red-500 bg-white/20' : ''}`}>
                    <Heart size={20} fill={isInWishlist ? 'currentColor' : 'none'} />
                </button>
                <button onClick={handleShare} className="bg-black/30 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-black/50 transition-all flex items-center gap-2"><Share2 size={16} /> <span className="hidden sm:inline">Share</span></button>
                
                {/* User Avatar / Login */}
                {isVisitorLoggedIn ? (
                    <button 
                        onClick={() => {
                            // If Realtor, go to dashboard. If visitor, open Hub Modal.
                            if (authState.role === UserRole.REALTOR) {
                                onNavigate('/dashboard');
                            } else {
                                setHubModalOpen(true);
                            }
                        }}
                        className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold border-2 border-white shadow-lg hover:scale-105 transition-transform"
                    >
                        {effectiveUser?.name.charAt(0)}
                    </button>
                ) : (
                    <button onClick={handleLoginClick} className="bg-white/10 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-white/20 transition-all">
                        Log In
                    </button>
                )}
            </div>
        </div>
        
        {/* Hero Bottom Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 z-20 text-white bg-gradient-to-t from-black via-black/50 to-transparent">
             <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                   <div className="space-y-3 md:space-y-4">
                      <div className="flex items-center gap-3">
                          <span className={`inline-block px-3 py-1 ${getStatusColor(property.status)} text-white rounded-md text-[10px] md:text-xs font-bold uppercase tracking-wider shadow-lg`}>
                              {property.status}
                          </span>
                          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-md text-[10px] md:text-xs font-bold uppercase tracking-wider border border-white/10">MLS# 829410</span>
                      </div>
                      <div><h1 className="text-3xl md:text-6xl font-bold tracking-tight drop-shadow-md leading-tight">{property.address}</h1><p className="text-base md:text-2xl text-slate-200 flex items-center gap-2 font-medium mt-1"><MapPin className="text-white w-4 h-4 md:w-5 md:h-5" /> {property.city}, {property.state} {property.zip}</p></div>
                   </div>
                   {/* Mobile Price Card: Stacks naturally now */}
                   <div className="mt-2 md:mt-0 bg-black/40 backdrop-blur-xl p-5 md:p-6 rounded-2xl border border-white/15 shadow-2xl transform transition-transform md:hover:scale-105 w-full md:w-auto">
                      {getPricingDisplay()}
                   </div>
                </div>
             </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-10">
           {/* Key Stats */}
           <div className="grid grid-cols-3 gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="text-center space-y-1 border-r border-slate-100"><div className="flex items-center justify-center gap-2 text-slate-900 font-bold text-xl md:text-3xl"><Bed className="text-blue-600" size={24} /> {property.beds}</div><p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wider">Bedrooms</p></div>
                <div className="text-center space-y-1 border-r border-slate-100"><div className="flex items-center justify-center gap-2 text-slate-900 font-bold text-xl md:text-3xl"><Bath className="text-blue-600" size={24} /> {property.baths}</div><p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wider">Bathrooms</p></div>
                <div className="text-center space-y-1"><div className="flex items-center justify-center gap-2 text-slate-900 font-bold text-xl md:text-3xl"><Expand className="text-blue-600" size={24} /> {property.sqft.toLocaleString()}</div><p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wider">Square Feet</p></div>
           </div>
           
           {/* Open House Banner - Only show if not Sold and has schedule */}
           {property.status !== PropertyStatus.SOLD && property.openHouseSchedule && (
               <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
                   <div className="flex items-center gap-3 mb-4">
                       <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                           <Calendar size={20} />
                       </div>
                       <h3 className="font-bold text-lg text-slate-900">Open House</h3>
                   </div>
                   <div className="pl-2 border-l-2 border-blue-200 ml-4 py-1">
                        <p className="text-slate-700 font-medium whitespace-pre-line leading-relaxed pl-4 text-base">
                            {property.openHouseSchedule}
                        </p>
                   </div>
               </div>
           )}

           {/* Property Highlights Section (Uses specific highlights if available) */}
           {displayHighlights.length > 0 && (
               <div className="bg-green-50 rounded-2xl p-6 border border-green-100 shadow-sm">
                   <h3 className="flex items-center gap-2 font-bold text-green-800 uppercase tracking-wider text-xs mb-4">
                       <Star className="fill-green-600 text-green-600" size={16} /> Property Highlights
                   </h3>
                   <div className="flex flex-wrap gap-3">
                       {displayHighlights.map((detail, idx) => (
                           <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-green-200 shadow-sm text-green-700 font-bold text-sm">
                               <CheckCircle2 size={16} className="flex-shrink-0" />
                               {detail}
                           </div>
                       ))}
                   </div>
               </div>
           )}
           
           {/* Virtual Tours & Gate */}
           <div id="media-section" className="scroll-mt-24">
              <div className="flex items-center justify-between mb-6"><h3 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2"><Box className="text-blue-600" size={24} /> Virtual Tours</h3>{!isUnlocked && (<span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100"><Lock size={12} /> Verification Required</span>)}</div>
              
              {/* Aspect Ratio fixed for mobile gate: aspect-[4/5] on mobile, video on desktop */}
              <div className={`w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl relative border border-slate-800 group ${!isUnlocked ? 'aspect-[4/5] md:aspect-video' : 'aspect-video'}`}>
                 {isUnlocked ? (
                     <div className="h-full flex flex-col relative">
                        {/* Control Bar Overlay */}
                        {(property.matterportUrl || property.videoUrl) && (
                            <div className="flex flex-col md:flex-row items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent absolute top-0 left-0 right-0 z-20 gap-4 md:gap-0 pointer-events-none">
                                <div className="flex bg-black/50 p-1 rounded-xl w-full md:w-auto pointer-events-auto">
                                    {property.matterportUrl && (
                                        <button onClick={() => setMediaMode('3d')} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${mediaMode === '3d' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}><Box size={16} /> 3D Tour</button>
                                    )}
                                    {property.videoUrl && (
                                        <button onClick={() => setMediaMode('video')} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${mediaMode === 'video' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}><PlayCircle size={16} /> Video</button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="w-full h-full bg-black">
                            {mediaMode === '3d' && (
                                property.matterportUrl ? (
                                    <iframe src={property.matterportUrl} className="w-full h-full border-none" allowFullScreen loading="lazy"></iframe>
                                ) : (
                                    property.videoUrl ? (
                                        <iframe src={getEmbedUrl(property.videoUrl)} className="w-full h-full border-none" allowFullScreen loading="lazy" title="Virtual Tour"></iframe>
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-slate-500 flex-col">
                                            <Box size={48} className="mb-2 opacity-50"/>
                                            <p>No 3D Tour Available</p>
                                        </div>
                                    )
                                )
                            )}
                            {mediaMode === 'video' && (
                                property.videoUrl ? (
                                    <iframe src={getEmbedUrl(property.videoUrl)} className="w-full h-full border-none" allowFullScreen loading="lazy" title="Virtual Tour"></iframe>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-slate-500 flex-col">
                                        <PlayCircle size={48} className="mb-2 opacity-50"/>
                                        <p>No Video Tour Available</p>
                                    </div>
                                )
                            )}
                        </div>
                     </div>
                 ) : (
                     <div className="absolute inset-0 z-10">
                         <img src={property.teaserImage} className="w-full h-full object-cover opacity-30 blur-sm scale-105" />
                         <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-slate-900/60"></div>
                         
                         {/* Dynamic Gate Content */}
                         <div className="absolute inset-0 flex items-center justify-center p-6">
                            <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-3xl max-w-md w-full text-center shadow-2xl animate-in zoom-in-95 duration-500">
                                <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/30">
                                   <Lock className="text-white w-8 h-8" />
                                </div>
                                
                                {isVisitorLoggedIn ? (
                                    <>
                                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">Welcome Back, {effectiveUser?.name}</h3>
                                        <p className="text-slate-300 mb-8 leading-relaxed text-sm">
                                            Click below to share your contact details with the listing agent and instantly unlock this tour.
                                        </p>
                                        <button 
                                            onClick={handleInstantUnlock}
                                            className="w-full bg-white text-slate-900 hover:bg-blue-50 font-bold py-4 rounded-xl transition-all shadow-xl flex items-center justify-center gap-3"
                                        >
                                            <CheckCircle2 size={20} className="text-blue-600" /> 
                                            <span>Instant Access</span>
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">Premium Tour Locked</h3>
                                        <p className="text-slate-300 mb-8 leading-relaxed text-sm">
                                        Verify your mobile number to unlock the 3D walkthrough, floor plans, and cinematic video.
                                        </p>
                                        <button 
                                            onClick={handleUnlockClick}
                                            className="w-full bg-white text-slate-900 hover:bg-blue-50 font-bold py-4 rounded-xl transition-all shadow-xl flex items-center justify-center gap-3"
                                        >
                                            <Smartphone size={20} className="text-blue-600" /> 
                                            <span>Verify to Unlock</span>
                                        </button>
                                    </>
                                )}
                                
                                <p className="text-[10px] text-slate-500 mt-6 uppercase tracking-widest font-semibold flex items-center justify-center gap-2">
                                    <ShieldCheck size={12} /> Secure & Private
                                </p>
                            </div>
                         </div>
                     </div>
                 )}
              </div>
           </div>

           {/* Gallery Preview */}
           <div className="hidden md:grid grid-cols-4 grid-rows-2 gap-3 h-[450px] rounded-2xl overflow-hidden">
                 <div onClick={() => setLightboxIndex(0)} className="col-span-2 row-span-2 relative group cursor-pointer overflow-hidden"><img src={visibleImages[0]} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Main View" /></div>
                 {visibleImages.slice(1, 4).map((img, idx) => (<div key={idx} onClick={() => setLightboxIndex(idx + 1)} className="col-span-1 row-span-1 relative group cursor-pointer overflow-hidden"><img src={img} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={`View ${idx + 1}`} /></div>))}
                 <div onClick={() => isUnlocked ? setLightboxIndex(4) : handleUnlockClick()} className="col-span-1 row-span-1 relative group cursor-pointer overflow-hidden bg-slate-100">{visibleImages[4] && (<img src={visibleImages[4]} className={`w-full h-full object-cover transition-transform duration-500 ${isUnlocked ? 'group-hover:scale-110' : 'blur-sm opacity-60'}`} alt="Last View" />)}<div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">{isUnlocked ? (<div className="text-center"><span className="font-bold text-lg">View All</span></div>) : (<div className="text-center"><Lock size={20} className="mx-auto mb-1" /><span className="font-bold text-sm">Unlock All</span></div>)}</div></div>
           </div>
           
           {/* Detailed Features */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               <div>
                  <h3 className="text-xl font-bold mb-4 text-slate-900">About this property</h3>
                  <div className="prose prose-slate text-slate-600 leading-relaxed text-sm md:text-base">
                      <p>{property.description}</p>
                  </div>
               </div>
               <div>
                  <h3 className="text-xl font-bold mb-4 text-slate-900">Features & Amenities</h3>
                  
                  {/* Compact Amenities Grid */}
                  <div className="grid grid-cols-2 gap-3">
                      {property.amenities.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all">
                              <CheckCircle2 size={16} className="text-blue-600 flex-shrink-0" />
                              <span className="font-medium text-slate-700 text-sm leading-tight">{item}</span>
                          </div>
                      ))}
                  </div>
                  
                  {/* Basement Features */}
                  {property.basement && property.basement !== 'Unfinished' && (
                      <div className="mt-8 pt-8 border-t border-gray-100">
                           <h4 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wide flex items-center gap-2">
                               <Layers size={16} className="text-slate-400" /> Basement
                           </h4>
                           <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                               <div className="flex items-center gap-2 mb-3">
                                   <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                   <span className="font-bold text-slate-900">{property.basement}</span>
                               </div>
                               {property.basementDetails && property.basementDetails.length > 0 && (
                                   <div className="flex flex-wrap gap-2">
                                       {property.basementDetails.map((detail, idx) => (
                                           <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-white border border-gray-200 text-slate-600 shadow-sm">
                                               {detail}
                                           </span>
                                       ))}
                                   </div>
                               )}
                           </div>
                      </div>
                  )}
               </div>
           </div>
        </div>

        {/* Right Column: Professional Agent Sidebar */}
        <div className="lg:col-span-1 space-y-8">
           <div className="sticky top-24 space-y-6">
              
              {/* Pro Agent Card */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden relative group border border-slate-100">
                  <div className="h-32 bg-gradient-to-r from-blue-900 to-slate-900 relative">
                      <div className="absolute bottom-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
                  </div>
                  
                  <div className="px-6 relative">
                     <div className="absolute -top-16 left-1/2 -translate-x-1/2">
                        <div className="w-32 h-32 rounded-full p-1.5 bg-white shadow-lg cursor-pointer hover:scale-105 transition-transform" onClick={handleAgentProfileClick}>
                            <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400" className="w-full h-full object-cover rounded-full border-4 border-slate-50" alt={agent?.name} />
                            <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-white" title="Online"></div>
                        </div>
                     </div>
                  </div>

                  <div className="pt-20 pb-8 px-6 text-center">
                     <h4 className="text-2xl font-bold text-slate-900 cursor-pointer hover:text-blue-600 transition-colors" onClick={handleAgentProfileClick}>{agent?.name || 'Sarah Jenkins'}</h4>
                     <p className="text-sm text-slate-500 font-medium mb-1">Senior Listing Agent</p>
                     <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-6">Prestige Realty Group</p>
                     
                     <div className="bg-blue-50/50 rounded-xl p-3 mb-6 border border-blue-50">
                         <p className="text-xs text-blue-800 font-medium flex items-center justify-center gap-1">
                             <CheckCircle2 size={12} /> Response time: &lt; 1 hour
                         </p>
                     </div>

                     <div className="space-y-3">
                        {/* Primary Actions */}
                        <div className="grid grid-cols-2 gap-3">
                            <a href={`tel:${agent?.phone}`} className="flex items-center justify-center gap-2 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg active:scale-95">
                                <Phone size={16} /> Call
                            </a>
                            <button className="flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg active:scale-95">
                                <MessageSquare size={16} /> Text
                            </button>
                        </div>
                        
                        <div className="pt-2"></div>

                        {/* View Profile/Listings */}
                        <button 
                            onClick={handleAgentProfileClick}
                            className="w-full py-3 bg-white border border-gray-200 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
                        >
                           <LayoutDashboard size={16} /> View My Listings
                        </button>
                     </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
                      <p className="text-xs text-gray-400">License #829410 • Verified Agent</p>
                  </div>
              </div>
           </div>
        </div>
      </div>

      {/* Mobile Sticky Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40 lg:hidden flex gap-3 shadow-[0_-4px_10px_rgba(0,0,0,0.1)] safe-area-pb">
        {!isUnlocked ? (
            <>
                <a href={`tel:${agent?.phone || ''}`} className="w-14 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center text-slate-600 active:bg-gray-100"><Phone size={24} /></a>
                <button onClick={isVisitorLoggedIn ? handleInstantUnlock : handleUnlockClick} className="flex-1 bg-slate-900 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg animate-pulse">
                    {isVisitorLoggedIn ? <CheckCircle2 size={18} /> : <Lock size={18} />} 
                    {isVisitorLoggedIn ? 'Instant Verify' : 'Verify to Unlock'}
                </button>
            </>
        ) : (
            <>
                <a href={`tel:${agent?.phone}`} className="flex-1 bg-white border border-slate-200 text-slate-900 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2"><Phone size={18} /> Call</a>
                <button className="flex-1 bg-blue-600 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-200"><MessageSquare size={18} /> Text</button>
            </>
        )}
      </div>

      {/* Lightbox (Abbreviated) */}
      {lightboxIndex !== null && (
          <div className="fixed inset-0 z-[60] bg-black flex flex-col animate-in fade-in duration-200">
              <button onClick={() => setLightboxIndex(null)} className="absolute top-4 right-4 z-20 text-white/70 hover:text-white bg-black/20 p-2 rounded-full backdrop-blur-md"><X size={32} /></button>
              <div className="flex-1 flex items-center justify-center relative">
                  <img src={galleryImages[lightboxIndex]} className="max-h-screen max-w-full object-contain" alt="Lightbox View" />
                  <button onClick={handlePrevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 text-white rounded-full hover:bg-black/60 backdrop-blur-md transition-colors"><ChevronLeft size={32} /></button>
                  <button onClick={handleNextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 text-white rounded-full hover:bg-black/60 backdrop-blur-md transition-colors">{!isUnlocked && lightboxIndex === FREE_IMAGE_LIMIT - 1 ? (<Lock size={32} className="text-orange-400" />) : (<ChevronRight size={32} />)}</button>
              </div>
          </div>
      )}

      <OtpModal isOpen={showModal} onClose={() => setShowModal(false)} onSuccess={handleVerificationSuccess} initialTab={otpModalTab} />
      
      {localVisitor && (
          <VisitorHubModal 
            isOpen={hubModalOpen} 
            onClose={() => setHubModalOpen(false)}
            visitor={localVisitor as Visitor}
            onUpdate={handleProfileUpdate}
            onNavigate={onNavigate}
            onSignOut={handleSignOut}
            notify={notify || ((t, m) => console.log(m))}
          />
      )}
    </div>
  );
};