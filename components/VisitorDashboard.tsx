import React, { useEffect, useState } from 'react';
import { Property, Realtor, Visitor } from '../types';
import { fetchPropertiesByIds, fetchAgentsByIds, updateVisitorProfile } from '../services/mockApi';
import { Heart, MapPin, Bed, Bath, ArrowRight, User, Mail, Save, Loader2, UserPlus, Phone, ExternalLink } from 'lucide-react';

interface VisitorDashboardProps {
  activeTab: string;
  user: Visitor;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  onNavigate: (path: string) => void;
  onProfileUpdate: (user: Visitor) => void;
}

export const VisitorDashboard: React.FC<VisitorDashboardProps> = ({ activeTab, user, notify, onNavigate, onProfileUpdate }) => {
  const [wishlistProps, setWishlistProps] = useState<Property[]>([]);
  const [followingAgents, setFollowingAgents] = useState<Realtor[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Profile Form State
  const [profileForm, setProfileForm] = useState({
      name: user.name,
      email: user.email || '',
      city: user.city,
      phone: user.phone
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (activeTab === 'wishlist') {
          const props = await fetchPropertiesByIds(user.wishlist);
          setWishlistProps(props);
      } else if (activeTab === 'following') {
          const agents = await fetchAgentsByIds(user.following);
          setFollowingAgents(agents);
      }
      setLoading(false);
    };
    loadData();
  }, [activeTab, user.wishlist, user.following]);

  const handleProfileSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
          const updated = await updateVisitorProfile(user.id, profileForm);
          if (updated) {
              onProfileUpdate(updated);
              notify('success', 'Profile updated successfully');
          }
      } catch (e) {
          notify('error', 'Failed to update profile');
      } finally {
          setSaving(false);
      }
  };

  const WishlistView = () => (
      <div className="space-y-6 animate-in fade-in duration-300">
          <div>
              <h2 className="text-2xl font-bold text-slate-900">My Wishlist</h2>
              <p className="text-slate-500">Properties you have saved or liked.</p>
          </div>

          {loading ? (
              <div className="flex justify-center p-12"><Loader2 className="animate-spin text-slate-300" /></div>
          ) : wishlistProps.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                      <Heart size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700">No favorites yet</h3>
                  <p className="text-gray-500 mb-6">Start exploring properties to build your collection.</p>
                  <button onClick={() => onNavigate('/')} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors">
                      Browse Listings
                  </button>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProps.map(prop => (
                      <div key={prop.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition-all group flex flex-col h-full">
                          <div className="h-48 relative overflow-hidden bg-gray-200">
                              <img src={prop.teaserImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={prop.address} />
                              <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-slate-900 shadow-sm">
                                  ${(prop.price / 1000000).toFixed(2)}M
                              </div>
                          </div>
                          <div className="p-5 flex-1 flex flex-col">
                              <h3 className="font-bold text-lg text-slate-900 mb-1">{prop.address}</h3>
                              <p className="text-slate-500 text-sm flex items-center gap-1 mb-4">
                                  <MapPin size={14} /> {prop.city}, {prop.state}
                              </p>
                              
                              <div className="grid grid-cols-3 gap-2 py-3 border-t border-gray-100 mb-4">
                                  <div className="text-center">
                                      <span className="block font-bold text-slate-900 text-sm flex items-center justify-center gap-1"><Bed size={14} className="text-blue-500"/> {prop.beds}</span>
                                      <span className="text-[10px] text-slate-400 uppercase font-bold">Beds</span>
                                  </div>
                                  <div className="text-center border-l border-gray-100">
                                      <span className="block font-bold text-slate-900 text-sm flex items-center justify-center gap-1"><Bath size={14} className="text-blue-500"/> {prop.baths}</span>
                                      <span className="text-[10px] text-slate-400 uppercase font-bold">Baths</span>
                                  </div>
                                  <div className="text-center border-l border-gray-100">
                                      <span className="block font-bold text-slate-900 text-sm">{prop.sqft}</span>
                                      <span className="text-[10px] text-slate-400 uppercase font-bold">SqFt</span>
                                  </div>
                              </div>

                              <button 
                                  onClick={() => onNavigate(`/property/${prop.id}`)}
                                  className="mt-auto w-full py-2.5 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
                              >
                                  View Details <ArrowRight size={16} />
                              </button>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </div>
  );

  const FollowingView = () => (
      <div className="space-y-6 animate-in fade-in duration-300">
          <div>
              <h2 className="text-2xl font-bold text-slate-900">Agents I Follow</h2>
              <p className="text-slate-500">Stay updated with listing agents you trust.</p>
          </div>

          {loading ? (
              <div className="flex justify-center p-12"><Loader2 className="animate-spin text-slate-300" /></div>
          ) : followingAgents.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                      <UserPlus size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700">Not following anyone</h3>
                  <p className="text-gray-500">Connect with agents to see their latest listings here.</p>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {followingAgents.map(agent => (
                      <div key={agent.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6">
                          <div className="w-20 h-20 bg-slate-200 rounded-full flex-shrink-0 overflow-hidden">
                              <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200" alt={agent.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                              <h3 className="font-bold text-lg text-slate-900">{agent.name}</h3>
                              <p className="text-sm text-blue-600 font-medium mb-1">Prestige Realty Group</p>
                              <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                                  <span className="flex items-center gap-1"><Phone size={12} /> {agent.phone}</span>
                                  <span>•</span>
                                  <span>{agent.activeListings} Active Listings</span>
                              </div>
                          </div>
                          <button 
                              onClick={() => onNavigate(`/agent/${agent.id}`)}
                              className="p-3 bg-gray-50 text-slate-600 rounded-xl hover:bg-slate-900 hover:text-white transition-colors"
                          >
                              <ExternalLink size={20} />
                          </button>
                      </div>
                  ))}
              </div>
          )}
      </div>
  );

  const SettingsView = () => (
      <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <User size={24} className="text-blue-600" /> Account Profile
              </h2>
              
              <form onSubmit={handleProfileSave} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                          <div className="relative">
                              <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <input 
                                  type="text" 
                                  value={profileForm.name}
                                  onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                          <div className="relative">
                              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <input 
                                  type="text" 
                                  value={profileForm.phone}
                                  onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 cursor-not-allowed"
                                  disabled 
                                  title="Phone number is used for login ID"
                              />
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1 ml-1">Phone cannot be changed as it is your login ID.</p>
                      </div>
                      <div className="md:col-span-2">
                          <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                          <div className="relative">
                              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <input 
                                  type="email" 
                                  value={profileForm.email}
                                  onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                  placeholder="john@example.com" 
                              />
                          </div>
                      </div>
                      <div className="md:col-span-2">
                          <label className="block text-sm font-bold text-gray-700 mb-1">Location / City</label>
                          <div className="relative">
                              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                              <input 
                                  type="text" 
                                  value={profileForm.city}
                                  onChange={(e) => setProfileForm({...profileForm, city: e.target.value})}
                                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                              />
                          </div>
                      </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 flex justify-end">
                      <button 
                          type="submit" 
                          disabled={saving}
                          className="bg-slate-900 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-lg shadow-slate-200"
                      >
                          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Update Profile
                      </button>
                  </div>
              </form>
          </div>
      </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
            {activeTab === 'wishlist' && 'My Collection'}
            {activeTab === 'following' && 'Network'}
            {activeTab === 'settings' && 'Settings'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, {user.name}.</p>
      </div>

      {activeTab === 'wishlist' && <WishlistView />}
      {activeTab === 'following' && <FollowingView />}
      {activeTab === 'settings' && <SettingsView />}
    </div>
  );
};