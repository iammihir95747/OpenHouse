import React, { useState, useEffect } from 'react';
import { Visitor, Property, Realtor } from '../types';
import { fetchPropertiesByIds, fetchAgentsByIds, updateVisitorProfile } from '../services/mockApi';
import { X, Heart, User, MapPin, Loader2, Save, LogOut, Bed, Bath, ArrowRight, ExternalLink, UserPlus, Settings } from 'lucide-react';

interface VisitorHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  visitor: Visitor;
  onUpdate: (updatedVisitor: Visitor) => void;
  onNavigate: (path: string) => void;
  onSignOut: () => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
}

export const VisitorHubModal: React.FC<VisitorHubModalProps> = ({ isOpen, onClose, visitor, onUpdate, onNavigate, onSignOut, notify }) => {
  const [activeTab, setActiveTab] = useState<'wishlist' | 'following' | 'profile'>('wishlist');
  const [loading, setLoading] = useState(false);
  
  // Data
  const [wishlistProps, setWishlistProps] = useState<Property[]>([]);
  const [followingAgents, setFollowingAgents] = useState<Realtor[]>([]);
  
  // Profile Form
  const [profileForm, setProfileForm] = useState({
      name: visitor.name || '',
      email: visitor.email || '',
      city: visitor.city || ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
        loadData();
        setProfileForm({
            name: visitor.name || '',
            email: visitor.email || '',
            city: visitor.city || ''
        });
    }
  }, [isOpen, activeTab, visitor]);

  const loadData = async () => {
      setLoading(true);
      if (activeTab === 'wishlist') {
          const ids = visitor.wishlist || [];
          if (ids.length > 0) {
            const props = await fetchPropertiesByIds(ids);
            setWishlistProps(props);
          } else {
            setWishlistProps([]);
          }
      } else if (activeTab === 'following') {
          const ids = visitor.following || [];
          if (ids.length > 0) {
            const agents = await fetchAgentsByIds(ids);
            setFollowingAgents(agents);
          } else {
            setFollowingAgents([]);
          }
      }
      setLoading(false);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
          const updated = await updateVisitorProfile(visitor.id, profileForm);
          if (updated) {
              onUpdate(updated);
              notify('success', 'Profile updated successfully');
          }
      } catch (e) {
          notify('error', 'Failed to update profile');
      } finally {
          setSaving(false);
      }
  };

  const handlePropertyClick = (id: string) => {
      onClose();
      onNavigate(`/property/${id}`);
  };

  const handleAgentClick = (id: string) => {
      onClose();
      onNavigate(`/agent/${id}`);
  };

  const formatPrice = (price: number) => {
      if (price >= 2000000) {
          return `$${(price / 1000000).toFixed(2)}M`;
      }
      return `$${price.toLocaleString()}`;
  };

  if (!isOpen) return null;

  const wishlistCount = (visitor.wishlist || []).length;
  const followingCount = (visitor.following || []).length;

  // Tabs Configuration
  const tabs = [
      { id: 'wishlist', label: 'My Collection', icon: Heart, count: wishlistCount },
      { id: 'following', label: 'Agents', icon: UserPlus, count: followingCount },
      { id: 'profile', label: 'Settings', icon: Settings, count: 0 },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-5xl h-[650px] rounded-2xl shadow-2xl overflow-hidden flex animate-in zoom-in-95 duration-200 border border-slate-200">
        
        {/* Sidebar */}
        <div className="w-64 bg-slate-50 border-r border-gray-200 flex flex-col flex-shrink-0">
            <div className="p-6 border-b border-gray-200/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-lg shadow-md">
                        {(visitor.name || 'G').charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                        <h2 className="font-bold text-slate-900 truncate">{visitor.name || 'Guest'}</h2>
                        <p className="text-xs text-gray-500 font-mono truncate">{visitor.phone}</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                            activeTab === tab.id 
                            ? 'bg-white text-blue-600 shadow-sm border border-gray-100' 
                            : 'text-gray-500 hover:bg-gray-100/50 hover:text-slate-900'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <tab.icon size={18} />
                            <span>{tab.label}</span>
                        </div>
                        {tab.count > 0 && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === tab.id ? 'bg-blue-50 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <button 
                    onClick={onSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl text-sm font-bold transition-colors"
                >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
            
            {/* Header / Close Button */}
            <div className="absolute top-4 right-4 z-10">
                <button onClick={onClose} className="p-2 text-gray-400 hover:text-slate-900 hover:bg-gray-100 rounded-full transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-3xl mx-auto">
                    
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-slate-900">
                            {activeTab === 'wishlist' && 'Your Collection'}
                            {activeTab === 'following' && 'Following Agents'}
                            {activeTab === 'profile' && 'Account Settings'}
                        </h1>
                        <p className="text-slate-500">
                            {activeTab === 'wishlist' && 'Manage your saved properties and tours.'}
                            {activeTab === 'following' && 'Stay updated with your favorite agents.'}
                            {activeTab === 'profile' && 'Update your contact details and preferences.'}
                        </p>
                    </div>

                    {activeTab === 'wishlist' && (
                        <div className="space-y-6">
                            {loading ? (
                                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gray-300" size={32} /></div>
                            ) : wishlistProps.length === 0 ? (
                                <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-2xl">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                        <Heart size={32} />
                                    </div>
                                    <p className="text-gray-500 font-medium">Your wishlist is empty.</p>
                                    <button onClick={() => { onClose(); onNavigate('/'); }} className="text-blue-600 text-sm font-bold hover:underline mt-2">Browse Homes</button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {wishlistProps.map(prop => (
                                        <div key={prop.id} onClick={() => handlePropertyClick(prop.id)} className="bg-white rounded-xl border border-gray-200 overflow-hidden cursor-pointer hover:shadow-lg hover:border-blue-200 transition-all group flex flex-col h-full">
                                            <div className="h-48 relative overflow-hidden bg-gray-100">
                                                <img src={prop.teaserImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={prop.address} />
                                                <div className="absolute top-3 right-3 bg-white/95 backdrop-blur text-slate-900 text-xs px-2.5 py-1 rounded-md font-bold shadow-sm">
                                                    {formatPrice(prop.price)}
                                                </div>
                                            </div>
                                            <div className="p-4 flex-1 flex flex-col">
                                                <h3 className="font-bold text-slate-900 truncate mb-1">{prop.address}</h3>
                                                <p className="text-xs text-gray-500 mb-4">{prop.city}, {prop.state}</p>
                                                
                                                <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                                                    <div className="flex gap-3 text-xs font-medium text-gray-500">
                                                        <span className="flex items-center gap-1"><Bed size={14} /> {prop.beds}</span>
                                                        <span className="flex items-center gap-1"><Bath size={14} /> {prop.baths}</span>
                                                    </div>
                                                    <span className="text-blue-600 text-xs font-bold flex items-center gap-1 group-hover:underline">
                                                        View <ArrowRight size={12}/>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'following' && (
                        <div className="space-y-6">
                            {loading ? (
                                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gray-300" size={32} /></div>
                            ) : followingAgents.length === 0 ? (
                                <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-2xl">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                                        <UserPlus size={32} />
                                    </div>
                                    <p className="text-gray-500 font-medium">You aren't following any agents yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4">
                                    {followingAgents.map(agent => (
                                        <div key={agent.id} onClick={() => handleAgentClick(agent.id)} className="bg-white p-5 rounded-xl border border-gray-200 flex items-center gap-5 cursor-pointer hover:border-blue-200 hover:shadow-md transition-all">
                                            <div className="w-16 h-16 bg-slate-200 rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-sm">
                                                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200" alt={agent.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-slate-900 text-lg">{agent.name}</h3>
                                                <p className="text-sm text-blue-600 font-medium">Prestige Realty Group</p>
                                                <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                                                    <span>{agent.activeListings} Listings</span>
                                                    <span>•</span>
                                                    <span>Verified Agent</span>
                                                </div>
                                            </div>
                                            <button className="p-2.5 bg-gray-50 text-slate-400 rounded-lg hover:bg-slate-900 hover:text-white transition-colors">
                                                <ExternalLink size={18} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div className="bg-white border border-gray-200 rounded-xl p-8 max-w-xl">
                            <form onSubmit={handleProfileSave} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Contact Details</label>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                            <input 
                                                type="text" 
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                value={profileForm.name}
                                                onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <input 
                                                type="email" 
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                value={profileForm.email}
                                                onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                                                placeholder="Optional"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                            <input 
                                                type="text" 
                                                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                                value={profileForm.city}
                                                onChange={(e) => setProfileForm({...profileForm, city: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 flex justify-end">
                                    <button 
                                        type="submit"
                                        disabled={saving}
                                        className="bg-slate-900 text-white font-bold px-6 py-2.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2 disabled:opacity-70"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Update Profile
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                </div>
            </div>
        </div>
      </div>
    </div>
  );
};