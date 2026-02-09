import React from 'react';
import { UserRole } from '../types';
import { Home, LayoutDashboard, Settings, LogOut, MapPin, Users, PieChart, ChevronRight, UserCircle, CreditCard, ShoppingBag, Tablet } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentRole: UserRole;
  currentTab: string;
  onNavigate: (role: UserRole, tab?: string) => void;
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  user?: any;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentRole, currentTab, onNavigate, notify, user }) => {
  // Visitors and Buyers use the full-screen layout without sidebar
  const isNoSidebar = currentRole === UserRole.BUYER || currentRole === UserRole.VISITOR;

  if (isNoSidebar) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col relative">
        <div className="flex-grow">
          {children}
        </div>
      </div>
    );
  }

  const handleSettings = () => {
    onNavigate(currentRole, 'settings');
  };

  const handleSignOut = () => {
    onNavigate(UserRole.BUYER);
    notify('success', 'Signed out successfully');
  };

  const activeClass = currentRole === UserRole.ADMIN 
    ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' 
    : 'bg-blue-600 text-white shadow-lg shadow-blue-900/50';

  const inactiveClass = 'text-slate-400 hover:bg-slate-800 hover:text-white';

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row font-sans text-slate-800">
      <aside className="bg-slate-900 text-white w-full md:w-72 flex-shrink-0 flex flex-col shadow-2xl z-20 md:h-screen md:sticky md:top-0">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800 flex-shrink-0">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
             <MapPin className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">OpenHouse<span className="text-blue-400">24/7</span></h1>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
                {currentRole === UserRole.ADMIN ? 'Admin Suite' : 'Agent Portal'}
            </p>
          </div>
        </div>

        {user && (
            <div 
              onClick={handleSettings}
              className="px-6 py-4 flex items-center gap-3 bg-slate-800/50 border-b border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors group flex-shrink-0"
            >
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center group-hover:bg-slate-600 transition-colors">
                    <UserCircle className="text-slate-400 group-hover:text-white transition-colors" />
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate group-hover:text-white transition-colors">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate group-hover:text-slate-300">View Profile & Settings</p>
                </div>
            </div>
        )}

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          
          {/* REALTOR NAVIGATION */}
          {currentRole === UserRole.REALTOR && (
            <>
              <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2 px-3 mt-4">Workspace</div>
              <button 
                onClick={() => onNavigate(UserRole.REALTOR, 'overview')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'overview' ? activeClass : inactiveClass}`}
              >
                <div className="flex items-center gap-3">
                  <Home size={20} className={currentTab === 'overview' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                  <span className="font-medium">My Listings</span>
                </div>
                {currentTab === 'overview' && <ChevronRight size={16} />}
              </button>
              <button 
                onClick={() => onNavigate(UserRole.REALTOR, 'openhouse')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'openhouse' ? activeClass : inactiveClass}`}
              >
                <div className="flex items-center gap-3">
                  <Tablet size={20} className={currentTab === 'openhouse' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                  <span className="font-medium">Open House</span>
                </div>
                {currentTab === 'openhouse' && <ChevronRight size={16} />}
              </button>
              <button 
                onClick={() => onNavigate(UserRole.REALTOR, 'leads')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'leads' ? activeClass : inactiveClass}`}
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard size={20} className={currentTab === 'leads' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                  <span className="font-medium">Lead CRM</span>
                </div>
                {currentTab === 'leads' && <ChevronRight size={16} />}
              </button>
              <button 
                onClick={() => onNavigate(UserRole.REALTOR, 'services')}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'services' ? activeClass : inactiveClass}`}
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag size={20} className={currentTab === 'services' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                  <span className="font-medium">Products & Services</span>
                </div>
                {currentTab === 'services' && <ChevronRight size={16} />}
              </button>
            </>
          )}

          {/* ADMIN NAVIGATION */}
          {currentRole === UserRole.ADMIN && (
            <>
               <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2 px-3 mt-4">Management</div>
               <button 
                 onClick={() => onNavigate(UserRole.ADMIN, 'overview')}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'overview' ? activeClass : inactiveClass}`}
               >
                 <div className="flex items-center gap-3">
                   <PieChart size={20} className={currentTab === 'overview' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                   <span className="font-medium">Overview</span>
                 </div>
                 {currentTab === 'overview' && <ChevronRight size={16} />}
               </button>
               <button 
                 onClick={() => onNavigate(UserRole.ADMIN, 'users')}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'users' ? activeClass : inactiveClass}`}
               >
                 <div className="flex items-center gap-3">
                   <Users size={20} className={currentTab === 'users' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                   <span className="font-medium">Users & Agents</span>
                 </div>
                 {currentTab === 'users' && <ChevronRight size={16} />}
               </button>
                <button 
                 onClick={() => onNavigate(UserRole.ADMIN, 'orders')}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'orders' ? activeClass : inactiveClass}`}
               >
                 <div className="flex items-center gap-3">
                   <CreditCard size={20} className={currentTab === 'orders' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                   <span className="font-medium">Service Orders</span>
                 </div>
                 {currentTab === 'orders' && <ChevronRight size={16} />}
               </button>
               <button 
                 onClick={() => onNavigate(UserRole.ADMIN, 'catalogue')}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'catalogue' ? activeClass : inactiveClass}`}
               >
                 <div className="flex items-center gap-3">
                   <ShoppingBag size={20} className={currentTab === 'catalogue' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
                   <span className="font-medium">Service Catalogue</span>
                 </div>
                 {currentTab === 'catalogue' && <ChevronRight size={16} />}
               </button>
            </>
          )}

          <div className="text-xs uppercase text-slate-500 font-bold tracking-wider mb-2 px-3 mt-8">System</div>
           <button 
            onClick={() => onNavigate(currentRole, 'billing')}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'billing' ? activeClass : inactiveClass}`}
          >
            <div className="flex items-center gap-3">
              <CreditCard size={20} className={currentTab === 'billing' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
              <span className="font-medium">Billing</span>
            </div>
            {currentTab === 'billing' && <ChevronRight size={16} />}
          </button>
           <button 
            onClick={handleSettings}
            className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all group ${currentTab === 'settings' ? activeClass : inactiveClass}`}
          >
            <div className="flex items-center gap-3">
              <Settings size={20} className={currentTab === 'settings' ? 'text-white' : 'text-slate-500 group-hover:text-white transition-colors'} />
              <span className="font-medium">Settings</span>
            </div>
            {currentTab === 'settings' && <ChevronRight size={16} />}
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950 flex-shrink-0">
           <button 
            onClick={handleSignOut}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-slate-800 text-slate-400 text-sm transition-colors"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        {children}
      </main>
    </div>
  );
};