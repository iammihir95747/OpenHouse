import React, { useEffect, useState } from 'react';
import { Users, DollarSign, Activity, ArrowUpRight, ArrowRight, MoreVertical, Package, MapPin, Search, Filter, Shield, AlertTriangle, ClipboardList, ShoppingBag, Plus, Trash2, Edit2, CheckCircle2, Camera, Box, PenTool, Sun, Zap, Droplet, Star, User, Phone, Mail, X, CreditCard, Tag, Settings, Calendar, LogIn, Ban, Globe, Loader2, Save } from 'lucide-react';
import { AdminStats, Realtor, Transaction, ServiceOrder, Product, IconName } from '../types';
import { fetchAdminStats, fetchAllUsers, fetchTransactions, fetchServiceOrders, updateServiceOrder, fetchProducts, createProduct, deleteProduct, updateProduct, deleteUser, updateUser } from '../services/mockApi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';

interface AdminDashboardProps {
  activeTab: string;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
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

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ activeTab, notify }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<Realtor[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');

  // Modals & Active Action States
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [activeActionUserId, setActiveActionUserId] = useState<string | null>(null);

  // User Edit Modal State
  const [editingUser, setEditingUser] = useState<Realtor | null>(null);
  const [userForm, setUserForm] = useState<Partial<Realtor>>({});
  const [userModalOpen, setUserModalOpen] = useState(false);

  // Form State for Products
  const [productForm, setProductForm] = useState<Omit<Product, 'id'>>({
      name: '',
      description: '',
      price: 0,
      icon: 'Camera',
      category: 'Photography'
  });
  const [isCustomCategory, setIsCustomCategory] = useState(false);

  // Billing State (Lifted Up)
  const [pricing, setPricing] = useState({
      basic: { price: 49, limit: 2 },
      growth: { price: 99, limit: 5 },
      pro: { price: 199, limit: 15 },
      enterprise: { price: 0, limit: 999 }, // Custom
      saleActive: false,
      discount: 20
  });

  const loadData = async () => {
    setLoading(true);
    const [statsData, usersData, txData, ordersData, productsData] = await Promise.all([
      fetchAdminStats(),
      fetchAllUsers(),
      fetchTransactions(),
      fetchServiceOrders(),
      fetchProducts()
    ]);
    setStats(statsData);
    setUsers(usersData);
    setTransactions(txData);
    setOrders(ordersData);
    setProducts(productsData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- HANDLERS ---

  const handleUpdateOrderStatus = async (id: string, status: ServiceOrder['status']) => {
      const success = await updateServiceOrder(id, { status });
      if (success) {
          notify('success', `Order status updated to ${status}`);
          setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
          if (selectedOrder && selectedOrder.id === id) {
              setSelectedOrder(prev => prev ? { ...prev, status } : null);
          }
      }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      try {
          if (editingProduct) {
              await updateProduct(editingProduct.id, productForm);
              setProducts(prev => prev.map(p => p.id === editingProduct.id ? { ...p, ...productForm } : p));
              notify('success', 'Product updated successfully');
          } else {
              const created = await createProduct(productForm);
              setProducts([...products, created]);
              notify('success', 'Service added to catalogue');
          }
          closeProductModal();
      } catch (e) {
          notify('error', 'Failed to save product');
      }
  };

  const handleDeleteProduct = async (id: string) => {
      if(confirm('Are you sure you want to remove this service from the catalogue?')) {
          const success = await deleteProduct(id);
          if (success) {
              notify('success', 'Product removed successfully');
              setProducts(prev => prev.filter(p => p.id !== id));
          }
      }
  };

  const openProductModal = (product?: Product) => {
      if (product) {
          setEditingProduct(product);
          setProductForm({
              name: product.name,
              description: product.description,
              price: product.price,
              icon: product.icon,
              category: product.category
          });
          const knownCategories = ['Photography', '3D', 'Video', 'Signage', 'Marketing'];
          setIsCustomCategory(!knownCategories.includes(product.category));
      } else {
          setEditingProduct(null);
          setProductForm({ name: '', description: '', price: 0, icon: 'Camera', category: 'Photography' });
          setIsCustomCategory(false);
      }
      setProductModalOpen(true);
  };

  const closeProductModal = () => {
      setProductModalOpen(false);
      setEditingProduct(null);
  };

  // User Actions
  const handleUserAction = async (action: 'suspend' | 'activate' | 'delete' | 'login' | 'edit', user: Realtor) => {
      setActiveActionUserId(null); // Close menu
      
      if (action === 'login') {
          alert(`Simulating "Login As ${user.name}"...\n\nIn a production app, this would set an admin override token for the session.`);
          return;
      }

      if (action === 'edit') {
          setEditingUser(user);
          setUserForm({
              name: user.name,
              email: user.email,
              phone: user.phone,
              subscriptionTier: user.subscriptionTier,
              status: user.status,
              customDiscount: user.customDiscount || 0,
              customListingLimit: user.customListingLimit || undefined,
              adminNotes: user.adminNotes || ''
          });
          setUserModalOpen(true);
          return;
      }

      if (action === 'delete') {
          if (confirm(`Are you sure you want to delete ${user.name}? This cannot be undone.`)) {
              await deleteUser(user.id);
              setUsers(prev => prev.filter(u => u.id !== user.id));
              notify('success', 'User deleted');
          }
          return;
      }

      const newStatus = action === 'suspend' ? 'Suspended' : 'Active';
      await updateUser(user.id, { status: newStatus as any });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus as any } : u));
      notify('success', `User ${action === 'suspend' ? 'suspended' : 'activated'}`);
  };

  const handleUserSave = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingUser) return;
      try {
          const updated = await updateUser(editingUser.id, userForm);
          if (updated) {
              setUsers(prev => prev.map(u => u.id === editingUser.id ? updated : u));
              notify('success', 'User profile updated');
              setUserModalOpen(false);
              setEditingUser(null);
          }
      } catch (e) {
          notify('error', 'Failed to update user');
      }
  };

  const handleSavePricing = () => {
      notify('success', 'Pricing tiers updated successfully');
  };

  // Filtering
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading || !stats) return (
    <div className="flex items-center justify-center h-full min-h-[500px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
    </div>
  );

  // --- SUB-VIEWS (Defined as helper functions, NOT components) ---

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-4">
             <div className="bg-green-50 p-3 rounded-xl">
               <DollarSign className="text-green-600 w-6 h-6" />
             </div>
             <span className="flex items-center text-green-600 text-xs font-bold bg-green-50 px-2 py-1 rounded-full">
               <ArrowUpRight size={12} className="mr-1" /> +12.5%
             </span>
           </div>
           <p className="text-slate-500 text-sm font-medium">Monthly Revenue</p>
           <h3 className="text-3xl font-bold text-slate-900 mt-1">${stats.mrr.toLocaleString()}</h3>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-4">
             <div className="bg-blue-50 p-3 rounded-xl">
               <Users className="text-blue-600 w-6 h-6" />
             </div>
             <span className="flex items-center text-blue-600 text-xs font-bold bg-blue-50 px-2 py-1 rounded-full">
               <ArrowUpRight size={12} className="mr-1" /> +8
             </span>
           </div>
           <p className="text-slate-500 text-sm font-medium">Active Realtors</p>
           <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.activeRealtors}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-4">
             <div className="bg-purple-50 p-3 rounded-xl">
               <Activity className="text-purple-600 w-6 h-6" />
             </div>
           </div>
           <p className="text-slate-500 text-sm font-medium">Total Scans</p>
           <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.totalScans.toLocaleString()}</h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
           <div className="flex justify-between items-start mb-4">
             <div className="bg-orange-50 p-3 rounded-xl">
               <ClipboardList className="text-orange-600 w-6 h-6" />
             </div>
             <span className="text-orange-600 text-xs font-bold bg-orange-50 px-2 py-1 rounded-full">{stats.pendingOrders} New</span>
           </div>
           <p className="text-slate-500 text-sm font-medium">Pending Orders</p>
           <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.pendingOrders}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Growth Chart */}
        <div className="lg:col-span-2 bg-slate-900 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[300px]">
           <div className="absolute top-0 right-0 -mt-10 -mr-10 bg-purple-500 w-48 h-48 rounded-full opacity-20 blur-3xl"></div>
           <div>
             <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold">Growth Trajectory</h3>
                    <p className="text-slate-400 text-sm">New agents vs Churn</p>
                </div>
                <div className="flex gap-2 text-xs font-bold">
                    <span className="px-2 py-1 bg-white/10 rounded-lg">Last 6 Months</span>
                </div>
             </div>
             <div className="h-48 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={[
                   {name: 'Jan', val: 10}, {name: 'Feb', val: 15}, {name: 'Mar', val: 12}, 
                   {name: 'Apr', val: 25}, {name: 'May', val: 40}, {name: 'Jun', val: 35}, {name: 'Jul', val: 55}
                 ]}>
                   <defs>
                     <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="#A855F7" stopOpacity={0.8}/>
                       <stop offset="95%" stopColor="#A855F7" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <Tooltip contentStyle={{background: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff'}} itemStyle={{color: '#fff'}} />
                   <Area type="monotone" dataKey="val" stroke="#A855F7" fillOpacity={1} fill="url(#colorVal)" />
                 </AreaChart>
               </ResponsiveContainer>
             </div>
           </div>
           <div className="mt-4 flex gap-6 border-t border-white/10 pt-4">
             <div>
               <p className="text-xs text-slate-400">Target</p>
               <p className="font-bold text-xl">200 <span className="text-sm font-normal text-slate-400">Agents</span></p>
             </div>
             <div>
               <p className="text-xs text-slate-400">Current</p>
               <p className="font-bold text-xl text-green-400">{stats.activeRealtors} <span className="text-sm font-normal text-slate-400">Active</span></p>
             </div>
           </div>
        </div>

        {/* Recent Service Orders Widget */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Recent Service Orders</h3>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[300px]">
                {orders.slice(0, 4).map(order => (
                    <div key={order.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            order.status === 'Completed' ? 'bg-green-100 text-green-600' :
                            order.status === 'Pending' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                            {order.serviceType === 'Photography' ? <Camera size={16} /> : 
                             order.serviceType === '3D' ? <Box size={16} /> : <ClipboardList size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{order.serviceName}</p>
                            <p className="text-xs text-gray-500 truncate">{order.agentName} • {new Date(order.date).toLocaleDateString()}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            order.status === 'Completed' ? 'bg-green-50 text-green-700' :
                            order.status === 'Pending' ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'
                        }`}>{order.status}</span>
                    </div>
                ))}
            </div>
            <div className="p-3 border-t border-gray-100 bg-gray-50 text-center">
                <button className="text-xs font-bold text-blue-600 hover:text-blue-800">View All Orders</button>
            </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-visible">
         <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">User Management</h2>
              <p className="text-sm text-gray-500">Manage realtors, subscriptions and system access.</p>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
               <div className="relative flex-grow md:flex-grow-0">
                  <Search className="absolute left-3 top-2.5 text-gray-400 h-4 w-4" />
                  <input 
                    type="text" 
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search agents..." 
                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none w-full" 
                  />
               </div>
               <button className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-100 flex items-center gap-2">
                 <Filter size={16} /> Filter
               </button>
            </div>
         </div>
         <div className="overflow-visible min-h-[400px]">
           <table className="w-full text-left text-sm">
             <thead className="bg-gray-50/80 text-gray-500 border-b border-gray-100">
               <tr>
                 <th className="px-6 py-4 font-medium">Realtor</th>
                 <th className="px-6 py-4 font-medium">Subscription</th>
                 <th className="px-6 py-4 font-medium">Status</th>
                 <th className="px-6 py-4 font-medium">Joined</th>
                 <th className="px-6 py-4 font-medium">Usage</th>
                 <th className="px-6 py-4 font-medium text-right">Actions</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-100">
               {filteredUsers.length > 0 ? filteredUsers.map(user => (
                 <tr key={user.id} className="hover:bg-purple-50/10 transition-colors group relative">
                   <td className="px-6 py-4">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">
                         {user.name.charAt(0)}
                       </div>
                       <div>
                         <p className="font-bold text-slate-900">{user.name}</p>
                         <p className="text-xs text-gray-500">{user.email}</p>
                       </div>
                     </div>
                   </td>
                   <td className="px-6 py-4">
                     <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                       user.subscriptionTier === 'Enterprise' ? 'bg-slate-900 text-white border-slate-900' :
                       user.subscriptionTier === 'Pro' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                     }`}>
                       {user.subscriptionTier}
                     </span>
                     {user.customDiscount ? <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">-{user.customDiscount}%</span> : null}
                   </td>
                   <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${user.status === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="text-gray-700 font-medium">{user.status}</span>
                      </div>
                   </td>
                   <td className="px-6 py-4 text-gray-500">{new Date(user.joinedDate).toLocaleDateString()}</td>
                   <td className="px-6 py-4 text-gray-600 text-xs">
                     <div className="font-medium">{user.activeListings} Active Listings</div>
                     <div className="text-gray-400">{user.totalLeads} Total Leads</div>
                   </td>
                   <td className="px-6 py-4 text-right relative">
                     <button 
                        onClick={() => setActiveActionUserId(activeActionUserId === user.id ? null : user.id)}
                        className={`p-2 rounded-lg hover:bg-gray-100 transition-colors ${activeActionUserId === user.id ? 'bg-gray-200 text-black' : 'text-gray-400'}`}
                     >
                       <MoreVertical size={18} />
                     </button>
                     
                     {/* Dropdown Menu */}
                     {activeActionUserId === user.id && (
                         <div className="absolute right-8 top-12 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 animate-in fade-in slide-in-from-top-2 overflow-hidden">
                             <div className="p-1">
                                <button onClick={() => handleUserAction('login', user)} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                                    <LogIn size={14} /> Login As User
                                </button>
                                <button onClick={() => handleUserAction('edit', user)} className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-gray-50 rounded-lg flex items-center gap-2">
                                    <Edit2 size={14} /> Edit Details
                                </button>
                                {user.status === 'Active' ? (
                                    <button onClick={() => handleUserAction('suspend', user)} className="w-full text-left px-3 py-2 text-sm text-orange-600 hover:bg-orange-50 rounded-lg flex items-center gap-2">
                                        <Ban size={14} /> Suspend Account
                                    </button>
                                ) : (
                                    <button onClick={() => handleUserAction('activate', user)} className="w-full text-left px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg flex items-center gap-2">
                                        <CheckCircle2 size={14} /> Activate Account
                                    </button>
                                )}
                                <div className="h-px bg-gray-100 my-1"></div>
                                <button onClick={() => handleUserAction('delete', user)} className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2">
                                    <Trash2 size={14} /> Delete User
                                </button>
                             </div>
                         </div>
                     )}
                   </td>
                 </tr>
               )) : (
                 <tr>
                    <td colSpan={6} className="text-center p-8 text-gray-400">No users found.</td>
                 </tr>
               )}
             </tbody>
           </table>
         </div>
       </div>

        {/* User Edit Modal */}
        {userModalOpen && editingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-lg font-bold">Edit User Details</h3>
                        <button onClick={() => setUserModalOpen(false)}><X className="text-gray-400 hover:text-black" /></button>
                    </div>
                    <form onSubmit={handleUserSave} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                                <input type="text" className="w-full border border-gray-300 rounded-lg p-2" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
                                <input type="email" className="w-full border border-gray-300 rounded-lg p-2" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                            <input type="text" className="w-full border border-gray-300 rounded-lg p-2" value={userForm.phone} onChange={e => setUserForm({...userForm, phone: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Plan</label>
                                <select className="w-full border border-gray-300 rounded-lg p-2 bg-white" value={userForm.subscriptionTier} onChange={e => setUserForm({...userForm, subscriptionTier: e.target.value as any})}>
                                    <option value="Starter">Starter (2 Listings)</option>
                                    <option value="Growth">Growth (5 Listings)</option>
                                    <option value="Pro">Pro (15 Listings)</option>
                                    <option value="Enterprise">Enterprise (Custom)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                                <select className="w-full border border-gray-300 rounded-lg p-2 bg-white" value={userForm.status} onChange={e => setUserForm({...userForm, status: e.target.value as any})}>
                                    <option value="Active">Active</option>
                                    <option value="Past Due">Past Due</option>
                                    <option value="Suspended">Suspended</option>
                                </select>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-3">
                            <h4 className="text-sm font-bold text-blue-800">Custom Overrides</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-blue-700 uppercase mb-1">Discount (%)</label>
                                    <input type="number" min="0" max="100" className="w-full border border-blue-200 rounded-lg p-2 text-blue-900" value={userForm.customDiscount} onChange={e => setUserForm({...userForm, customDiscount: Number(e.target.value)})} placeholder="0" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-blue-700 uppercase mb-1">Listing Limit</label>
                                    <input type="number" min="0" className="w-full border border-blue-200 rounded-lg p-2 text-blue-900" value={userForm.customListingLimit || ''} onChange={e => setUserForm({...userForm, customListingLimit: e.target.value ? Number(e.target.value) : undefined})} placeholder="Default" />
                                    <p className="text-[10px] text-blue-500 mt-1">Leave empty to use plan default</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Admin Notes (Private)</label>
                            <textarea className="w-full border border-gray-300 rounded-lg p-2" rows={3} value={userForm.adminNotes || ''} onChange={e => setUserForm({...userForm, adminNotes: e.target.value})} placeholder="Internal notes about this user..." />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={() => setUserModalOpen(false)} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-100 rounded-lg">Cancel</button>
                            <button type="submit" className="px-6 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 flex items-center gap-2">
                                <Save size={16} /> Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
       <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
         <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Service Orders</h2>
              <p className="text-sm text-gray-500">Fulfill photography, 3D, and sign requests.</p>
            </div>
         </div>
         <div className="overflow-x-auto">
           <table className="w-full text-left text-sm">
             <thead className="bg-gray-50/80 text-gray-500 border-b border-gray-100">
               <tr>
                 <th className="px-6 py-4 font-medium">Order ID</th>
                 <th className="px-6 py-4 font-medium">Agent</th>
                 <th className="px-6 py-4 font-medium">Service</th>
                 <th className="px-6 py-4 font-medium">Date</th>
                 <th className="px-6 py-4 font-medium">Status</th>
                 <th className="px-6 py-4 font-medium text-right">Actions</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-100">
               {orders.length > 0 ? orders.map(order => (
                 <tr 
                    key={order.id} 
                    onClick={() => setSelectedOrder(order)}
                    className="hover:bg-purple-50/10 transition-colors group cursor-pointer"
                 >
                   <td className="px-6 py-4 font-mono text-xs text-blue-600 font-bold hover:underline">{order.id}</td>
                   <td className="px-6 py-4">
                       <div className="font-bold text-slate-900">{order.agentName}</div>
                   </td>
                   <td className="px-6 py-4">
                     <div className="font-medium text-slate-700">{order.serviceName}</div>
                     <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide mt-1 inline-block ${
                         order.serviceType === '3D' ? 'bg-blue-100 text-blue-700' :
                         order.serviceType === 'Video' ? 'bg-red-100 text-red-700' :
                         order.serviceType === 'Signage' ? 'bg-orange-100 text-orange-700' :
                         'bg-gray-100 text-gray-700'
                     }`}>
                         {order.serviceType}
                     </span>
                   </td>
                   <td className="px-6 py-4 text-gray-500">{new Date(order.date).toLocaleDateString()}</td>
                   <td className="px-6 py-4">
                     <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                       order.status === 'Completed' ? 'bg-green-100 text-green-700' :
                       order.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                       order.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                     }`}>
                       {order.status}
                     </span>
                   </td>
                   <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                     {order.status !== 'Completed' && order.status !== 'Cancelled' && (
                         <div className="flex justify-end gap-2">
                             <button onClick={() => handleUpdateOrderStatus(order.id, 'Scheduled')} className="text-blue-600 hover:text-blue-800 text-xs font-bold bg-blue-50 px-2 py-1 rounded hover:bg-blue-100">Schedule</button>
                             <button onClick={() => handleUpdateOrderStatus(order.id, 'Completed')} className="text-green-600 hover:text-green-800 text-xs font-bold bg-green-50 px-2 py-1 rounded hover:bg-green-100">Complete</button>
                         </div>
                     )}
                   </td>
                 </tr>
               )) : (
                 <tr>
                    <td colSpan={6} className="text-center p-8 text-gray-400">No active orders found.</td>
                 </tr>
               )}
             </tbody>
           </table>
         </div>
       </div>

       {/* Order Details Modal */}
       {selectedOrder && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
               <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95">
                   <div className="bg-slate-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                       <h3 className="font-bold text-lg">Order Details</h3>
                       <button onClick={() => setSelectedOrder(null)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
                   </div>
                   <div className="p-6 space-y-6">
                       <div className="flex items-center gap-4">
                           <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                                <IconMapper name={products.find(p => p.id === selectedOrder.productId)?.icon || 'Box'} size={32} />
                           </div>
                           <div>
                               <h4 className="font-bold text-xl text-slate-900">{selectedOrder.serviceName}</h4>
                               <p className="text-gray-500 text-sm">Order #{selectedOrder.id}</p>
                           </div>
                           <div className="ml-auto text-right">
                               <p className="font-bold text-2xl text-slate-900">${selectedOrder.price}</p>
                               <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    selectedOrder.status === 'Completed' ? 'bg-green-100 text-green-700' :
                                    selectedOrder.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                                    'bg-blue-100 text-blue-700'
                                }`}>{selectedOrder.status}</span>
                           </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                           <div className="p-4 bg-gray-50 rounded-xl">
                               <p className="text-xs font-bold uppercase text-gray-400 mb-2">Agent Details</p>
                               <p className="font-bold text-slate-900">{selectedOrder.agentName}</p>
                               <div className="mt-2 space-y-1">
                                   <a href={`tel:${selectedOrder.agentPhone}`} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Phone size={10} /> {selectedOrder.agentPhone}</a>
                                   <a href={`mailto:${selectedOrder.agentEmail}`} className="text-xs text-blue-600 hover:underline flex items-center gap-1"><Mail size={10} /> {selectedOrder.agentEmail}</a>
                               </div>
                           </div>
                           <div className="p-4 bg-gray-50 rounded-xl">
                               <p className="text-xs font-bold uppercase text-gray-400 mb-1">Date Requested</p>
                               <p className="font-bold text-slate-900">{new Date(selectedOrder.date).toLocaleDateString()}</p>
                               <p className="text-sm text-gray-500">{new Date(selectedOrder.date).toLocaleTimeString()}</p>
                           </div>
                       </div>

                       <div>
                           <p className="text-xs font-bold uppercase text-gray-400 mb-2">Property Address</p>
                           <div className="flex items-center gap-2 p-3 border border-gray-200 rounded-lg">
                               <MapPin className="text-red-500" />
                               <span className="font-medium text-slate-700">{selectedOrder.propertyAddress}</span>
                           </div>
                       </div>
                       
                       <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                           {selectedOrder.status !== 'Completed' && (
                               <>
                                <button onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'Scheduled')} className="px-4 py-2 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100">Mark Scheduled</button>
                                <button onClick={() => handleUpdateOrderStatus(selectedOrder.id, 'Completed')} className="px-4 py-2 bg-green-50 text-green-700 font-bold rounded-lg hover:bg-green-100">Mark Completed</button>
                               </>
                           )}
                       </div>
                   </div>
               </div>
           </div>
       )}
    </div>
  );

  const renderCatalogue = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-slate-900 text-white rounded-2xl p-8 relative overflow-hidden">
         <div className="relative z-10 max-w-xl">
           <h2 className="text-3xl font-bold mb-4">Service Catalogue</h2>
           <p className="text-slate-300 mb-8 text-lg">Manage the products and services visible to realtors in their dashboard marketplace.</p>
           <button onClick={() => openProductModal()} className="bg-white text-slate-900 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors flex items-center gap-2">
             <Plus size={20} /> Add New Service
           </button>
         </div>
         <ShoppingBag className="absolute right-10 bottom-10 text-slate-800 w-64 h-64 -mb-8 -mr-8" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
            <div key={product.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg transition-shadow relative group flex flex-col">
                <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-gray-50 text-gray-700 rounded-xl flex items-center justify-center">
                        <IconMapper name={product.icon} size={24} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2 py-1 rounded">{product.category}</span>
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">{product.name}</h3>
                <p className="text-sm text-gray-500 mb-4 flex-1">{product.description}</p>
                <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                    <div className="text-2xl font-bold text-slate-900">${product.price}</div>
                    <div className="flex gap-2">
                        <button onClick={() => openProductModal(product)} className="text-slate-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors" title="Edit">
                            <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDeleteProduct(product.id)} className="text-slate-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors" title="Delete">
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
            </div>
        ))}
        {/* Add New Placeholder Card */}
        <button onClick={() => openProductModal()} className="border-2 border-dashed border-gray-200 rounded-2xl p-6 flex flex-col items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all group min-h-[220px]">
            <Plus size={40} className="mb-4 group-hover:scale-110 transition-transform" />
            <span className="font-bold">Add New Service</span>
        </button>
      </div>

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                  <h3 className="text-xl font-bold mb-4">{editingProduct ? 'Edit Service' : 'Add Catalogue Item'}</h3>
                  <form onSubmit={handleProductSubmit} className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Service Name</label>
                          <input required type="text" className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} placeholder="e.g. Twilight Photography" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Description</label>
                          <textarea required className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" rows={2} value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} placeholder="Short description..." />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Price ($)</label>
                              <input required type="number" className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" value={productForm.price} onChange={e => setProductForm({...productForm, price: Number(e.target.value)})} />
                          </div>
                          <div>
                              <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Category</label>
                              <div className="relative">
                                {!isCustomCategory ? (
                                    <select className="w-full border border-gray-300 rounded-lg p-2 bg-white" value={productForm.category} onChange={e => {
                                        if (e.target.value === 'Other') {
                                            setIsCustomCategory(true);
                                            setProductForm({...productForm, category: ''});
                                        } else {
                                            setProductForm({...productForm, category: e.target.value});
                                        }
                                    }}>
                                        <option value="Photography">Photography</option>
                                        <option value="3D">3D Tours</option>
                                        <option value="Video">Video</option>
                                        <option value="Signage">Signage</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Other">Custom...</option>
                                    </select>
                                ) : (
                                    <div className="flex gap-2">
                                        <input 
                                            autoFocus
                                            type="text" 
                                            className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                                            placeholder="Enter category name"
                                            value={productForm.category}
                                            onChange={e => setProductForm({...productForm, category: e.target.value})}
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => { setIsCustomCategory(false); setProductForm({...productForm, category: 'Photography'}); }}
                                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                )}
                              </div>
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Icon</label>
                          <div className="flex gap-2">
                              {['Camera', 'Box', 'PenTool', 'MapPin', 'Sun', 'Zap', 'Droplet'].map((icon) => (
                                  <button type="button" key={icon} onClick={() => setProductForm({...productForm, icon: icon as any})} className={`p-2 rounded-lg border ${productForm.icon === icon ? 'bg-blue-50 border-blue-500 text-blue-600' : 'border-gray-200 text-gray-400 hover:border-blue-300'}`}>
                                      <IconMapper name={icon as any} size={20} />
                                  </button>
                              ))}
                          </div>
                      </div>
                      <div className="flex justify-end gap-3 mt-6">
                          <button type="button" onClick={closeProductModal} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg font-bold">Cancel</button>
                          <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800">{editingProduct ? 'Update Service' : 'Save Service'}</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );

  const renderBilling = () => {
      // Logic moved to main component state to prevent remounting
      return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">Subscription Pricing & Limits</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {/* Plan Cards */}
                      <div className="p-6 border border-gray-200 rounded-xl bg-gray-50">
                          <div className="font-bold text-lg mb-4 text-slate-700">Starter Plan</div>
                          <div className="flex items-center mb-4">
                              <span className="text-2xl font-bold text-slate-900 mr-2">$</span>
                              <input type="number" value={pricing.basic.price} onChange={(e) => setPricing({...pricing, basic: {...pricing.basic, price: Number(e.target.value)}})} className="w-20 p-1 rounded border border-gray-300 font-bold text-2xl" />
                              <span className="text-gray-500 ml-2">/mo</span>
                          </div>
                          <div className="flex items-center gap-2">
                              <input type="number" value={pricing.basic.limit} onChange={(e) => setPricing({...pricing, basic: {...pricing.basic, limit: Number(e.target.value)}})} className="w-16 p-1 rounded border border-gray-300 font-medium text-sm" />
                              <span className="text-sm text-gray-500">Listings Limit</span>
                          </div>
                      </div>

                      <div className="p-6 border-2 border-blue-100 bg-blue-50/50 rounded-xl relative">
                          <div className="absolute -top-3 left-6 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">Best Seller</div>
                          <div className="font-bold text-lg mb-4 text-blue-900">Growth Plan</div>
                          <div className="flex items-center mb-4">
                              <span className="text-2xl font-bold text-slate-900 mr-2">$</span>
                              <input type="number" value={pricing.growth.price} onChange={(e) => setPricing({...pricing, growth: {...pricing.growth, price: Number(e.target.value)}})} className="w-20 p-1 rounded border border-gray-300 font-bold text-2xl" />
                              <span className="text-gray-500 ml-2">/mo</span>
                          </div>
                          <div className="flex items-center gap-2">
                              <input type="number" value={pricing.growth.limit} onChange={(e) => setPricing({...pricing, growth: {...pricing.growth, limit: Number(e.target.value)}})} className="w-16 p-1 rounded border border-gray-300 font-medium text-sm" />
                              <span className="text-sm text-gray-500">Listings Limit</span>
                          </div>
                      </div>

                      <div className="p-6 border border-gray-200 rounded-xl bg-gray-50">
                          <div className="font-bold text-lg mb-4 text-slate-700">Pro Plan</div>
                          <div className="flex items-center mb-4">
                              <span className="text-2xl font-bold text-slate-900 mr-2">$</span>
                              <input type="number" value={pricing.pro.price} onChange={(e) => setPricing({...pricing, pro: {...pricing.pro, price: Number(e.target.value)}})} className="w-20 p-1 rounded border border-gray-300 font-bold text-2xl" />
                              <span className="text-gray-500 ml-2">/mo</span>
                          </div>
                          <div className="flex items-center gap-2">
                              <input type="number" value={pricing.pro.limit} onChange={(e) => setPricing({...pricing, pro: {...pricing.pro, limit: Number(e.target.value)}})} className="w-16 p-1 rounded border border-gray-300 font-medium text-sm" />
                              <span className="text-sm text-gray-500">Listings Limit</span>
                          </div>
                      </div>
                  </div>

                  <div className="mt-8 pt-8 border-t border-gray-100 flex justify-end">
                      <button onClick={handleSavePricing} className="bg-slate-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors">Save Pricing Changes</button>
                  </div>
              </div>

              {/* Promotions */}
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white shadow-xl">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                      <div>
                          <h3 className="text-xl font-bold mb-2 flex items-center gap-2"><Tag /> Global Sale Event</h3>
                          <p className="text-blue-100 opacity-90">Apply a discount to all first-time upgrades.</p>
                      </div>
                      <div className="flex items-center gap-4 bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                          <div>
                              <label className="text-xs font-bold text-blue-200 uppercase block mb-1">Discount %</label>
                              <input type="number" value={pricing.discount} onChange={(e) => setPricing({...pricing, discount: Number(e.target.value)})} className="bg-transparent border border-white/30 rounded px-2 py-1 font-bold w-16 text-center" />
                          </div>
                          <div className="h-8 w-px bg-white/20"></div>
                          <button 
                            onClick={() => { setPricing({...pricing, saleActive: !pricing.saleActive}); notify(pricing.saleActive ? 'info' : 'success', pricing.saleActive ? 'Sale Ended' : 'Global Sale Activated'); }}
                            className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${pricing.saleActive ? 'bg-white text-purple-600' : 'bg-green-50 text-white shadow-lg'}`}
                          >
                              {pricing.saleActive ? 'Deactivate Sale' : 'Activate Sale Now'}
                          </button>
                      </div>
                  </div>
                  {pricing.saleActive && (
                      <div className="mt-4 bg-white/20 rounded-lg p-3 text-sm flex items-center gap-2">
                          <AlertTriangle size={16} /> <strong>Active:</strong> All new subscriptions are currently {pricing.discount}% off.
                      </div>
                  )}
              </div>
          </div>
      );
  };

  const renderSettings = () => (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
            <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center">
                    <User size={32} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Admin Profile</h2>
                    <p className="text-gray-500 text-sm">System Administrator</p>
                </div>
            </div>
            
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">First Name</label>
                        <input type="text" defaultValue="System" className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Last Name</label>
                        <input type="text" defaultValue="Admin" className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                    <input type="email" defaultValue="admin@openhouse247.com" className="w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" disabled />
                </div>
                
                <div className="pt-6 border-t border-gray-100">
                    <h3 className="font-bold text-lg mb-4">Security</h3>
                    <button className="text-blue-600 font-bold hover:underline text-sm mb-2 block">Change Password</button>
                    <button className="text-blue-600 font-bold hover:underline text-sm block">Enable 2FA</button>
                </div>

                <div className="pt-6 border-t border-gray-100 flex justify-end">
                    <button className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors">Save Changes</button>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><Globe size={20} /> System Preferences</h2>
            <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="font-medium text-slate-700">Maintenance Mode</span>
                    <div className="w-12 h-6 bg-gray-300 rounded-full relative cursor-pointer">
                        <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm"></div>
                    </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <span className="font-medium text-slate-700">Allow New Registrations</span>
                    <div className="w-12 h-6 bg-green-500 rounded-full relative cursor-pointer">
                        <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 right-0.5 shadow-sm"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-20">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {activeTab === 'overview' && 'Dashboard Overview'}
            {activeTab === 'users' && 'User Management'}
            {activeTab === 'catalogue' && 'Service Catalogue'}
            {activeTab === 'orders' && 'Service Order Management'}
            {activeTab === 'billing' && 'Billing & Pricing'}
            {activeTab === 'settings' && 'Admin Settings'}
          </h1>
          <p className="text-gray-500 mt-1">Welcome back, Admin.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full border border-green-200">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs font-bold uppercase tracking-wide">System Operational</span>
        </div>
      </div>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'users' && renderUsers()}
      {activeTab === 'catalogue' && renderCatalogue()}
      {activeTab === 'orders' && renderOrders()}
      {activeTab === 'billing' && renderBilling()}
      {activeTab === 'settings' && renderSettings()}
    </div>
  );
};