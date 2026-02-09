import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { BuyerFlow } from './components/BuyerFlow';
import { RealtorDashboard } from './components/RealtorDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Login } from './components/Login';
import { LandingPage } from './components/LandingPage';
import { AgentPublicProfile } from './components/AgentPublicProfile';
import { OpenHouseSignIn } from './components/OpenHouseSignIn';
import { UserRole, AuthState, Visitor } from './types';
import { ToastContainer, ToastMessage } from './components/Toast';
import { MOCK_REALTOR } from './services/mockApi';

// --- DEV NAVIGATION ---
const DevNav: React.FC<{
  currentRole: UserRole | null;
  onSetRole: (role: UserRole) => void;
  onNavigate: (path: string) => void;
}> = ({ currentRole, onSetRole, onNavigate }) => {
  return (
     <div className="fixed top-0 left-0 right-0 h-10 bg-slate-900 text-white text-xs z-[10000] flex items-center px-4 gap-4 overflow-x-auto shadow-xl border-b border-slate-700 font-mono">
        {/* Auth Toggles */}
        <div className="flex items-center gap-1 border-r border-slate-700 pr-4 mr-2 flex-shrink-0">
           <span className="text-slate-500 font-bold mr-2 uppercase tracking-wider text-[10px]">Role:</span>
           <button
             onClick={() => onSetRole(UserRole.BUYER)}
             className={`px-3 py-1 rounded transition-colors ${!currentRole || currentRole === UserRole.BUYER ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
           >
             Visitor
           </button>
           <button
             onClick={() => onSetRole(UserRole.REALTOR)}
             className={`px-3 py-1 rounded transition-colors ${currentRole === UserRole.REALTOR ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
           >
             Realtor
           </button>
           <button
             onClick={() => onSetRole(UserRole.ADMIN)}
             className={`px-3 py-1 rounded transition-colors ${currentRole === UserRole.ADMIN ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
           >
             Admin
           </button>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-4 whitespace-nowrap">
           <button onClick={() => onNavigate('/')} className="hover:text-blue-400 font-bold">Home</button>
           <button onClick={() => onNavigate('/login')} className="hover:text-blue-400 font-medium">Login</button>
           <span className="text-slate-700">|</span>
           <button onClick={() => onNavigate('/property/prop-101')} className="hover:text-blue-400 font-medium">Listing</button>
           <button onClick={() => onNavigate('/visit/prop-101')} className="hover:text-blue-400 font-medium">Kiosk</button>
           <button onClick={() => onNavigate('/agent/agent-1')} className="hover:text-blue-400 font-medium">Agent Profile</button>
           
           <span className="text-slate-700">|</span>
           
           <button onClick={() => onNavigate('/dashboard/overview')} className="hover:text-blue-400 font-medium">DB:Overview</button>
           <button onClick={() => onNavigate('/dashboard/leads')} className="hover:text-blue-400 font-medium">DB:CRM</button>
           <button onClick={() => onNavigate('/dashboard/services')} className="hover:text-blue-400 font-medium">DB:Services</button>
           <button onClick={() => onNavigate('/dashboard/billing')} className="hover:text-blue-400 font-medium">DB:Billing</button>
           
           <span className="text-slate-700">|</span>
           
           <button onClick={() => onNavigate('/admin/overview')} className="hover:text-purple-400 font-medium">Admin:Overview</button>
           <button onClick={() => onNavigate('/admin/users')} className="hover:text-purple-400 font-medium">Admin:Users</button>
        </div>
     </div>
  )
};

const App: React.FC = () => {
  // --- ROUTER STATE ---
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#/');
  
  // --- AUTH STATE ---
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    role: null,
    user: null
  });

  // --- UI STATE ---
  const [realtorTab, setRealtorTab] = useState('overview');
  const [adminTab, setAdminTab] = useState('overview');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // --- RESTORE SESSION ---
  useEffect(() => {
      const storedVisitor = localStorage.getItem('openhouse_verified_user');
      if (storedVisitor) {
          try {
              const user = JSON.parse(storedVisitor);
              setAuthState({ isAuthenticated: true, role: UserRole.VISITOR, user });
          } catch(e) {
              console.error("Failed to restore visitor session", e);
          }
      }
  }, []);

  // --- HELPER METHODS ---
  const notify = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigateTo = (path: string) => {
    window.location.hash = path;
    setCurrentHash(path);
    window.scrollTo(0, 0);
  };

  // --- ROUTING EFFECT ---
  useEffect(() => {
    const handleHashChange = () => {
      const newHash = window.location.hash || '#/';
      setCurrentHash(newHash);
      window.scrollTo(0, 0);
      
      // Parse Deep Links for Tabs
      const clean = newHash.replace(/^#/, '');
      const parts = clean.split('/').filter(Boolean);
      const root = parts[0];
      const sub = parts[1];

      if (root === 'dashboard' && sub) {
          if (['overview', 'leads', 'services', 'billing', 'settings', 'openhouse'].includes(sub)) {
              setRealtorTab(sub);
          }
      }
      if (root === 'admin' && sub) {
           if (['overview', 'users', 'orders', 'catalogue', 'billing', 'settings'].includes(sub)) {
              setAdminTab(sub);
          }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // --- ROUTE PARSING ---
  const getRoute = () => {
    const cleanHash = currentHash.replace(/^#/, '');
    const parts = cleanHash.split('/').filter(Boolean);
    
    const root = parts[0] || '';
    const id = parts[1] || '';

    return { root, id };
  };

  const { root, id } = getRoute();

  // --- AUTH PROTECTION ---
  useEffect(() => {
    if (root === 'dashboard') {
      if (!authState.isAuthenticated || authState.role !== UserRole.REALTOR) {
        notify('error', 'Please log in to access dashboard.');
        navigateTo('/login');
      }
    } else if (root === 'admin') {
      if (!authState.isAuthenticated || authState.role !== UserRole.ADMIN) {
        notify('error', 'Admin access required.');
        navigateTo('/login');
      }
    }
  }, [root, authState.isAuthenticated, authState.role]);

  // --- HANDLERS ---
  const handleRoleNavigate = (role: UserRole, tab?: string) => {
    if (role === UserRole.BUYER) {
        setAuthState({ isAuthenticated: false, role: null, user: null });
        localStorage.removeItem('openhouse_verified_user');
        navigateTo('/'); 
        return;
    }
    if (role === UserRole.REALTOR) {
      if (tab) {
          setRealtorTab(tab);
          navigateTo(`/dashboard/${tab}`);
      } else {
          navigateTo('/dashboard/overview');
      }
    } 
    else if (role === UserRole.ADMIN) {
      if (tab) {
          setAdminTab(tab);
          navigateTo(`/admin/${tab}`);
      } else {
          navigateTo('/admin/overview');
      }
    }
  };

  const handleLoginSuccess = (role: UserRole, user: any) => {
    setAuthState({ isAuthenticated: true, role: role, user: user });
    if (role === UserRole.VISITOR) {
        // Visitor stays on current page or goes home, handled by component logic (modal)
        // Usually login happens in modal for visitor, but if using main login page:
        navigateTo('/');
    } else {
        navigateTo(role === UserRole.REALTOR ? '/dashboard/overview' : '/admin/overview');
    }
  };

  const handleDevAuth = (role: UserRole) => {
      if (role === UserRole.BUYER) {
          setAuthState({ isAuthenticated: false, role: null, user: null });
          localStorage.removeItem('openhouse_verified_user');
          notify('info', 'Switched to Visitor mode (Verified session cleared)');
          navigateTo('/');
      } else if (role === UserRole.REALTOR) {
          setAuthState({ isAuthenticated: true, role: UserRole.REALTOR, user: MOCK_REALTOR });
          notify('success', 'Simulating Realtor Login');
          navigateTo('/dashboard/overview');
      } else if (role === UserRole.ADMIN) {
          setAuthState({ isAuthenticated: true, role: UserRole.ADMIN, user: { name: 'System Admin' } as any });
          notify('success', 'Simulating Admin Login');
          navigateTo('/admin/overview');
      }
  };

  // --- RENDER CONTENT ---
  const renderContent = () => {
    if (root === 'login') {
      return <Login onLoginSuccess={handleLoginSuccess} notify={notify} onNavigate={navigateTo} />;
    }
    
    if (root === 'dashboard' && authState.isAuthenticated && authState.role === UserRole.REALTOR) {
      return <RealtorDashboard activeTab={realtorTab} notify={notify} onNavigate={navigateTo} />;
    }

    if (root === 'admin' && authState.isAuthenticated && authState.role === UserRole.ADMIN) {
      return <AdminDashboard activeTab={adminTab} notify={notify} />;
    }

    if (root === 'property' && id) {
      return <BuyerFlow propertyId={id} onNavigate={navigateTo} authState={authState} notify={notify} />;
    }

    if (root === 'visit' && id) {
        return <OpenHouseSignIn propertyId={id} onNavigate={navigateTo} authState={authState} />;
    }

    if (root === 'agent' && id) {
        return <AgentPublicProfile agentId={id} onNavigate={navigateTo} authState={authState} />;
    }

    // Default to Landing Page
    return <LandingPage onNavigate={navigateTo} />;
  };

  const getLayoutRole = () => {
    if (root === 'dashboard') return UserRole.REALTOR;
    if (root === 'admin') return UserRole.ADMIN;
    // Visitor should use the BUYER layout (no sidebar)
    return UserRole.BUYER; 
  };

  const getLayoutTab = () => {
      if (root === 'dashboard') return realtorTab;
      if (root === 'admin') return adminTab;
      return '';
  };

  // If Kiosk mode (visit), skip layout
  if (root === 'visit') {
      return (
        <>
            <DevNav currentRole={authState.role} onSetRole={handleDevAuth} onNavigate={navigateTo} />
            <div className="pt-10">
                <OpenHouseSignIn propertyId={id} onNavigate={navigateTo} authState={authState} />
            </div>
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </>
      );
  }

  return (
    <>
      <DevNav currentRole={authState.role} onSetRole={handleDevAuth} onNavigate={navigateTo} />
      <div className="pt-10 min-h-screen flex flex-col">
        <Layout 
            currentRole={getLayoutRole()} 
            currentTab={getLayoutTab()} 
            onNavigate={handleRoleNavigate} 
            notify={notify}
            user={authState.user}
        >
            {renderContent()}
        </Layout>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export default App;