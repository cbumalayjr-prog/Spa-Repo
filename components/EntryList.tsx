import React from 'react';
import { ServiceEntry } from '../types';
import { User, MapPin, Clock, Scissors, UserCheck, Trash2, Pencil, DollarSign } from 'lucide-react';

// Helper function to format date as YY-MM-DD (e.g., 25-11-26)
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const year = date.getFullYear().toString().slice(-2); // Last 2 digits
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch {
    return dateString;
  }
};

// Helper function to format time as 12-hour format with AM/PM (e.g., 8:00 PM)
const formatTime = (timeString: string): string => {
  try {
    let hours: number, minutes: number;
    
    // Handle ISO date format (e.g., "2025-11-26T16:00:00.000Z")
    if (timeString.includes('T')) {
      const date = new Date(timeString);
      // Use UTC methods to get the actual stored time, not timezone-converted
      hours = date.getUTCHours();
      minutes = date.getUTCMinutes();
    } 
    // Handle time-only string (e.g., "23:54:17" or "23:54")
    else if (timeString.includes(':')) {
      const parts = timeString.split(':');
      hours = parseInt(parts[0], 10) || 0;
      minutes = parseInt(parts[1], 10) || 0;
    }
    // Fallback
    else {
      return timeString;
    }
    
    const hours12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  } catch {
    return timeString;
  }
};

interface EntryListProps {
  entries: ServiceEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: ServiceEntry) => void;
}

export const EntryList: React.FC<EntryListProps> = ({ entries, onDelete, onEdit }) => {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 mt-20">
        <Scissors size={48} className="mb-4 opacity-50" />
        <p>No services recorded yet.</p>
      </div>
    );
  }

  // Sort by date/time descending (handles ISO format)
  const sortedEntries = [...entries].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    if (dateA !== dateB) return dateB - dateA; // Sort by date descending
    
    // If same date, sort by time
    const timeA = new Date(a.timeIn).getTime();
    const timeB = new Date(b.timeIn).getTime();
    return timeB - timeA; // Sort by time descending
  });

  const totalAmount = entries.reduce((sum, entry) => sum + entry.amount, 0);

  return (
    <div className="pb-24 pt-4 px-4 space-y-4">
      {sortedEntries.map((entry) => (
        <div key={entry.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-teal-500"></div>
          
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <User size={18} className="text-teal-600" />
                {entry.clientName}
              </h3>
              <p className="text-xs text-gray-500 flex items-center gap-1 ml-6">
                <MapPin size={12} /> {entry.address}
              </p>
            </div>
            <div className="text-right">
              <span className="block text-lg font-bold text-teal-700">
                {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(entry.amount)}
              </span>
              <span className="text-xs text-gray-400">{formatDate(entry.date)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 bg-gray-50 p-2 rounded-lg">
            <div className="flex flex-col">
                <span className="text-xs text-gray-400 uppercase font-semibold">Service</span>
                <span className="text-sm font-medium text-gray-700">{entry.serviceType}</span>
            </div>
            <div className="flex flex-col">
                <span className="text-xs text-gray-400 uppercase font-semibold">Therapist</span>
                <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
                   <UserCheck size={14} className="text-purple-500"/> {entry.therapist}
                </span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
            <Clock size={16} className="text-gray-400" />
            <span>{formatTime(entry.timeIn)} - {formatTime(entry.timeOut)}</span>
          </div>

          <div className="absolute bottom-2 right-2 flex gap-1">
            <button 
              onClick={() => onEdit(entry)}
              className="text-xs text-blue-400 hover:text-blue-600 px-2 py-1"
            >
              <Pencil size={16} />
            </button>
            <button 
              onClick={() => onDelete(entry.id)}
              className="text-xs text-red-400 hover:text-red-600 px-2 py-1"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}

      {/* Total Summary Footer */}
      <div className="mt-6 bg-teal-800 text-white rounded-xl shadow-md p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
           <div className="p-2 bg-teal-700 rounded-full">
             <DollarSign size={20} className="text-teal-200" />
           </div>
           <div>
             <span className="block text-xs text-teal-300 font-semibold uppercase tracking-wider">Total Revenue</span>
             <span className="text-xs text-teal-400">{entries.length} Clients</span>
           </div>
        </div>
        <span className="text-2xl font-bold">
           {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(totalAmount)}
        </span>
      </div>
    </div>
  );
};