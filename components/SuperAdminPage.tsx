import React, { useState } from 'react';
import { AdminConfig } from '../types';
import { ShieldCheck, Plus, Trash2, Save, X, Building2, User, Eye, EyeOff } from 'lucide-react';

interface SuperAdminPageProps {
  tenants: AdminConfig[];
  onUpdateTenants: (tenants: AdminConfig[]) => void;
  onCancel: () => void;
}

export const SuperAdminPage: React.FC<SuperAdminPageProps> = ({ tenants, onUpdateTenants, onCancel }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showHint, setShowHint] = useState(false);

  // Form State for new tenant
  const [newCompany, setNewCompany] = useState('');
  const [newBranch, setNewBranch] = useState('');
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded Super Admin Credentials
    // Trimming input to avoid whitespace issues
    if (username.trim() === 'superadmin' && password.trim() === 'password123') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid credentials. Default is superadmin / password123');
    }
  };

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany || !newBranch || !newUser || !newPass) return;

    const newTenant: AdminConfig = {
      id: Date.now().toString(),
      companyName: newCompany,
      branchName: newBranch,
      username: newUser,
      password: newPass
    };

    onUpdateTenants([...tenants, newTenant]);
    
    // Reset form
    setNewCompany('');
    setNewBranch('');
    setNewUser('');
    setNewPass('');
  };

  const handleDeleteTenant = (id: string) => {
    if (window.confirm('Are you sure you want to delete this company access?')) {
      onUpdateTenants(tenants.filter(t => t.id !== id));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-200 w-full max-w-sm">
          <div className="flex justify-center mb-6">
            <div className="bg-purple-100 p-3 rounded-full">
              <ShieldCheck size={32} className="text-purple-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Super Admin</h2>
          <p className="text-center text-gray-500 mb-6 text-xs">Master Control Panel</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="superadmin"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="password123"
              />
            </div>
            {error && <p className="text-red-500 text-xs text-center">{error}</p>}
            
            <div className="flex gap-3 mt-4">
                <button
                    type="submit"
                    className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors shadow-md"
                >
                    Login
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
                >
                    Back
                </button>
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-gray-100 text-center">
            <button 
              onClick={() => setShowHint(!showHint)}
              className="text-xs text-gray-400 hover:text-purple-500 flex items-center justify-center gap-1 w-full"
            >
              {showHint ? <EyeOff size={12}/> : <Eye size={12}/>}
              {showHint ? 'Hide Default Credentials' : 'Forgot Credentials?'}
            </button>
            {showHint && (
              <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                <p>User: <strong>superadmin</strong></p>
                <p>Pass: <strong>password123</strong></p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-4 px-4 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
             <ShieldCheck className="text-purple-600"/> Super Admin Dashboard
           </h2>
           <p className="text-gray-500 text-sm">Manage registered companies and branches</p>
        </div>
        <button onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium">
            Exit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Add New Tenant Form */}
        <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 sticky top-20">
                <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                    <Plus size={18} /> Register Company
                </h3>
                <form onSubmit={handleAddTenant} className="space-y-3">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Company Name</label>
                        <input 
                            type="text" required 
                            value={newCompany} onChange={e => setNewCompany(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                            placeholder="e.g. Orange Spa"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Branch Name</label>
                        <input 
                            type="text" required 
                            value={newBranch} onChange={e => setNewBranch(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                            placeholder="e.g. Makati Branch"
                        />
                    </div>
                    <div className="pt-2 border-t border-gray-100">
                        <label className="block text-xs font-bold text-gray-500 mb-1">Admin Username</label>
                        <input 
                            type="text" required 
                            value={newUser} onChange={e => setNewUser(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Admin Password</label>
                        <input 
                            type="text" required 
                            value={newPass} onChange={e => setNewPass(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    <button type="submit" className="w-full mt-2 bg-purple-600 text-white py-2 rounded-lg font-bold hover:bg-purple-700">
                        Add Company
                    </button>
                </form>
            </div>
        </div>

        {/* Tenant List */}
        <div className="lg:col-span-2 space-y-4">
             {tenants.map((tenant) => (
                 <div key={tenant.id} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                     <div className="flex gap-4">
                        <div className="p-3 bg-teal-50 rounded-lg h-fit">
                            <Building2 size={24} className="text-teal-600" />
                        </div>
                        <div>
                            <h4 className="font-bold text-lg text-gray-800">{tenant.companyName}</h4>
                            <p className="text-sm text-gray-500 font-medium mb-2">{tenant.branchName}</p>
                            
                            <div className="bg-gray-50 p-2 rounded border border-gray-200 inline-block">
                                <div className="flex items-center gap-4 text-xs text-gray-600">
                                    <span className="flex items-center gap-1"><User size={12}/> {tenant.username}</span>
                                    <span className="font-mono">Pass: {tenant.password}</span>
                                </div>
                            </div>
                        </div>
                     </div>
                     <button 
                        onClick={() => handleDeleteTenant(tenant.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Company Access"
                     >
                        <Trash2 size={20} />
                     </button>
                 </div>
             ))}

             {tenants.length === 0 && (
                 <div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
                     <p>No companies registered yet.</p>
                 </div>
             )}
        </div>

      </div>
    </div>
  );
};