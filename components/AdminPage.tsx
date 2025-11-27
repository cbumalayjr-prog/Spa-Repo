import React, { useState } from 'react';
import { ServiceDefinition, TherapistDefinition, AdminConfig } from '../types';
import { Lock, Trash2, Plus, DollarSign, Settings, Pencil, Check, X, UserCog, Save, Building2, Database, Link, Shield, Users } from 'lucide-react';
import { DEFAULT_DB_URL } from '../services/googleSheetService';

interface AdminPageProps {
  services: ServiceDefinition[];
  onAddService: (service: ServiceDefinition) => void;
  onUpdateService: (service: ServiceDefinition) => void;
  onDeleteService: (id: string) => void;
  therapists: TherapistDefinition[];
  onAddTherapist: (therapist: TherapistDefinition) => void;
  onUpdateTherapist: (therapist: TherapistDefinition) => void;
  onDeleteTherapist: (id: string) => void;
  
  adminConfig: AdminConfig; // Current active config
  tenants: AdminConfig[]; // List of all valid configs
  onUpdateAdminConfig: (config: AdminConfig) => void; // Updates local active config
  onAddUser: (user: AdminConfig) => void;
  onUpdateUser: (user: AdminConfig) => void;
  onDeleteUser: (id: string) => void;
  
  onSuperAdminClick: () => void;
  onCancel: () => void;
}

type ManagementTab = 'SERVICES' | 'THERAPISTS' | 'USERS' | 'ACCOUNT';

export const AdminPage: React.FC<AdminPageProps> = ({ 
  services, onAddService, onUpdateService, onDeleteService,
  therapists, onAddTherapist, onUpdateTherapist, onDeleteTherapist,
  adminConfig, tenants, onUpdateAdminConfig,
  onAddUser, onUpdateUser, onDeleteUser,
  onSuperAdminClick, onCancel
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginCompany, setLoginCompany] = useState('');
  const [loginBranch, setLoginBranch] = useState('');
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<ManagementTab>('SERVICES');

  // New Item Form State
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newTherapistName, setNewTherapistName] = useState('');

  // Editing State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editServiceData, setEditServiceData] = useState<{name: string, price: string}>({name: '', price: ''});
  
  const [editingTherapistId, setEditingTherapistId] = useState<string | null>(null);
  const [editTherapistData, setEditTherapistData] = useState<{name: string}>({name: ''});

  // User Access Form State
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserCompany, setNewUserCompany] = useState('');
  const [newUserBranch, setNewUserBranch] = useState('');

  // User Editing State
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editUserData, setEditUserData] = useState<{username: string, password: string, companyName: string, branchName: string}>({
    username: '', password: '', companyName: '', branchName: ''
  });

  // Account Settings State
  const [accUsername, setAccUsername] = useState(adminConfig.username);
  const [accPassword, setAccPassword] = useState(adminConfig.password);
  const [accCompanyName, setAccCompanyName] = useState(adminConfig.companyName);
  const [accBranchName, setAccBranchName] = useState(adminConfig.branchName);
  const [dbUrl, setDbUrl] = useState(localStorage.getItem('spa_db_url') || DEFAULT_DB_URL);
  const [accMessage, setAccMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. If tenants list exists, check against it (Multi-tenant mode)
    if (tenants.length > 0) {
        const foundTenant = tenants.find(t => 
            t.username === username && 
            t.password === password && 
            t.companyName === loginCompany && 
            t.branchName === loginBranch
        );

        if (foundTenant) {
            setIsAuthenticated(true);
            setError('');
            // Switch app context to this tenant
            onUpdateAdminConfig(foundTenant);
            // Init account form
            setAccUsername(foundTenant.username);
            setAccPassword(foundTenant.password);
            setAccCompanyName(foundTenant.companyName);
            setAccBranchName(foundTenant.branchName);
            setDbUrl(localStorage.getItem('spa_db_url') || DEFAULT_DB_URL);
            return;
        }
    } 
    
    // 2. Fallback to checking against current local config (Single user/Offline mode)
    if (
      username === adminConfig.username && 
      password === adminConfig.password &&
      loginCompany === adminConfig.companyName &&
      loginBranch === adminConfig.branchName
    ) {
      setIsAuthenticated(true);
      setError('');
      setAccUsername(adminConfig.username);
      setAccPassword(adminConfig.password);
      setAccCompanyName(adminConfig.companyName);
      setAccBranchName(adminConfig.branchName);
      setDbUrl(localStorage.getItem('spa_db_url') || DEFAULT_DB_URL);
    } else {
      setError('Invalid credentials or company details');
    }
  };

  // --- Service Handlers ---

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName || !newServicePrice) return;

    const newService: ServiceDefinition = {
      id: Date.now().toString(),
      name: newServiceName,
      defaultPrice: parseFloat(newServicePrice)
    };

    onAddService(newService);
    setNewServiceName('');
    setNewServicePrice('');
  };

  const startEditingService = (service: ServiceDefinition) => {
    setEditingServiceId(service.id);
    setEditServiceData({ name: service.name, price: service.defaultPrice.toString() });
  };

  const cancelEditingService = () => {
    setEditingServiceId(null);
    setEditServiceData({ name: '', price: '' });
  };

  const saveEditingService = (id: string) => {
    if (!editServiceData.name || !editServiceData.price) return;
    onUpdateService({
      id,
      name: editServiceData.name,
      defaultPrice: parseFloat(editServiceData.price)
    });
    setEditingServiceId(null);
  };

  // --- Therapist Handlers ---

  const handleAddTherapist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTherapistName) return;

    const newTherapist: TherapistDefinition = {
      id: Date.now().toString(),
      name: newTherapistName
    };

    onAddTherapist(newTherapist);
    setNewTherapistName('');
  };

  const startEditingTherapist = (therapist: TherapistDefinition) => {
    setEditingTherapistId(therapist.id);
    setEditTherapistData({ name: therapist.name });
  };

  const cancelEditingTherapist = () => {
    setEditingTherapistId(null);
    setEditTherapistData({ name: '' });
  };

  const saveEditingTherapist = (id: string) => {
    if (!editTherapistData.name) return;
    onUpdateTherapist({
      id,
      name: editTherapistData.name
    });
    setEditingTherapistId(null);
  };

  // --- User Access Handlers ---

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserUsername || !newUserPassword || !newUserCompany || !newUserBranch) return;

    const newUser: AdminConfig = {
      id: Date.now().toString(),
      username: newUserUsername,
      password: newUserPassword,
      companyName: newUserCompany,
      branchName: newUserBranch
    };

    onAddUser(newUser);
    setNewUserUsername('');
    setNewUserPassword('');
    setNewUserCompany('');
    setNewUserBranch('');
  };

  const startEditingUser = (user: AdminConfig) => {
    setEditingUserId(user.id);
    setEditUserData({
      username: user.username,
      password: user.password,
      companyName: user.companyName,
      branchName: user.branchName
    });
  };

  const cancelEditingUser = () => {
    setEditingUserId(null);
    setEditUserData({ username: '', password: '', companyName: '', branchName: '' });
  };

  const saveEditingUser = (id: string) => {
    if (!editUserData.username || !editUserData.password || !editUserData.companyName || !editUserData.branchName) return;
    onUpdateUser({
      id,
      username: editUserData.username,
      password: editUserData.password,
      companyName: editUserData.companyName,
      branchName: editUserData.branchName
    });
    setEditingUserId(null);
  };

  // --- Account Handlers ---

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accUsername || !accPassword || !accCompanyName || !accBranchName) return;

    onUpdateAdminConfig({
        id: adminConfig.id, // Keep ID
        username: accUsername,
        password: accPassword,
        companyName: accCompanyName,
        branchName: accBranchName
    });
    
    // Save DB URL
    if (dbUrl) {
      localStorage.setItem('spa_db_url', dbUrl);
    } else {
      localStorage.removeItem('spa_db_url');
    }
    // Force reload to sync if url changed
    const oldUrl = localStorage.getItem('spa_db_url_prev');
    if (oldUrl !== dbUrl) {
       localStorage.setItem('spa_db_url_prev', dbUrl);
       alert("Database settings changed. The app will reload to sync.");
       window.location.reload();
    }

    setAccMessage('Settings updated successfully.');
    setTimeout(() => setAccMessage(''), 3000);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 py-10 relative">
        <button 
            onClick={onSuperAdminClick}
            className="absolute top-4 right-4 text-xs text-purple-400 hover:text-purple-600 flex items-center gap-1"
        >
            <Shield size={12} /> Super Admin
        </button>

        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm border border-gray-100">
          <div className="flex justify-center mb-6">
            <div className="bg-teal-100 p-3 rounded-full">
              <Lock size={32} className="text-teal-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Admin Access</h2>
          <p className="text-center text-gray-500 mb-6 text-sm">Enter company credentials</p>
          
          {/* Show default credentials hint if no tenants loaded */}
          {tenants.length === 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700">
              <p className="font-bold mb-1">Default Login:</p>
              <p>Company: <span className="font-mono bg-blue-100 px-1 rounded">Spa</span> | Branch: <span className="font-mono bg-blue-100 px-1 rounded">Branch 1</span></p>
              <p>Username: <span className="font-mono bg-blue-100 px-1 rounded">admin</span> | Password: <span className="font-mono bg-blue-100 px-1 rounded">admin123</span></p>
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-4">
            
            <div className="space-y-4 border-b border-gray-100 pb-4 mb-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Company Name</label>
                <input
                  type="text"
                  value={loginCompany}
                  onChange={(e) => setLoginCompany(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. Spa"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Branch Name</label>
                <input
                  type="text"
                  value={loginBranch}
                  onChange={(e) => setLoginBranch(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. Branch 1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Enter password"
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">{error}</p>}
            
            <div className="flex flex-col gap-3 mt-4">
              <button
                type="submit"
                className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-md"
              >
                Login
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="w-full bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-4 px-4 space-y-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 min-h-[500px]">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
           <div className="bg-teal-100 p-2 rounded-lg">
             <Settings size={20} className="text-teal-600"/>
           </div>
           <div>
             <h2 className="text-lg font-bold text-gray-800">Admin Console</h2>
             <p className="text-xs text-gray-500">
                Managing: <span className="text-teal-600 font-bold">{adminConfig.companyName} - {adminConfig.branchName}</span>
             </p>
           </div>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 bg-gray-100 rounded-lg mb-6">
          <button
            onClick={() => setActiveTab('SERVICES')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'SERVICES' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500'}`}
          >
            Services
          </button>
          <button
            onClick={() => setActiveTab('THERAPISTS')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'THERAPISTS' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500'}`}
          >
            Therapists
          </button>
          <button
            onClick={() => setActiveTab('USERS')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'USERS' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500'}`}
          >
            User Access
          </button>
          <button
            onClick={() => setActiveTab('ACCOUNT')}
            className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${activeTab === 'ACCOUNT' ? 'bg-white shadow-sm text-teal-700' : 'text-gray-500'}`}
          >
            Settings
          </button>
        </div>

        {activeTab === 'SERVICES' && (
          <div className="animate-fade-in">
            {/* Add New Service Form */}
            <form onSubmit={handleAddService} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                <Plus size={16} /> Add New Service
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <input
                  type="text"
                  placeholder="Service Name (e.g. Deep Tissue)"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  required
                />
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2 text-gray-500 text-sm">₱</span>
                    <input
                      type="number"
                      placeholder="Price"
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(e.target.value)}
                      className="w-full p-2 pl-7 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-teal-700"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>

            {/* Services List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Available Services</h3>
              {services.map((service) => (
                <div key={service.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm transition-colors">
                  
                  {editingServiceId === service.id ? (
                    // Edit Mode
                    <div className="flex-1 flex items-center gap-2 mr-2">
                      <div className="flex-1 space-y-1">
                         <input 
                            type="text" 
                            value={editServiceData.name}
                            onChange={(e) => setEditServiceData({...editServiceData, name: e.target.value})}
                            className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                         />
                         <input 
                            type="number" 
                            value={editServiceData.price}
                            onChange={(e) => setEditServiceData({...editServiceData, price: e.target.value})}
                            className="w-24 p-1 border border-teal-300 rounded text-sm focus:outline-none"
                         />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => saveEditingService(service.id)} className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200">
                          <Check size={16} />
                        </button>
                        <button onClick={cancelEditingService} className="p-1.5 bg-gray-100 text-gray-500 rounded hover:bg-gray-200">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{service.name}</p>
                        <p className="text-xs text-teal-600 flex items-center gap-1">
                          <DollarSign size={10} />
                          {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(service.defaultPrice)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditingService(service)}
                          className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-all"
                          title="Edit Service"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => onDeleteService(service.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Delete Service"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}
                  
                </div>
              ))}

              {services.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-4">No services available.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'THERAPISTS' && (
          <div className="animate-fade-in">
             {/* Add New Therapist Form */}
            <form onSubmit={handleAddTherapist} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                <Plus size={16} /> Add New Therapist
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Therapist Name (e.g. Maria)"
                  value={newTherapistName}
                  onChange={(e) => setNewTherapistName(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                  required
                />
                <button
                  type="submit"
                  className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-teal-700"
                >
                  Add
                </button>
              </div>
            </form>

            {/* Therapist List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Active Therapists</h3>
              {therapists.map((therapist) => (
                <div key={therapist.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm transition-colors">
                  
                  {editingTherapistId === therapist.id ? (
                    // Edit Mode
                    <div className="flex-1 flex items-center gap-2 mr-2">
                      <div className="flex-1">
                         <input 
                            type="text" 
                            value={editTherapistData.name}
                            onChange={(e) => setEditTherapistData({...editTherapistData, name: e.target.value})}
                            className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                         />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => saveEditingTherapist(therapist.id)} className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200">
                          <Check size={16} />
                        </button>
                        <button onClick={cancelEditingTherapist} className="p-1.5 bg-gray-100 text-gray-500 rounded hover:bg-gray-200">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                            {therapist.name.substring(0,2).toUpperCase()}
                        </div>
                        <p className="font-bold text-gray-800 text-sm">{therapist.name}</p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditingTherapist(therapist)}
                          className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-all"
                          title="Edit Therapist"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => onDeleteTherapist(therapist.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Delete Therapist"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}

                </div>
              ))}

              {therapists.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-4">No therapists added.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'USERS' && (
          <div className="animate-fade-in">
            {/* Add New User Form */}
            <form onSubmit={handleAddUser} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
                <Plus size={16} /> Add New User
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Username"
                    value={newUserUsername}
                    onChange={(e) => setNewUserUsername(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={newUserCompany}
                    onChange={(e) => setNewUserCompany(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Branch Name"
                    value={newUserBranch}
                    onChange={(e) => setNewUserBranch(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-teal-700"
                >
                  Add User
                </button>
              </div>
            </form>

            {/* Users List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Users size={12} /> User Accounts
              </h3>
              {tenants.map((user) => (
                <div key={user.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100 shadow-sm transition-colors">
                  
                  {editingUserId === user.id ? (
                    // Edit Mode
                    <div className="flex-1 flex items-center gap-2 mr-2">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <input 
                          type="text" 
                          value={editUserData.username}
                          onChange={(e) => setEditUserData({...editUserData, username: e.target.value})}
                          placeholder="Username"
                          className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                        />
                        <input 
                          type="text" 
                          value={editUserData.password}
                          onChange={(e) => setEditUserData({...editUserData, password: e.target.value})}
                          placeholder="Password"
                          className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                        />
                        <input 
                          type="text" 
                          value={editUserData.companyName}
                          onChange={(e) => setEditUserData({...editUserData, companyName: e.target.value})}
                          placeholder="Company"
                          className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                        />
                        <input 
                          type="text" 
                          value={editUserData.branchName}
                          onChange={(e) => setEditUserData({...editUserData, branchName: e.target.value})}
                          placeholder="Branch"
                          className="w-full p-1 border border-teal-300 rounded text-sm focus:outline-none"
                        />
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => saveEditingUser(user.id)} className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200">
                          <Check size={16} />
                        </button>
                        <button onClick={cancelEditingUser} className="p-1.5 bg-gray-100 text-gray-500 rounded hover:bg-gray-200">
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold text-xs">
                            {user.username.substring(0,2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800 text-sm">{user.username}</p>
                            <p className="text-xs text-gray-500">{user.companyName} - {user.branchName}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEditingUser(user)}
                          className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-full transition-all"
                          title="Edit User"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => onDeleteUser(user.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                          title="Delete User"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </>
                  )}
                  
                </div>
              ))}

              {tenants.length === 0 && (
                <p className="text-center text-gray-400 text-sm py-4">No users added.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'ACCOUNT' && (
          <div className="animate-fade-in flex flex-col items-center justify-center py-6">
            <div className="w-full max-w-sm">
              <div className="text-center mb-6">
                <div className="inline-block p-3 rounded-full bg-teal-50 mb-2">
                  <UserCog size={32} className="text-teal-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-800">Admin Settings</h3>
                <p className="text-xs text-gray-500">Update company & login details</p>
              </div>

              <form onSubmit={handleSaveAccount} className="space-y-4">
                
                {/* Database Connection */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
                  <h4 className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                    <Database size={12}/> Google Sheet Database
                  </h4>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 flex items-center gap-1">
                      <Link size={10}/> Web App URL
                    </label>
                    <input
                      type="url"
                      value={dbUrl}
                      onChange={(e) => setDbUrl(e.target.value)}
                      className="w-full p-2 border border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white text-gray-600"
                      placeholder="https://script.google.com/macros/s/..."
                    />
                    <p className="text-[10px] text-gray-500 mt-1">Paste your Google Apps Script Web App URL here to sync data.</p>
                  </div>
                </div>

                {/* Company & Login Credentials Section */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1">
                     <Building2 size={12} /> Company & Credentials
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Company Name</label>
                      <input
                        type="text"
                        value={accCompanyName}
                        onChange={(e) => setAccCompanyName(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm bg-white"
                        required
                        placeholder="e.g. My Spa"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Branch Name</label>
                      <input
                        type="text"
                        value={accBranchName}
                        onChange={(e) => setAccBranchName(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm bg-white"
                        required
                        placeholder="e.g. Branch 1"
                      />
                    </div>
                    <div className="pt-2 border-t border-gray-200">
                        <label className="block text-xs font-bold text-gray-600 mb-1">Username</label>
                        <input
                            type="text"
                            value={accUsername}
                            onChange={(e) => setAccUsername(e.target.value)}
                            className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm bg-white"
                            required
                        />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Password</label>
                      <input
                        type="text" 
                        value={accPassword}
                        onChange={(e) => setAccPassword(e.target.value)}
                        className="w-full p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm bg-white"
                        required
                      />
                    </div>
                  </div>
                </div>
                
                <button
                  type="submit"
                  className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-md flex items-center justify-center gap-2 mt-4"
                >
                  <Save size={18} /> Save All Changes
                </button>
                
                {accMessage && (
                  <div className="p-3 bg-green-50 text-green-700 text-sm rounded-lg text-center animate-fade-in border border-green-100">
                    {accMessage}
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

      </div>
      
      <button 
        onClick={() => setIsAuthenticated(false)} 
        className="w-full text-center text-gray-400 text-sm hover:text-gray-600 py-4"
      >
        Log Out
      </button>
    </div>
  );
};