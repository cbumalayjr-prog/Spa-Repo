import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { EntryList } from './components/EntryList';
import { AddEntryForm } from './components/AddEntryForm';
import { StatsDashboard } from './components/StatsDashboard';
import { AdminPage } from './components/AdminPage';
import { SuperAdminPage } from './components/SuperAdminPage';
import { LoginPage } from './components/LoginPage';
import { ServiceEntry, TabView, ServiceDefinition, TherapistDefinition, AdminConfig } from './types';
import { googleSheetService } from './services/googleSheetService';
import { Loader2, CloudOff, RefreshCw } from 'lucide-react';

// Default admin config (used only if no cloud data exists)
const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  id: 'default',
  username: 'admin',
  password: 'admin123',
  companyName: 'Spa',
  branchName: 'Branch 1'
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<TabView>(TabView.HOME);
  const [editingEntry, setEditingEntry] = useState<ServiceEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  
  // Track if initial load from cloud is complete (prevents syncing empty data on startup)
  const hasLoadedFromCloud = useRef(false);
  
  // All state starts empty - will be loaded from Google Sheets only
  const [entries, setEntries] = useState<ServiceEntry[]>([]);
  const [services, setServices] = useState<ServiceDefinition[]>([]);
  const [therapists, setTherapists] = useState<TherapistDefinition[]>([]);
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(DEFAULT_ADMIN_CONFIG);
  const [tenants, setTenants] = useState<AdminConfig[]>([]);

  // Filtered Data based on Active Tenant
  const filteredServices = services.filter(s => 
     !s.companyName || (s.companyName === adminConfig.companyName && s.branchName === adminConfig.branchName)
  );

  const filteredTherapists = therapists.filter(t => 
     !t.companyName || (t.companyName === adminConfig.companyName && t.branchName === adminConfig.branchName)
  );

  // Sync functions - only called after user actions, not on initial load
  const syncEntriesToCloud = useCallback((newEntries: ServiceEntry[]) => {
    if (hasLoadedFromCloud.current && googleSheetService.isConnected()) {
      googleSheetService.syncEntries(newEntries);
    }
  }, []);

  const syncMetadataToCloud = useCallback((
    newServices: ServiceDefinition[], 
    newTherapists: TherapistDefinition[], 
    newTenants: AdminConfig[]
  ) => {
    if (hasLoadedFromCloud.current && googleSheetService.isConnected()) {
      googleSheetService.syncMetadata(newServices, newTherapists, newTenants);
    }
  }, []);

  // Load data from Google Sheets
  const loadFromGoogle = useCallback(async () => {
    console.log("Starting to load from Google Sheets...");
    setIsLoading(true);
    setConnectionError(false);
    
    if (googleSheetService.isConnected()) {
      try {
        const cloudData = await googleSheetService.fetchAll();
        console.log("Cloud data received:", cloudData);
        
        if (cloudData) {
          // Load all data from cloud
          if (cloudData.entries) {
            console.log("Loading entries:", cloudData.entries.length);
            setEntries(cloudData.entries);
          }
          if (cloudData.services) {
            console.log("Loading services:", cloudData.services.length);
            setServices(cloudData.services);
          }
          if (cloudData.therapists) {
            console.log("Loading therapists:", cloudData.therapists.length);
            setTherapists(cloudData.therapists);
          }
          
          // Handle Admin/Tenants
          if (cloudData.admin) {
            if (Array.isArray(cloudData.admin) && cloudData.admin.length > 0) {
              console.log("Loading tenants:", cloudData.admin.length);
              setTenants(cloudData.admin);
              const currentInList = cloudData.admin.find((t: AdminConfig) => t.id === adminConfig.id);
              if (currentInList) {
                setAdminConfig(currentInList);
              }
            } else if (!Array.isArray(cloudData.admin) && cloudData.admin.id) {
              console.log("Loading legacy admin config");
              setTenants([cloudData.admin]);
              setAdminConfig(cloudData.admin);
            }
          }
          hasLoadedFromCloud.current = true;
          setConnectionError(false);
        } else {
          console.error("No data returned from Google Sheets");
          setConnectionError(true);
        }
      } catch (e) {
        console.error("Failed to load from Google Sheets:", e);
        setConnectionError(true);
      }
    } else {
      console.error("Google Sheets not connected");
      setConnectionError(true);
    }
    setIsLoading(false);
  }, [adminConfig.id]);

  // Load tenant data on mount (for login)
  useEffect(() => {
    const loadTenants = async () => {
      if (googleSheetService.isConnected()) {
        try {
          const cloudData = await googleSheetService.fetchAll();
          if (cloudData?.admin) {
            if (Array.isArray(cloudData.admin) && cloudData.admin.length > 0) {
              setTenants(cloudData.admin);
            } else if (!Array.isArray(cloudData.admin) && cloudData.admin.id) {
              setTenants([cloudData.admin]);
            }
          }
        } catch (e) {
          console.error("Failed to load tenants:", e);
        }
      }
    };
    loadTenants();
  }, []);

  // Load full data after login
  useEffect(() => {
    if (isLoggedIn) {
      loadFromGoogle();
    }
  }, [isLoggedIn]);

  // Handle login
  const handleLogin = (loggedInAdmin: AdminConfig) => {
    setAdminConfig(loggedInAdmin);
    setIsLoggedIn(true);
  };

  // Retry connection
  const handleRetry = () => {
    loadFromGoogle();
  };

  // Entry handlers - sync after each action
  const handleAddEntry = (entry: ServiceEntry) => {
    const newEntry = { 
      ...entry,
      companyName: adminConfig.companyName,
      branchName: adminConfig.branchName 
    };

    setEntries(prev => {
      const index = prev.findIndex(e => e.id === entry.id);
      let newEntries: ServiceEntry[];
      if (index >= 0) {
        newEntries = [...prev];
        newEntries[index] = newEntry;
      } else {
        newEntries = [...prev, newEntry];
      }
      syncEntriesToCloud(newEntries);
      return newEntries;
    });
    setActiveTab(TabView.HOME);
    setEditingEntry(null);
  };

  const handleEditEntry = (entry: ServiceEntry) => {
    setEditingEntry(entry);
    setActiveTab(TabView.ADD);
  };

  const handleDeleteEntry = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setEntries(prev => {
        const newEntries = prev.filter(e => e.id !== id);
        syncEntriesToCloud(newEntries);
        return newEntries;
      });
    }
  };

  // Service handlers
  const handleAddService = (service: ServiceDefinition) => {
    const serviceWithContext = { ...service, companyName: adminConfig.companyName, branchName: adminConfig.branchName };
    setServices(prev => {
      const newServices = [...prev, serviceWithContext];
      syncMetadataToCloud(newServices, therapists, tenants);
      return newServices;
    });
  };

  const handleUpdateService = (updatedService: ServiceDefinition) => {
    setServices(prev => {
      const newServices = prev.map(s => s.id === updatedService.id 
        ? { ...updatedService, companyName: adminConfig.companyName, branchName: adminConfig.branchName } 
        : s
      );
      syncMetadataToCloud(newServices, therapists, tenants);
      return newServices;
    });
  };

  const handleDeleteService = (id: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      setServices(prev => {
        const newServices = prev.filter(s => s.id !== id);
        syncMetadataToCloud(newServices, therapists, tenants);
        return newServices;
      });
    }
  };

  // Therapist handlers
  const handleAddTherapist = (therapist: TherapistDefinition) => {
    const therapistWithContext = { ...therapist, companyName: adminConfig.companyName, branchName: adminConfig.branchName };
    setTherapists(prev => {
      const newTherapists = [...prev, therapistWithContext];
      syncMetadataToCloud(services, newTherapists, tenants);
      return newTherapists;
    });
  };

  const handleUpdateTherapist = (updatedTherapist: TherapistDefinition) => {
    setTherapists(prev => {
      const newTherapists = prev.map(t => t.id === updatedTherapist.id 
        ? { ...updatedTherapist, companyName: adminConfig.companyName, branchName: adminConfig.branchName } 
        : t
      );
      syncMetadataToCloud(services, newTherapists, tenants);
      return newTherapists;
    });
  };

  const handleDeleteTherapist = (id: string) => {
    if (window.confirm('Are you sure you want to delete this therapist?')) {
      setTherapists(prev => {
        const newTherapists = prev.filter(t => t.id !== id);
        syncMetadataToCloud(services, newTherapists, tenants);
        return newTherapists;
      });
    }
  };

  // Admin config handlers
  const handleUpdateAdminConfig = (config: AdminConfig) => {
    setAdminConfig(config);
    setTenants(prev => {
      const index = prev.findIndex(t => t.id === config.id);
      let newTenants: AdminConfig[];
      if (index >= 0) {
        newTenants = [...prev];
        newTenants[index] = config;
      } else {
        newTenants = [...prev, config];
      }
      syncMetadataToCloud(services, therapists, newTenants);
      return newTenants;
    });
  };

  const handleUpdateTenants = (newTenants: AdminConfig[]) => {
    setTenants(newTenants);
    syncMetadataToCloud(services, therapists, newTenants);
  };

  // User Access handlers
  const handleAddUser = (user: AdminConfig) => {
    setTenants(prev => {
      const newTenants = [...prev, user];
      syncMetadataToCloud(services, therapists, newTenants);
      return newTenants;
    });
  };

  const handleUpdateUser = (updatedUser: AdminConfig) => {
    setTenants(prev => {
      const newTenants = prev.map(u => u.id === updatedUser.id ? updatedUser : u);
      syncMetadataToCloud(services, therapists, newTenants);
      return newTenants;
    });
  };

  const handleDeleteUser = (id: string) => {
    if (window.confirm('Are you sure you want to delete this user? They will no longer be able to log in.')) {
      setTenants(prev => {
        const newTenants = prev.filter(u => u.id !== id);
        syncMetadataToCloud(services, therapists, newTenants);
        return newTenants;
      });
    }
  };

  // Show login page if not logged in
  if (!isLoggedIn) {
    return (
      <LoginPage
        tenants={tenants}
        defaultAdmin={DEFAULT_ADMIN_CONFIG}
        onLogin={handleLogin}
        onMenuClick={() => {}}
      />
    );
  }

  // Render loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Loader2 size={48} className="animate-spin text-teal-600 mb-4" />
        <p className="text-gray-500 font-medium">Connecting to Google Sheets...</p>
      </div>
    );
  }

  // Render connection error state
  if (connectionError) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <CloudOff size={40} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Cannot Connect to Server</h1>
          <p className="text-gray-500 mb-6">
            Unable to connect to Google Sheets database. Please check your internet connection and try again.
          </p>
          <button
            onClick={handleRetry}
            className="w-full bg-teal-600 text-white py-3 px-6 rounded-xl font-bold hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw size={20} />
            Retry Connection
          </button>
          <p className="text-xs text-gray-400 mt-4">
            If the problem persists, check the Google Sheet URL in Admin Settings.
          </p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case TabView.HOME:
        const displayEntries = entries.filter((e: any) => 
            !e.companyName || (e.companyName === adminConfig.companyName && e.branchName === adminConfig.branchName)
        );
        return <EntryList entries={displayEntries} onDelete={handleDeleteEntry} onEdit={handleEditEntry} />;
      
      case TabView.ADD:
        return (
          <AddEntryForm 
            onAdd={handleAddEntry} 
            onCancel={() => { setActiveTab(TabView.HOME); setEditingEntry(null); }} 
            availableServices={filteredServices}
            availableTherapists={filteredTherapists}
            initialData={editingEntry}
          />
        );
      
      case TabView.STATS:
        const statsEntries = entries.filter((e: any) => 
            !e.companyName || (e.companyName === adminConfig.companyName && e.branchName === adminConfig.branchName)
        );
        return <StatsDashboard entries={statsEntries} />;
      
      case TabView.ADMIN:
        return (
          <AdminPage 
            services={filteredServices} 
            onAddService={handleAddService} 
            onUpdateService={handleUpdateService}
            onDeleteService={handleDeleteService}
            therapists={filteredTherapists}
            onAddTherapist={handleAddTherapist}
            onUpdateTherapist={handleUpdateTherapist}
            onDeleteTherapist={handleDeleteTherapist}
            
            adminConfig={adminConfig}
            tenants={tenants}
            onUpdateAdminConfig={handleUpdateAdminConfig}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            
            onSuperAdminClick={() => setActiveTab(TabView.SUPER_ADMIN)}
            onCancel={() => setActiveTab(TabView.HOME)}
          />
        );

      case TabView.SUPER_ADMIN:
        return (
            <SuperAdminPage 
                tenants={tenants}
                onUpdateTenants={handleUpdateTenants}
                onCancel={() => setActiveTab(TabView.ADMIN)}
            />
        );

      default:
        return <EntryList entries={entries} onDelete={handleDeleteEntry} onEdit={handleEditEntry} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Header 
        onMenuClick={() => setActiveTab(TabView.ADMIN)} 
        companyName={adminConfig.companyName}
        branchName={adminConfig.branchName}
      />
      
      <main className="w-full max-w-7xl mx-auto min-h-screen bg-gray-50 shadow-2xl relative transition-all duration-300">
        {renderContent()}
      </main>

      {activeTab !== TabView.ADMIN && activeTab !== TabView.SUPER_ADMIN && (
        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      )}
    </div>
  );
};

export default App;
