import React, { useState, useEffect } from 'react';
import { ServiceEntry } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { generateDailyInsight } from '../services/geminiService';
import { Sparkles, TrendingUp, Users, DollarSign, Loader2, Calendar, Filter, Printer, ArrowUpDown } from 'lucide-react';

interface StatsDashboardProps {
  entries: ServiceEntry[];
}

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

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ entries }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Date Range State
  // Default to current date for both start and end
  const today = new Date();
  const todayString = today.toISOString().split('T')[0];
  
  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState(todayString);

  // Filter & Sort State
  const [filterType, setFilterType] = useState<'ALL' | 'THERAPIST' | 'SERVICE'>('ALL');
  const [filterValue, setFilterValue] = useState<string>('');
  const [sortBy, setSortBy] = useState<'DATE' | 'THERAPIST' | 'SERVICE'>('DATE');

  // Extract unique values for filters
  const uniqueTherapists = Array.from(new Set(entries.map(e => e.therapist))).sort();
  const uniqueServices = Array.from(new Set(entries.map(e => e.serviceType))).sort();

  // Reset filter value when type changes
  useEffect(() => {
    if (filterType === 'ALL') {
      setFilterValue('');
    } else if (filterType === 'THERAPIST' && uniqueTherapists.length > 0) {
      setFilterValue(uniqueTherapists[0]);
    } else if (filterType === 'SERVICE' && uniqueServices.length > 0) {
      setFilterValue(uniqueServices[0]);
    }
  }, [filterType, uniqueTherapists, uniqueServices]);

  // Filter Data Logic
  const filteredEntries = entries.filter(entry => {
    // 1. Date Range Filter (convert ISO date to YYYY-MM-DD for comparison)
    const entryDate = new Date(entry.date).toISOString().split('T')[0];
    if (entryDate < startDate || entryDate > endDate) return false;

    // 2. Category Filter
    if (filterType === 'THERAPIST') {
      return entry.therapist === filterValue;
    }
    if (filterType === 'SERVICE') {
      return entry.serviceType === filterValue;
    }
    return true;
  });

  // Sort Data Logic
  const sortedEntries = [...filteredEntries].sort((a, b) => {
    if (sortBy === 'DATE') {
      // Sort by Date then Time (handles ISO format)
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) return dateA - dateB;
      // If same date, sort by time
      return new Date(a.timeIn).getTime() - new Date(b.timeIn).getTime();
    } else if (sortBy === 'THERAPIST') {
      return a.therapist.localeCompare(b.therapist);
    } else if (sortBy === 'SERVICE') {
      return a.serviceType.localeCompare(b.serviceType);
    }
    return 0;
  });

  const totalRevenue = filteredEntries.reduce((acc, curr) => acc + curr.amount, 0);
  const totalClients = filteredEntries.length;

  // Chart Data Preparation
  const therapistData = filteredEntries.reduce((acc, curr) => {
    acc[curr.therapist] = (acc[curr.therapist] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);

  const barChartData = Object.keys(therapistData).map(key => ({
    name: key,
    revenue: therapistData[key]
  })).sort((a, b) => b.revenue - a.revenue);

  const serviceData = filteredEntries.reduce((acc, curr) => {
    acc[curr.serviceType] = (acc[curr.serviceType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const pieChartData = Object.keys(serviceData).map(key => ({
      name: key,
      value: serviceData[key]
  }));

  const handleGenerateInsight = async () => {
    setLoading(true);
    let contextDescription = `Report from ${formatDate(startDate)} to ${formatDate(endDate)}`;
    if (filterType === 'THERAPIST') contextDescription += ` filtered for Therapist: ${filterValue}`;
    if (filterType === 'SERVICE') contextDescription += ` filtered for Service: ${filterValue}`;

    const result = await generateDailyInsight(sortedEntries, contextDescription);
    setInsight(result);
    setLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const COLORS = ['#0d9488', '#14b8a6', '#5eead4', '#99f6e4', '#ccfbf1'];

  return (
    <div className="pb-24 pt-4 px-4 space-y-4 print:p-0 print:space-y-2">
      
      {/* Report Controls (Hidden in Print) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 print:hidden">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-gray-800 font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
            <Calendar size={16} className="text-teal-600"/> 
            Report Settings
          </h3>
          <button 
            onClick={handlePrint}
            className="flex items-center gap-1 text-xs bg-gray-800 text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Printer size={14} /> Print Report
          </button>
        </div>
        
        <div className="space-y-3">
          {/* Date Range Selector */}
          <div className="flex gap-2">
            <div className="w-1/2">
              <label className="text-xs text-gray-500 font-semibold mb-1 block">From</label>
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => { setStartDate(e.target.value); setInsight(null); }}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="w-1/2">
              <label className="text-xs text-gray-500 font-semibold mb-1 block">To</label>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => { setEndDate(e.target.value); setInsight(null); }}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Filter & Sort Row - Combined */}
          <div className="flex gap-2">
            <div className="w-1/3">
               <label className="text-xs text-gray-500 font-semibold mb-1 block flex items-center gap-1">
                 <Filter size={10} /> Filter By
               </label>
               <select 
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value as any); setInsight(null); }}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
               >
                 <option value="ALL">All</option>
                 <option value="THERAPIST">Therapist</option>
                 <option value="SERVICE">Service</option>
               </select>
            </div>
            
            <div className="w-1/3">
               <label className="text-xs text-gray-500 font-semibold mb-1 block truncate">
                 {filterType === 'ALL' ? 'Value' : (filterType === 'THERAPIST' ? 'Therapist' : 'Service')}
               </label>
               <select 
                 value={filterValue}
                 onChange={(e) => { setFilterValue(e.target.value); setInsight(null); }}
                 disabled={filterType === 'ALL'}
                 className={`w-full p-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 ${filterType === 'ALL' ? 'bg-gray-100 text-gray-400' : 'bg-gray-50'}`}
               >
                 {filterType === 'ALL' && <option>--</option>}
                 {filterType === 'THERAPIST' && uniqueTherapists.map(t => <option key={t} value={t}>{t}</option>)}
                 {filterType === 'SERVICE' && uniqueServices.map(s => <option key={s} value={s}>{s}</option>)}
               </select>
            </div>

            <div className="w-1/3">
              <label className="text-xs text-gray-500 font-semibold mb-1 block flex items-center gap-1 truncate">
                <ArrowUpDown size={10} /> Sort
              </label>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="DATE">Date</option>
                <option value="THERAPIST">Therapist</option>
                <option value="SERVICE">Service</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {sortedEntries.length === 0 ? (
        <div className="text-center py-10 text-gray-400 bg-white rounded-xl border border-dashed border-gray-200">
          <p>No records found for this period.</p>
        </div>
      ) : (
        <>
          {/* Summary Cards (Hidden in Print for cleaner look? No, user might want summary. Let's keep specific print styles minimal) */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 print:border-gray-300">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <DollarSign size={16} />
                <span className="text-xs uppercase font-bold">Total Revenue</span>
              </div>
              <p className="text-2xl font-bold text-teal-700">
                {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(totalRevenue)}
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 print:border-gray-300">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <Users size={16} />
                <span className="text-xs uppercase font-bold">Total Clients</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">{totalClients}</p>
            </div>
          </div>

          {/* AI Insight (Hidden in Print) */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-100 relative transition-all print:hidden">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-indigo-900 font-bold flex items-center gap-2">
                <Sparkles size={18} className="text-indigo-500" />
                AI Analysis
              </h3>
              <button 
                onClick={handleGenerateInsight}
                disabled={loading}
                className="text-xs bg-white text-indigo-600 px-3 py-1 rounded-full shadow-sm font-medium hover:bg-indigo-50 border border-indigo-200 disabled:opacity-50 flex items-center gap-1"
              >
                {loading ? <Loader2 size={12} className="animate-spin" /> : 'Generate Report'}
              </button>
            </div>
            {insight ? (
              <p className="text-sm text-indigo-800 leading-relaxed animate-fade-in">{insight}</p>
            ) : (
              <p className="text-sm text-indigo-400 italic">Tap "Generate Report" for insights.</p>
            )}
          </div>

          {/* Printable Report Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden print:shadow-none print:border-none print:rounded-none">
             <div className="p-4 bg-teal-50 border-b border-teal-100 print:bg-transparent print:border-b-2 print:border-black print:px-0">
               <h3 className="font-bold text-gray-800 text-lg">Detailed Service Report</h3>
               <p className="text-xs text-gray-500 print:text-black">
                 Period: {formatDate(startDate)} to {formatDate(endDate)} 
                 {filterType !== 'ALL' && ` | Filter: ${filterType} (${filterValue})`}
               </p>
             </div>
             
             <div className="overflow-x-auto print:overflow-visible">
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider print:bg-transparent print:text-black print:border-b print:border-black">
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300">Date</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300">Client</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300 hidden sm:table-cell print:table-cell">Address</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300">Service</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300">Time</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300 text-right">Amount</th>
                     <th className="p-3 font-semibold border-b border-gray-100 print:border-gray-300">Therapist</th>
                   </tr>
                 </thead>
                 <tbody className="text-sm text-gray-700">
                   {sortedEntries.map((entry, index) => (
                     <tr key={entry.id} className="hover:bg-gray-50 border-b border-gray-50 print:border-gray-300">
                       <td className="p-3 whitespace-nowrap">{formatDate(entry.date)}</td>
                       <td className="p-3 font-medium">{entry.clientName}</td>
                       <td className="p-3 hidden sm:table-cell print:table-cell">{entry.address}</td>
                       <td className="p-3">
                         <span className="inline-block px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-600 print:bg-transparent print:text-black print:p-0 print:border-0">
                           {entry.serviceType}
                         </span>
                       </td>
                       <td className="p-3 whitespace-nowrap text-xs text-gray-500 print:text-black">
                         {formatTime(entry.timeIn)} - {formatTime(entry.timeOut)}
                       </td>
                       <td className="p-3 text-right font-mono font-medium">
                         {new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(entry.amount)}
                       </td>
                       <td className="p-3">{entry.therapist}</td>
                     </tr>
                   ))}
                   {/* Total Row */}
                   <tr className="bg-gray-50 font-bold print:bg-transparent print:border-t-2 print:border-black">
                     <td colSpan={5} className="p-3 text-right uppercase text-xs tracking-wider">Total</td>
                     <td className="p-3 text-right">
                       {new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(totalRevenue)}
                     </td>
                     <td></td>
                   </tr>
                 </tbody>
               </table>
             </div>
          </div>

          {/* Visual Charts (Hidden in Print) */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 print:hidden">
            <h3 className="text-gray-700 font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-teal-500" />
                Charts
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData}>
                  <XAxis dataKey="name" tick={{fontSize: 12}} />
                  <YAxis tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: 'transparent'}} />
                  <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};