import React, { useEffect, useState } from 'react';
import { Property, Lead, Realtor, ServiceType, Product, IconName, PropertyStatus } from '../types';
import { fetchProperties, fetchLeads, getRealtorProfile, deleteProperty, updateRealtorProfile, fetchProducts, updateLead, updateProperty } from '../services/mockApi';
import { CreateListingModal } from './CreateListingModal';
import { QrCodeModal } from './QrCodeModal';
import { ServiceOrderModal } from './ServiceOrderModal';
import { Plus, QrCode, TrendingUp, Users, Eye, MoreHorizontal, Phone, Search, FileText, Calendar, Filter, Download, Trash2, Edit, ExternalLink, User, Mail, Save, Loader2, CreditCard, CheckCircle2, Shield, Zap, Camera, Box, PenTool, MapPin, Sun, Droplet, Star, Clock, X, MessageSquare, ArrowRight, Tag, Tablet, ClipboardList, RefreshCw, Globe, Bell, ShoppingBag, Check, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface RealtorDashboardProps {
  activeTab: string;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  onNavigate: (path: string) => void;
}

const IconMapper: React.FC<{ name: IconName, className?: string, size?: number }> = ({ name, className, size }) => {
    switch (name) {
        case 'Camera': return <Camera className={className} size={size} />;
        case 'Box': return <Box className={className} size={size} />;
        case 'PenTool': return <PenTool className={className} size={size} />;
        case 'MapPin': return <MapPin className={className} size={size} />;
        case 'Sun': return <Sun className={className} size={size} />;
        case 'Zap': return <Zap className={className} size={size} />;
        case 'Droplet': return <Droplet className={className} size={size} />;
        default: return <Star className={className} size={size} />;
    }
};

export const RealtorDashboard: React.FC<RealtorDashboardProps> = ({ activeTab, notify, onNavigate }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [realtor, setRealtor] = useState<Realtor | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'All' | 'New' | 'Contacted' | 'Qualified' | 'Closed'>('All');
  const [isMenuOpen, setIsMenuOpen] = useState<string | null>(null);

  // CRM State
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [crmNote, setCrmNote] = useState('');
  const [interactionSummary, setInteractionSummary] = useState('');
  const [followUpDays, setFollowUpDays] = useState<number | 'custom'>(3);
  const [customDate, setCustomDate] = useState('');

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [propertyToEdit, setPropertyToEdit] = useState<Property | null>(null);
  const [qrModalData, setQrModalData] = useState<{isOpen: boolean, propertyId: string, address: string}>({
    isOpen: false,
    propertyId: '',
    address: ''
  });
  
  // New Service Order Modal State
  const [serviceOrderData, setServiceOrderData] = useState<{isOpen: boolean, product: Product | null}>({
    isOpen: false,
    product: null
  });

  // Sold Price Modal State
  const [soldModalData, setSoldModalData] = useState<{isOpen: boolean, propertyId: string, originalPrice: number}>({
      isOpen: false,
      propertyId: '',
      originalPrice: 0
  });
  const [soldPriceInput, setSoldPriceInput] = useState('');

  const loadData = async () => {
    // Only show full loading state on first mount if data is empty
    if (properties.length === 0) setLoading(true);
    
    const [propsData, leadsData, profileData, productsData] = await Promise.all([
      fetchProperties('agent-1'),
      fetchLeads('agent-1'),
      getRealtorProfile(),
      fetchProducts()
    ]);
    setProperties(propsData);
    setLeads(leadsData);
    setRealtor(profileData);
    setProducts(productsData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSuccess = () => {
    setIsCreateModalOpen(false);
    setPropertyToEdit(null);
    loadData();
  };
  
  const handleEditClick = (prop: Property) => {
      setPropertyToEdit(prop);
      setIsCreateModalOpen(true);
      setIsMenuOpen(null);
  };

  const handleCloseModal = () => {
      setIsCreateModalOpen(false);
      setPropertyToEdit(null);
  };

  const openQrModal = (prop: Property) => {
    setQrModalData({
      isOpen: true,
      propertyId: prop.id,
      address: prop.address
    });
  };

  const handleDeleteProperty = async (id: string) => {
    if (confirm('Are you sure you want to delete this listing?')) {
        const success = await deleteProperty(id);
        if (success) {
            notify('success', 'Property deleted successfully');
            loadData();
        } else {
            notify('error', 'Failed to delete property');
        }
    }
    setIsMenuOpen(null);
  };

  const handleStatusChange = async (id: string, status: PropertyStatus) => {
      setIsMenuOpen(null);
      
      if (status === PropertyStatus.SOLD) {
          const prop = properties.find(p => p.id === id);
          if (prop) {
              setSoldModalData({
                  isOpen: true,
                  propertyId: id,
                  originalPrice: prop.price
              });
              setSoldPriceInput(prop.price.toString());
          }
          return;
      }

      const updated = await updateProperty(id, { status });
      if (updated) {
          setProperties(prev => prev.map(p => p.id === id ? { ...p, status } : p));
          notify('success', `Listing marked as ${status}`);
      } else {
          notify('error', 'Failed to update status');
      }
  };

  const handleConfirmSold = async (e: React.FormEvent) => {
      e.preventDefault();
      const { propertyId } = soldModalData;
      const price = Number(soldPriceInput);
      
      if (!price || price < 0) {
          notify('error', 'Please enter a valid sold price');
          return;
      }

      const updated = await updateProperty(propertyId, { 
          status: PropertyStatus.SOLD,
          soldPrice: price,
          soldDate: new Date().toISOString(),
          openHouseSchedule: '' // Deactivate Open House
      });

      if (updated) {
          setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status: PropertyStatus.SOLD, soldPrice: price, openHouseSchedule: '' } : p));
          notify('success', `Property marked as Sold for $${price.toLocaleString()}`);
          setSoldModalData({ isOpen: false, propertyId: '', originalPrice: 0 });
      } else {
          notify('error', 'Failed to update property');
      }
  };

  const handleBilling = () => {
      onNavigate('/dashboard/billing');
  };

  const handleDownloadCsv = () => {
      const headers = ['Name', 'Phone', 'Property ID', 'Status', 'Date', 'Notes'];
      const rows = leads.map(l => [l.name, l.phone, l.propertyId, l.status, l.timestamp, l.notes || '']);
      const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "leads_export.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      notify('success', 'Leads CSV exported');
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(leadSearch.toLowerCase()) || lead.phone.includes(leadSearch);
    const matchesStatus = leadStatusFilter === 'All' || lead.status === leadStatusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-[500px]">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-8 w-8 bg-blue-200 rounded-full mb-4"></div>
        <div className="text-gray-400 font-medium">Loading your workspace...</div>
      </div>
    </div>
  );

  const chartData = properties.map(p => ({
    name: p.address.split(' ')[0],
    Scans: p.views,
    Leads: p.leads
  }));

  // Helper for listing limit logic
  const getListingLimit = () => {
      if (realtor?.customListingLimit !== undefined) return realtor.customListingLimit;
      const tier = realtor?.subscriptionTier || 'Starter';
      if (tier === 'Starter') return 2;
      if (tier === 'Growth') return 5;
      if (tier === 'Pro') return 15;
      return 999; // Enterprise
  };
  
  const listingLimit = getListingLimit();

  // --- CRM ACTIONS ---

  const handleStatusUpdate = async (leadId: string, newStatus: any) => {
    const success = await updateLead(leadId, { status: newStatus });
    if(success) {
        setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
        if(selectedLead && selectedLead.id === leadId) {
            setSelectedLead(prev => prev ? { ...prev, status: newStatus } : null);
        }
        notify('success', `Lead status updated to ${newStatus}`);
    }
  };

  const handleSaveNote = async () => {
      if(!selectedLead) return;
      
      const updatedNotes = selectedLead.notes ? `${selectedLead.notes}\n\n${crmNote}` : crmNote;
      const success = await updateLead(selectedLead.id, { notes: updatedNotes });
      
      if(success) {
          setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, notes: updatedNotes } : l));
          setSelectedLead(prev => prev ? { ...prev, notes: updatedNotes } : null);
          setCrmNote('');
          notify('success', 'Note added to lead');
      }
  };

  const handleSetReminder = async () => {
      if (!selectedLead) return;
      
      let isoDate = '';
      let displayDate = '';

      if (followUpDays === 'custom') {
          if (!customDate) {
              notify('error', 'Please select a date');
              return;
          }
          const d = new Date(customDate);
          // Set to 9 AM on that day
          d.setHours(9, 0, 0, 0);
          isoDate = d.toISOString();
          displayDate = d.toLocaleDateString();
      } else {
          const date = new Date();
          date.setDate(date.getDate() + (followUpDays as number));
          date.setHours(9, 0, 0, 0);
          isoDate = date.toISOString();
          displayDate = date.toLocaleDateString();
      }

      const success = await updateLead(selectedLead.id, { 
          followUpDate: isoDate,
          lastInteraction: interactionSummary || 'Follow-up scheduled'
      });

      if (success) {
          setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, followUpDate: isoDate, lastInteraction: interactionSummary || 'Follow-up scheduled' } : l));
          setSelectedLead(prev => prev ? { ...prev, followUpDate: isoDate, lastInteraction: interactionSummary || 'Follow-up scheduled' } : null);
          setInteractionSummary('');
          notify('success', `Reminder set for ${displayDate}`);
      }
  };

  const openLeadDetails = (lead: Lead) => {
      setSelectedLead(lead);
      setCrmNote('');
      setInteractionSummary('');
      setFollowUpDays(3);
      setCustomDate('');
  };

  // --- SUB-VIEWS ---

  const ListingsView = () => {
    
    const getStatusColor = (status: PropertyStatus) => {
        switch(status) {
            case PropertyStatus.ACTIVE: return 'bg-green-500/90 shadow-green-500/30';
            case PropertyStatus.PENDING: return 'bg-orange-500/90 shadow-orange-500/30';
            case PropertyStatus.SOLD: return 'bg-red-500/90 shadow-red-500/30';
            default: return 'bg-gray-500/80';
        }
    };

    return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-xl font-bold text-slate-900">Active Properties</h2>
           <p className="text-sm text-gray-500">Manage your digital open houses</p>
        </div>
        <div className="flex gap-3">
            <button 
              onClick={() => onNavigate(`/agent/${realtor?.id}`)}
              className="bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-sm"
            >
              <ExternalLink size={18} /> <span className="hidden sm:inline">View Public Profile</span>
            </button>
            <button 
              onClick={() => {
                  if (properties.length >= listingLimit) {
                      notify('error', 'Plan limit reached. Upgrade to add more listings.');
                      return;
                  }
                  setIsCreateModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-200 transform hover:-translate-y-0.5"
            >
              <Plus size={18} /> <span className="hidden sm:inline">New Listing</span>
            </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {properties.map(prop => (
          <div key={prop.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col relative">
            <div 
              className="h-56 bg-gray-200 relative overflow-hidden cursor-pointer"
              onClick={() => onNavigate(`/property/${prop.id}`)}
            >
              <img src={prop.teaserImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="home" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
              
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-bold text-slate-900 shadow-sm">
                ${(prop.price / 1000000).toFixed(2)}M
              </div>
              
              {/* Overlay view icon on hover */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                 <div className="bg-white/20 backdrop-blur-md border border-white/50 text-white px-4 py-2 rounded-full font-bold flex items-center gap-2">
                    <Eye size={16} /> View Listing
                 </div>
              </div>

              <div className="absolute bottom-4 left-4 text-white">
                <div className="flex items-center gap-2 mb-1">
                   <span className={`px-2 py-0.5 ${getStatusColor(prop.status)} backdrop-blur rounded text-[10px] font-bold uppercase tracking-wider shadow-lg`}>
                       {prop.status}
                   </span>
                </div>
                <h3 className="font-bold text-lg truncate w-64">{prop.address}</h3>
                <p className="text-xs text-gray-300">{prop.city}, {prop.state}</p>
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                 <div className="text-center px-4 py-2 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs text-gray-400 font-bold uppercase">Scans</p>
                    <p className="font-bold text-slate-800 text-lg">{prop.views}</p>
                 </div>
                 <div className="text-center px-4 py-2 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs text-blue-400 font-bold uppercase">Leads</p>
                    <p className="font-bold text-blue-700 text-lg">{prop.leads}</p>
                 </div>
                 <div className="text-center px-4 py-2 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-xs text-gray-400 font-bold uppercase">Conv.</p>
                    <p className="font-bold text-slate-800 text-lg">{((prop.leads / (prop.views || 1)) * 100).toFixed(0)}%</p>
                 </div>
              </div>

              <div className="mt-auto flex items-center gap-2 relative">
                <button 
                  onClick={() => onNavigate(`/property/${prop.id}`)}
                  className="flex-1 bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink size={16} /> View
                </button>
                <button 
                  onClick={() => openQrModal(prop)}
                  className="flex-1 bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-slate-200"
                >
                  <QrCode size={16} /> QR Code
                </button>
                 <button 
                    onClick={() => setIsMenuOpen(isMenuOpen === prop.id ? null : prop.id)}
                    className="px-3 py-3 bg-gray-50 text-gray-400 hover:text-slate-900 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
                 >
                  <MoreHorizontal size={20} />
                </button>
                {isMenuOpen === prop.id && (
                    <div className="absolute right-0 bottom-14 w-48 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-10 animate-in fade-in slide-in-from-bottom-2">
                        <div className="mb-2 px-1">
                            <p className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Set Status</p>
                            {Object.values(PropertyStatus).map(status => (
                                <button 
                                    key={status}
                                    onClick={() => handleStatusChange(prop.id, status)}
                                    className={`w-full text-left px-2 py-1.5 text-xs rounded-lg flex items-center gap-2 mb-1 ${prop.status === status ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    <div className={`w-3 h-3 rounded-full border ${prop.status === status ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                        {prop.status === status && <Check size={10} className="text-white mx-auto" />}
                                    </div>
                                    {status}
                                </button>
                            ))}
                        </div>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button onClick={() => handleEditClick(prop)} className="w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                            <Edit size={14} /> Edit Listing
                        </button>
                        <button onClick={() => handleDeleteProperty(prop.id)} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2">
                            <Trash2 size={14} /> Delete
                        </button>
                    </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {/* Empty State placeholder if needed */}
        {properties.length === 0 && (
           <div className="col-span-2 border-2 border-dashed border-gray-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center text-gray-400">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                 <Plus size={24} />
              </div>
              <p className="font-medium">No listings yet.</p>
              <button onClick={() => setIsCreateModalOpen(true)} className="text-blue-600 font-bold hover:underline mt-2">Create your first listing</button>
           </div>
        )}
      </div>
    </div>
  );
  };

  const OpenHouseView = () => {
      const [selectedPropertyId, setSelectedPropertyId] = useState(properties[0]?.id || '');
      
      const selectedProperty = properties.find(p => p.id === selectedPropertyId);
      const ohLeads = leads.filter(l => l.source === 'Open House' && l.propertyId === selectedPropertyId);

      const handleKioskMode = () => {
          if (selectedPropertyId) {
              // Use internal navigation to keep auth state
              onNavigate(`/visit/${selectedPropertyId}`);
          }
      };

      const handleRefresh = async () => {
          setLoading(true);
          const newLeads = await fetchLeads(realtor?.id || '');
          setLeads(newLeads);
          setLoading(false);
          notify('success', 'Visitor log updated');
      };

      return (
          <div className="space-y-8 animate-in fade-in duration-300">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
                  <div className="max-w-2xl">
                      <h2 className="text-3xl font-bold mb-4">Open House Manager</h2>
                      <p className="text-blue-100 text-lg mb-8">
                          Manage your live event. Set up a sign-in kiosk on a tablet or print a QR code for visitors to scan at the door.
                      </p>
                      
                      <div className="bg-white/10 backdrop-blur-md p-6 rounded-xl border border-white/20">
                          <label className="block text-xs font-bold uppercase text-blue-200 mb-2">Select Active Open House</label>
                          <div className="flex flex-col md:flex-row gap-4">
                              <select 
                                className="flex-1 bg-white text-slate-900 rounded-lg px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-white/50"
                                value={selectedPropertyId}
                                onChange={(e) => setSelectedPropertyId(e.target.value)}
                              >
                                  {properties.map(p => (
                                      <option key={p.id} value={p.id}>{p.address}</option>
                                  ))}
                              </select>
                              <div className="flex gap-2">
                                  <button 
                                    onClick={handleKioskMode}
                                    className="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-50 transition-colors shadow-lg"
                                  >
                                      <Tablet size={20} /> Launch Kiosk
                                  </button>
                                  <button 
                                    onClick={() => selectedProperty && openQrModal(selectedProperty)}
                                    className="bg-blue-500 text-white border border-blue-400 px-6 py-3 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-400 transition-colors"
                                  >
                                      <QrCode size={20} /> QR Code
                                  </button>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Visitor Log */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                      <div>
                          <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                              <ClipboardList className="text-blue-600" /> Visitor Log
                          </h3>
                          <p className="text-sm text-gray-500">Real-time check-ins for {selectedProperty?.address}</p>
                      </div>
                      <button onClick={handleRefresh} className="p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-200 transition-colors">
                          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                      </button>
                  </div>
                  
                  <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                          <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                              <tr>
                                  <th className="p-4 pl-6">Time</th>
                                  <th className="p-4">Visitor Name</th>
                                  <th className="p-4">Phone</th>
                                  <th className="p-4">Status</th>
                                  <th className="p-4 text-right">Actions</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                              {ohLeads.length > 0 ? ohLeads.map(lead => (
                                  <tr key={lead.id} className="hover:bg-blue-50/30 transition-colors">
                                      <td className="p-4 pl-6 text-gray-500 font-mono text-xs">
                                          {new Date(lead.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                      </td>
                                      <td className="p-4 font-bold text-slate-900">{lead.name}</td>
                                      <td className="p-4 text-gray-600">{lead.phone}</td>
                                      <td className="p-4">
                                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wide">
                                              Checked In
                                          </span>
                                      </td>
                                      <td className="p-4 text-right">
                                          <button 
                                            onClick={() => { setLeadSearch(lead.phone); onNavigate('/dashboard/leads'); }}
                                            className="text-blue-600 font-bold hover:underline text-xs"
                                          >
                                              View Details
                                          </button>
                                      </td>
                                  </tr>
                              )) : (
                                  <tr>
                                      <td colSpan={5} className="p-12 text-center text-gray-400">
                                          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                              <Users size={20} />
                                          </div>
                                          <p>No visitors checked in yet.</p>
                                          <p className="text-xs mt-1">Make sure the QR code is displayed at the entrance.</p>
                                      </td>
                                  </tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      );
  };

  const LeadsView = () => {
    // Check for reminders due today or earlier
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    const dueReminders = leads.filter(l => 
        l.followUpDate && new Date(l.followUpDate) <= today && l.status !== 'Closed'
    );

    return (
    <div className="flex gap-6 h-[calc(100vh-140px)] animate-in slide-in-from-bottom-2 duration-300">
       <div className={`flex-1 flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden ${selectedLead ? 'hidden md:flex' : 'flex'}`}>
           <div className="p-6 border-b border-gray-100 bg-white">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
                  <div>
                    <h2 className="font-bold text-lg text-slate-900">Leads CRM</h2>
                    <p className="text-sm text-gray-500">Manage prospects and conversions.</p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative flex-grow">
                      <Search className="absolute left-3 top-2.5 text-gray-400 h-4 w-4" />
                      <input 
                        type="text" 
                        value={leadSearch}
                        onChange={(e) => setLeadSearch(e.target.value)}
                        placeholder="Search leads..." 
                        className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                      />
                    </div>
                    <div className="relative group">
                        <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 text-sm font-medium">
                        <Filter size={16} /> {leadStatusFilter === 'All' ? 'Filter' : leadStatusFilter}
                        </button>
                        <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-xl border border-gray-100 p-1 hidden group-hover:block z-10">
                            {['All', 'New', 'Contacted', 'Qualified', 'Closed'].map(status => (
                                <button 
                                    key={status}
                                    onClick={() => setLeadStatusFilter(status as any)}
                                    className={`w-full text-left px-3 py-2 text-sm rounded-md ${leadStatusFilter === status ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                    <button onClick={handleDownloadCsv} className="p-2 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50" title="Export CSV">
                      <Download size={18} />
                    </button>
                  </div>
              </div>

              {dueReminders.length > 0 && (
                  <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 flex items-center gap-3 animate-in fade-in">
                      <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                          <Bell size={18} />
                      </div>
                      <div className="flex-1">
                          <p className="text-sm font-bold text-orange-800">{dueReminders.length} Follow-ups Due Today</p>
                          <p className="text-xs text-orange-600">Check leads marked with the bell icon.</p>
                      </div>
                  </div>
              )}
           </div>
           
           <div className="overflow-y-auto flex-1">
             <table className="w-full text-left text-sm">
               <thead className="bg-gray-50/80 text-gray-500 font-semibold border-b border-gray-100 sticky top-0 backdrop-blur-sm z-10">
                 <tr>
                   <th className="p-4 pl-6">Prospect Name</th>
                   <th className="p-4">Contact</th>
                   <th className="p-4">Source</th>
                   <th className="p-4">Status</th>
                   <th className="p-4 text-right">Details</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {filteredLeads.length > 0 ? filteredLeads.map(lead => {
                   const isDue = lead.followUpDate && new Date(lead.followUpDate) <= today && lead.status !== 'Closed';
                   
                   return (
                   <tr 
                     key={lead.id} 
                     onClick={() => openLeadDetails(lead)}
                     className={`hover:bg-blue-50/30 transition-colors cursor-pointer group ${selectedLead?.id === lead.id ? 'bg-blue-50/50' : ''}`}
                   >
                     <td className="p-4 pl-6 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                            {lead.name}
                            {isDue && <Bell size={14} className="text-orange-500 fill-orange-500 animate-pulse" />}
                        </div>
                        <div className="mt-1 flex flex-col gap-1 text-[10px] text-gray-400">
                            {lead.notes && <span className="flex items-center gap-1"><FileText size={10} /> Note available</span>}
                            {lead.lastInteraction && (
                                <span className="text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded w-fit max-w-[180px] truncate block" title={lead.lastInteraction}>
                                    Last: {lead.lastInteraction}
                                </span>
                            )}
                        </div>
                     </td>
                     <td className="p-4 text-gray-600 font-mono">{lead.phone}</td>
                     <td className="p-4">
                       <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold border ${lead.source === 'Open House' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                           {lead.source === 'Open House' ? <Users size={10} /> : <Globe size={10} />}
                           {lead.source || 'Web'}
                       </span>
                     </td>
                     <td className="p-4">
                       <select 
                         onClick={(e) => e.stopPropagation()}
                         value={lead.status}
                         onChange={(e) => handleStatusUpdate(lead.id, e.target.value)}
                         className={`px-2 py-1 rounded-lg text-xs font-bold border-none outline-none cursor-pointer hover:ring-2 hover:ring-offset-1 ring-blue-100 transition-all ${
                             lead.status === 'New' ? 'bg-blue-100 text-blue-700' : 
                             lead.status === 'Contacted' ? 'bg-yellow-100 text-yellow-700' : 
                             lead.status === 'Qualified' ? 'bg-purple-100 text-purple-700' :
                             'bg-green-100 text-green-700'
                         }`}
                       >
                           <option value="New">New</option>
                           <option value="Contacted">Contacted</option>
                           <option value="Qualified">Qualified</option>
                           <option value="Closed">Closed</option>
                       </select>
                     </td>
                     <td className="p-4 text-right">
                        <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
                            <ArrowRight className="w-4 h-4" />
                        </button>
                     </td>
                   </tr>
                 )}) : (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-gray-400">
                        <p>No leads found matching "{leadSearch}"</p>
                      </td>
                    </tr>
                 )}
               </tbody>
             </table>
           </div>
       </div>

       {/* Lead Details Panel */}
       {selectedLead && (
           <div className="w-full md:w-96 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden flex flex-col animate-in slide-in-from-right-10 duration-300">
               <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-start">
                  <div>
                      <h3 className="font-bold text-lg text-slate-900">{selectedLead.name}</h3>
                      <p className="text-sm text-gray-500 font-mono">{selectedLead.phone}</p>
                  </div>
                  <button onClick={() => setSelectedLead(null)} className="text-gray-400 hover:text-slate-900">
                      <X size={20} />
                  </button>
               </div>

               <div className="flex-1 overflow-y-auto p-6 space-y-6">
                   <div className="flex gap-2">
                       <a href={`tel:${selectedLead.phone}`} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                           <Phone size={16} /> Call
                       </a>
                       <a href={`sms:${selectedLead.phone}`} className="flex-1 py-2 bg-white border border-gray-200 text-slate-700 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors">
                           <MessageSquare size={16} /> SMS
                       </a>
                   </div>

                   {/* --- REMINDER SECTION --- */}
                   <div className="bg-orange-50 rounded-xl p-4 border border-orange-100 space-y-3">
                       <h4 className="text-xs font-bold uppercase text-orange-800 flex items-center gap-2">
                           <Bell size={14} /> Schedule Follow-up
                       </h4>
                       
                       {selectedLead.followUpDate ? (
                           <div className="flex items-center justify-between text-sm bg-white p-3 rounded-lg border border-orange-200/50">
                               <span className="text-gray-500">Due Date:</span>
                               <span className="font-bold text-orange-700">{new Date(selectedLead.followUpDate).toLocaleDateString()}</span>
                           </div>
                       ) : null}

                       <div className="space-y-2">
                           <label className="text-[10px] font-bold uppercase text-gray-500">Last Talk / Summary</label>
                           <input 
                                type="text"
                                className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none"
                                placeholder="e.g. Discussed financing..."
                                value={interactionSummary}
                                onChange={(e) => setInteractionSummary(e.target.value)}
                           />
                       </div>

                       <div className="space-y-2">
                           <label className="text-[10px] font-bold uppercase text-gray-500">Remind me in</label>
                           <div className="flex gap-2">
                               {[1, 3, 7].map(days => (
                                   <button 
                                        key={days}
                                        onClick={() => { setFollowUpDays(days); setCustomDate(''); }}
                                        className={`flex-1 py-1.5 text-xs font-bold rounded border ${followUpDays === days ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                                   >
                                       {days}d
                                   </button>
                               ))}
                               <button 
                                    onClick={() => setFollowUpDays('custom')}
                                    className={`flex-1 py-1.5 text-xs font-bold rounded border ${followUpDays === 'custom' ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
                               >
                                   Custom
                               </button>
                           </div>
                           
                           {followUpDays === 'custom' && (
                               <div className="animate-in fade-in slide-in-from-top-2 pt-1">
                                   <input 
                                        type="date" 
                                        className="w-full px-3 py-2 text-sm border border-orange-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white text-gray-700"
                                        min={new Date().toISOString().split('T')[0]}
                                        value={customDate}
                                        onChange={(e) => setCustomDate(e.target.value)}
                                   />
                               </div>
                           )}
                       </div>

                       <button 
                            onClick={handleSetReminder}
                            className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-bold transition-colors shadow-sm"
                       >
                           Set Reminder
                       </button>
                   </div>

                   <div className="space-y-4">
                       <h4 className="text-xs font-bold uppercase text-gray-400 tracking-wider">Lead Info</h4>
                       <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                           <div className="flex justify-between">
                               <span className="text-sm text-gray-500">Source</span>
                               <span className="text-sm font-bold text-slate-900 flex items-center gap-1">
                                   {selectedLead.source === 'Open House' ? <Users size={12} className="text-blue-600" /> : <Globe size={12} className="text-purple-600" />}
                                   {selectedLead.source || 'Web'}
                               </span>
                           </div>
                           <div className="flex justify-between">
                               <span className="text-sm text-gray-500">Status</span>
                               <span className="text-sm font-bold text-slate-900">{selectedLead.status}</span>
                           </div>
                           <div className="flex justify-between">
                               <span className="text-sm text-gray-500">Captured</span>
                               <span className="text-sm font-bold text-slate-900">{new Date(selectedLead.timestamp).toLocaleDateString()}</span>
                           </div>
                           <div className="flex justify-between items-center">
                               <span className="text-sm text-gray-500">Verified</span>
                               {selectedLead.verified ? <CheckCircle2 size={16} className="text-green-500" /> : <span className="text-red-500 text-xs">No</span>}
                           </div>
                           <div>
                               <span className="text-sm text-gray-500 block mb-1">Interest</span>
                               <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-100">
                                  <div className="w-10 h-10 rounded bg-gray-200 overflow-hidden flex-shrink-0">
                                      <img src={properties.find(p => p.id === selectedLead.propertyId)?.teaserImage} className="w-full h-full object-cover" />
                                  </div>
                                  <span className="text-xs font-bold text-slate-700 line-clamp-2">
                                    {properties.find(p => p.id === selectedLead.propertyId)?.address}
                                  </span>
                               </div>
                           </div>
                       </div>
                   </div>

                   <div className="space-y-4">
                       <h4 className="text-xs font-bold uppercase text-gray-400 tracking-wider flex items-center gap-2"><FileText size={14} /> Notes & Activity</h4>
                       
                       {selectedLead.notes && (
                           <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 text-sm text-yellow-800 whitespace-pre-wrap">
                               {selectedLead.notes}
                           </div>
                       )}

                       <div>
                           <textarea 
                               className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                               rows={3}
                               placeholder="Add a note..."
                               value={crmNote}
                               onChange={(e) => setCrmNote(e.target.value)}
                           ></textarea>
                           <button 
                               onClick={handleSaveNote}
                               disabled={!crmNote.trim()}
                               className="mt-2 w-full py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors disabled:opacity-50"
                           >
                               Add Note
                           </button>
                       </div>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
  };

  const ServicesView = () => {
      return (
        <div className="space-y-8 animate-in fade-in duration-300">
            <div className="bg-slate-900 text-white rounded-2xl p-8 relative overflow-hidden">
               <div className="relative z-10 max-w-xl">
                 <h2 className="text-3xl font-bold mb-4">Services Marketplace</h2>
                 <p className="text-slate-300 mb-8 text-lg">Order professional photography, 3D tours, and marketing materials for your listings. High-quality assets delivered within 24 hours.</p>
               </div>
               <ShoppingBag className="absolute right-10 bottom-10 text-slate-800 w-64 h-64 -mb-8 -mr-8 opacity-50" />
            </div>

            <div>
                <h3 className="text-xl font-bold text-slate-900 mb-6">Popular Products</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map(product => (
                      <div key={product.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col h-full transform hover:-translate-y-1">
                          <div className="flex justify-between items-start mb-4">
                              <div className="w-14 h-14 bg-gray-50 text-gray-700 rounded-2xl flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                  <IconMapper name={product.icon} size={28} />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2 py-1 rounded border border-gray-200">{product.category}</span>
                          </div>
                          <h3 className="font-bold text-xl text-slate-900 mb-2">{product.name}</h3>
                          <p className="text-sm text-gray-500 mb-6 flex-1 leading-relaxed">{product.description}</p>
                          <div className="flex justify-between items-center border-t border-gray-100 pt-5 mt-auto">
                              <div className="flex flex-col">
                                  <span className="text-xs text-gray-400 font-bold uppercase">Price</span>
                                  <span className="text-2xl font-bold text-slate-900">${product.price}</span>
                              </div>
                              <button 
                                  onClick={() => setServiceOrderData({ isOpen: true, product })}
                                  className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-blue-600 transition-colors shadow-lg shadow-slate-200 flex items-center gap-2"
                              >
                                  <Plus size={16} /> Order
                              </button>
                          </div>
                      </div>
                  ))}
                </div>
            </div>
        </div>
      );
  };

  const SettingsView = () => {
      const [formData, setFormData] = useState({
          name: realtor?.name || '',
          email: realtor?.email || '',
          phone: realtor?.phone || ''
      });
      const [saving, setSaving] = useState(false);

      const handleSave = async (e: React.FormEvent) => {
          e.preventDefault();
          setSaving(true);
          try {
              const updated = await updateRealtorProfile(formData);
              setRealtor(updated);
              notify('success', 'Profile updated successfully');
          } catch (e) {
              notify('error', 'Failed to update profile');
          } finally {
              setSaving(false);
          }
      };

      return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 max-w-2xl mx-auto animate-in fade-in duration-300">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Account Settings</h2>
              
              <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center border-2 border-dashed border-gray-300 cursor-pointer hover:border-blue-500 transition-colors">
                      <User className="text-gray-400" size={32} />
                  </div>
                  <div>
                      <h3 className="font-bold">Profile Photo</h3>
                      <p className="text-sm text-gray-500 mb-2">Upload a professional headshot.</p>
                      <button className="text-blue-600 text-sm font-bold hover:underline">Change Photo</button>
                  </div>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                          <div className="relative">
                            <User className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input 
                                type="text" 
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                            />
                          </div>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input 
                                type="text" 
                                value={formData.phone}
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                            />
                          </div>
                      </div>
                      <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                            />
                          </div>
                      </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 flex justify-end">
                      <button 
                        type="submit" 
                        disabled={saving}
                        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Save Changes
                      </button>
                  </div>
              </form>
          </div>
      );
  };

  const BillingView = () => {
    const currentTier = realtor?.subscriptionTier || 'Starter';
    const listingsUsed = properties.length;
    
    const listingLimit = getListingLimit();
    const isCustomLimit = realtor?.customListingLimit !== undefined;
    
    // Updated Plans based on new pricing
    const plans = [
        {
            name: 'Starter',
            price: 49,
            id: 'Starter',
            features: ['2 Active Listings', 'Basic Analytics', 'Standard Support'],
            recommended: false
        },
        {
            name: 'Growth',
            price: 99,
            id: 'Growth',
            features: ['5 Active Listings', 'Advanced Analytics', 'Priority Support'],
            recommended: true
        },
        {
            name: 'Pro',
            price: 199,
            id: 'Pro',
            features: ['15 Active Listings', 'CRM Integration', 'Dedicated Success Manager'],
            recommended: false
        },
        {
            name: 'Enterprise',
            price: 'Custom',
            id: 'Enterprise',
            features: ['Unlimited Listings', 'API Access', 'White-labeling'],
            recommended: false
        }
    ];

    const handleUpgrade = (planName: string) => {
        if (planName === 'Enterprise') {
            notify('info', 'Sales team notified. We will contact you shortly.');
        } else {
            notify('info', `Redirecting to payment for ${planName} Plan...`);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Subscription & Billing</h2>
                    <p className="text-gray-500">Manage your plan and payment methods.</p>
                </div>
                {realtor?.customDiscount ? (
                    <div className="bg-green-100 text-green-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
                        <Tag size={16} /> {realtor.customDiscount}% Discount Applied
                    </div>
                ) : null}
            </div>

            {/* Current Usage Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1 w-full">
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-2">Current Period Usage</h3>
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-3xl font-bold text-slate-900">{listingsUsed} <span className="text-lg text-gray-400 font-normal">/ {listingLimit === 999 ? '∞' : listingLimit} Listings</span></span>
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">Resets Nov 1st</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div 
                            className={`h-full rounded-full ${listingsUsed > listingLimit * 0.8 ? 'bg-orange-500' : 'bg-blue-600'}`} 
                            style={{ width: `${Math.min((listingsUsed / (listingLimit === 999 ? 100 : listingLimit)) * 100, 100)}%` }}
                        ></div>
                    </div>
                    {isCustomLimit && <p className="text-xs text-blue-500 mt-2 font-bold flex items-center gap-1"><Star size={12} fill="currentColor"/> Custom limit active</p>}
                </div>
                <div className="h-16 w-px bg-gray-100 hidden md:block"></div>
                <div className="flex-shrink-0 flex items-center gap-4 w-full md:w-auto">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <CreditCard size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Payment Method</p>
                        <p className="font-bold text-slate-900">Visa ending in 4242</p>
                    </div>
                    <button className="ml-auto text-blue-600 text-sm font-bold hover:underline">Update</button>
                </div>
            </div>

            {/* Pricing Tiers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {plans.map((plan) => {
                    const isCurrent = currentTier === plan.id;
                    return (
                        <div 
                            key={plan.name} 
                            className={`relative rounded-2xl p-6 border transition-all duration-300 flex flex-col ${
                                isCurrent 
                                ? 'bg-slate-900 text-white border-slate-900 shadow-xl scale-105 z-10' 
                                : 'bg-white border-gray-200 text-slate-900 hover:border-blue-300 hover:shadow-lg'
                            }`}
                        >
                            {plan.recommended && !isCurrent && (
                                <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-wider">
                                    Best Value
                                </div>
                            )}
                            {isCurrent && (
                                <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-wider flex items-center gap-1">
                                    <CheckCircle2 size={12} /> Active
                                </div>
                            )}

                            <h3 className={`text-xl font-bold mb-2 ${isCurrent ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
                            <div className="mb-6">
                                {plan.price === 'Custom' ? (
                                    <span className="text-3xl font-bold">Contact Us</span>
                                ) : (
                                    <>
                                        <span className="text-4xl font-bold">${plan.price}</span>
                                        <span className={`text-sm ${isCurrent ? 'text-slate-400' : 'text-gray-500'}`}>/month</span>
                                    </>
                                )}
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-sm">
                                        <CheckCircle2 size={16} className={`mt-0.5 flex-shrink-0 ${isCurrent ? 'text-green-400' : 'text-blue-600'}`} />
                                        <span className="text-slate-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button 
                                onClick={() => !isCurrent && handleUpgrade(plan.name)}
                                disabled={isCurrent}
                                className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${
                                    isCurrent 
                                    ? 'bg-slate-800 text-slate-400 cursor-default' 
                                    : plan.name === 'Enterprise' ? 'bg-white border-2 border-slate-900 text-slate-900 hover:bg-slate-50' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200'
                                }`}
                            >
                                {isCurrent ? 'Current Plan' : plan.name === 'Enterprise' ? 'Contact Sales' : `Upgrade to ${plan.name}`}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeTab === 'overview' && 'Dashboard Overview'}
            {activeTab === 'leads' && 'Lead CRM'}
            {activeTab === 'services' && 'Services Marketplace'}
            {activeTab === 'settings' && 'Account Settings'}
            {activeTab === 'billing' && 'Subscription & Billing'}
            {activeTab === 'openhouse' && 'Open House Manager'}
          </h1>
          <p className="text-gray-500 mt-1">Welcome back, {realtor?.name}.</p>
        </div>
        
        {/* Quick Tabs Navigation for Mobile/Desktop */}
        <div className="hidden md:flex bg-white p-1 rounded-xl border border-gray-200">
            <button 
                onClick={() => onNavigate('/dashboard/overview')} 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-gray-500 hover:text-slate-900'}`}
            >
                Listings
            </button>
             <button 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'openhouse' ? 'bg-slate-900 text-white' : 'text-gray-500 hover:text-slate-900'}`}
                onClick={() => onNavigate('/dashboard/openhouse')}
            >
                Open House
            </button>
            <button 
                onClick={() => onNavigate('/dashboard/leads')} 
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'leads' ? 'bg-slate-900 text-white' : 'text-gray-500 hover:text-slate-900'}`}
            >
                CRM
            </button>
        </div>
      </div>

      {activeTab === 'overview' && <ListingsView />}
      {activeTab === 'leads' && <LeadsView />}
      {activeTab === 'services' && <ServicesView />}
      {activeTab === 'settings' && <SettingsView />}
      {activeTab === 'billing' && <BillingView />}
      {(activeTab === 'openhouse') && <OpenHouseView />}

      {/* MODALS */}
      <CreateListingModal 
        isOpen={isCreateModalOpen} 
        onClose={handleCloseModal}
        onSuccess={handleCreateSuccess}
        notify={notify}
        initialData={propertyToEdit}
      />
      
      {qrModalData.isOpen && (
        <QrCodeModal 
          isOpen={qrModalData.isOpen}
          onClose={() => setQrModalData({...qrModalData, isOpen: false})}
          propertyId={qrModalData.propertyId}
          address={qrModalData.address}
          notify={notify}
          onNavigate={onNavigate}
        />
      )}

      {serviceOrderData.isOpen && serviceOrderData.product && (
          <ServiceOrderModal 
            isOpen={serviceOrderData.isOpen}
            onClose={() => setServiceOrderData({ isOpen: false, product: null })}
            serviceType={serviceOrderData.product.category}
            productName={serviceOrderData.product.name}
            productId={serviceOrderData.product.id}
            price={serviceOrderData.product.price}
            properties={properties}
            agentId={realtor?.id || ''}
            agentName={realtor?.name || ''}
            notify={notify}
          />
      )}

      {soldModalData.isOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="text-lg font-bold text-slate-900">Mark as Sold</h3>
                      <button onClick={() => setSoldModalData({...soldModalData, isOpen: false})} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                  </div>
                  <form onSubmit={handleConfirmSold} className="p-6">
                      <p className="text-sm text-gray-500 mb-6">Congratulations! Please enter the final sold price. This will also close any active open houses for this listing.</p>
                      <div className="mb-6">
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Sold Price</label>
                          <div className="relative">
                              <DollarSign className="absolute left-3 top-2.5 text-gray-400 h-5 w-5" />
                              <input 
                                  autoFocus
                                  type="number" 
                                  value={soldPriceInput} 
                                  onChange={(e) => setSoldPriceInput(e.target.value)}
                                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none font-bold text-lg"
                                  placeholder="0"
                              />
                          </div>
                          {Number(soldPriceInput) > 0 && (
                              <div className={`text-xs mt-2 font-bold ${Number(soldPriceInput) >= soldModalData.originalPrice ? 'text-green-600' : 'text-red-500'}`}>
                                  {Number(soldPriceInput) >= soldModalData.originalPrice ? '+' : ''}
                                  ${(Number(soldPriceInput) - soldModalData.originalPrice).toLocaleString()} difference
                              </div>
                          )}
                      </div>
                      <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setSoldModalData({...soldModalData, isOpen: false})} className="px-4 py-2 text-slate-600 font-bold hover:bg-gray-100 rounded-lg">Cancel</button>
                          <button type="submit" className="px-6 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-lg shadow-green-200">Confirm Sold</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};