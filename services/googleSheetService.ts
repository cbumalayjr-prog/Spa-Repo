import { ServiceEntry, ServiceDefinition, TherapistDefinition, AdminConfig } from '../types';

export interface AppData {
  entries: ServiceEntry[];
  services: ServiceDefinition[];
  therapists: TherapistDefinition[];
  settings?: { companyName: string; branchName: string }; // Legacy support
  admin: AdminConfig[] | AdminConfig; // Supports both array (new) and single object (legacy)
}

export const DEFAULT_DB_URL = "https://script.google.com/macros/s/AKfycbxKPiIFWiTyocS5dVPL-sYeaGUIcXe9bm2zw9czOxPE9EiNSVLfcKVPCmGmPZOD0NRP/exec";

const getUrl = () => {
  let url = localStorage.getItem('https://script.google.com/macros/s/AKfycbxMBSUrmdx07S81OVytzUzD1lNzk_JhkUebdJA6k5kDj7re8WQittHmkWIEWBVEnQIm/exec') || DEFAULT_DB_URL;
  return url.trim();
};

// Helper to map incoming data (Sheet -> App)
// Converts "company name" (Sheet) to "companyName" (App)
const mapFromSheet = (item: any) => {
  if (!item) return item;
  const companyName = item['company name'] || item['companyName']; // Handle both formats
  return {
    ...item,
    companyName: companyName,
    'company name': undefined // Clean up
  };
};

// Helper to map outgoing data (App -> Sheet)
// Converts "companyName" (App) to "company name" (Sheet) to match screenshot requirements
const mapToSheet = (item: any) => {
  if (!item) return item;
  const { companyName, ...rest } = item;
  
  // If companyName exists, use 'company name' key. Otherwise just return rest.
  if (companyName !== undefined) {
    return {
      ...rest,
      'company name': companyName
    };
  }
  return item;
};

export const googleSheetService = {
  // Check if connected
  isConnected: () => !!getUrl(),

  // Fetch all data from sheets
  fetchAll: async (): Promise<AppData | null> => {
    const url = getUrl();
    if (!url) return null;
    
    // Basic validation
    if (!url.endsWith('/exec')) {
        console.warn("Google Sheet URL should end with /exec");
    }

    try {
      // Append timestamp to prevent browser caching
      const fetchUrl = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
      
      const response = await fetch(fetchUrl, {
          method: 'GET',
          mode: 'cors', // Explicitly request CORS
          redirect: 'follow',
          // Removed credentials: 'omit' to see if it helps with specific browser policies
      });
      
      if (!response.ok) {
         throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      // Guard against HTML error pages from Google (e.g. script permissions error)
      if (text.trim().startsWith('<')) {
          console.error("Received HTML response. PLEASE CHECK: Google Script deployment must be set to 'Who has access: Anyone'.");
          return null;
      }

      try {
        const data = JSON.parse(text);
        // Apply mapping to loaded data
        return {
          ...data,
          entries: Array.isArray(data.entries) ? data.entries.map(mapFromSheet) : [],
          services: Array.isArray(data.services) ? data.services.map(mapFromSheet) : [],
          therapists: Array.isArray(data.therapists) ? data.therapists.map(mapFromSheet) : [],
          admin: Array.isArray(data.admin) ? data.admin.map(mapFromSheet) : (data.admin ? mapFromSheet(data.admin) : [])
        };
      } catch (e) {
        console.error("Failed to parse JSON from Google Sheets", text.substring(0, 100));
        return null;
      }
    } catch (error) {
      console.error("Error fetching from Google Sheet. Possible causes: 1. URL is wrong. 2. Deployment is not 'Anyone'. 3. Network block.", error);
      return null;
    }
  },

  // Sync Entries
  syncEntries: async (entries: ServiceEntry[]) => {
    const url = getUrl();
    if (!url) return;

    // Map entries to match sheet column headers
    const payload = entries.map(mapToSheet);

    try {
      // Use no-cors to prevent "Failed to fetch" on redirects/CORS preflight
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors', 
        cache: 'no-cache',
        headers: { 
          'Content-Type': 'text/plain' 
        },
        body: JSON.stringify({
          action: 'SYNC_ENTRIES',
          payload: payload
        })
      });
    } catch (e) {
      console.error("Sync entries error", e);
    }
  },

  // Sync Metadata (Services, Therapists, AdminConfig List)
  syncMetadata: async (
    services?: ServiceDefinition[], 
    therapists?: TherapistDefinition[], 
    adminConfig?: AdminConfig | AdminConfig[]
  ) => {
    const url = getUrl();
    if (!url) return;

    // Map all metadata types
    const mappedServices = services ? services.map(mapToSheet) : undefined;
    const mappedTherapists = therapists ? therapists.map(mapToSheet) : undefined;
    
    let mappedAdmin;
    if (Array.isArray(adminConfig)) {
        mappedAdmin = adminConfig.map(mapToSheet);
    } else if (adminConfig) {
        mappedAdmin = mapToSheet(adminConfig);
    }

    try {
      // Use no-cors to prevent "Failed to fetch" on redirects/CORS preflight
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: { 
          'Content-Type': 'text/plain' 
        },
        body: JSON.stringify({
          action: 'SYNC_METADATA',
          payload: { 
              services: mappedServices, 
              therapists: mappedTherapists, 
              admin: mappedAdmin 
          }
        })
      });
    } catch (e) {
      console.error("Sync metadata error", e);
    }
  }
};
