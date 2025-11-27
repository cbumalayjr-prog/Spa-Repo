import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { Header } from './Header';
import { BottomNav } from './BottomNav';
import { TabView } from '../types';
import { AdminConfig } from '../types';

interface LoginPageProps {
  tenants: AdminConfig[];
  defaultAdmin: AdminConfig;
  onLogin: (adminConfig: AdminConfig) => void;
  onMenuClick: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ 
  tenants, 
  defaultAdmin, 
  onLogin,
  onMenuClick 
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check against tenants list first
    if (tenants.length > 0) {
      const foundTenant = tenants.find(t => 
        t.username === username && t.password === password
      );

      if (foundTenant) {
        onLogin(foundTenant);
        return;
      }
    }

    // Fallback to default admin
    if (username === defaultAdmin.username && password === defaultAdmin.password) {
      onLogin(defaultAdmin);
      return;
    }

    setError('Invalid username or password');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex flex-col">
      <Header 
        onMenuClick={onMenuClick} 
        companyName={defaultAdmin.companyName}
        branchName={defaultAdmin.branchName}
      />
      
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-sm border border-gray-100">
          <div className="flex flex-col items-center p-8">
            <div className="bg-teal-100 p-3 rounded-full mb-4">
              <Lock size={32} className="text-teal-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">User Access</h2>
            <p className="text-center text-gray-500 mb-6 text-sm">
              Enter your credentials to continue
            </p>
            
            <form onSubmit={handleSubmit} className="w-full space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter username"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter password"
                  required
                />
              </div>
              
              {error && (
                <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">
                  {error}
                </p>
              )}
              
              <button
                type="submit"
                className="w-full bg-teal-600 text-white py-3 px-6 rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-md mt-4"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </main>

      <BottomNav activeTab={TabView.HOME} setActiveTab={() => {}} />
    </div>
  );
};

