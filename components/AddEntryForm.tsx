import React, { useState } from 'react';
import { ServiceEntry, ServiceDefinition, TherapistDefinition } from '../types';
import { Save, X } from 'lucide-react';

interface AddEntryFormProps {
  onAdd: (entry: ServiceEntry) => void;
  onCancel: () => void;
  availableServices: ServiceDefinition[];
  availableTherapists: TherapistDefinition[];
  initialData?: ServiceEntry | null;
}

export const AddEntryForm: React.FC<AddEntryFormProps> = ({ onAdd, onCancel, availableServices, availableTherapists, initialData }) => {
  // Default to first service or fallback
  const defaultService = availableServices.length > 0 ? availableServices[0] : { name: 'Signature', defaultPrice: 500 };
  const defaultTherapist = availableTherapists.length > 0 ? availableTherapists[0].name : 'Unknown';

  // Helper to convert ISO date to YYYY-MM-DD format for date input
  const isoToDateInput = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      return date.toISOString().split('T')[0];
    } catch {
      return isoString.includes('T') ? isoString.split('T')[0] : isoString;
    }
  };

  // Helper to convert ISO time to HH:MM format for time input
  const isoToTimeInput = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      const hours = date.getUTCHours().toString().padStart(2, '0');
      const minutes = date.getUTCMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch {
      // If it's already in HH:MM format, return as is
      if (isoString.includes(':') && !isoString.includes('T')) {
        return isoString;
      }
      return '08:00';
    }
  };

  const [formData, setFormData] = useState({
    date: initialData?.date ? isoToDateInput(initialData.date) : new Date().toISOString().split('T')[0],
    clientName: initialData?.clientName || '',
    address: initialData?.address || 'Sor City',
    serviceType: initialData?.serviceType || defaultService.name,
    timeIn: initialData?.timeIn ? isoToTimeInput(initialData.timeIn) : '08:00',
    timeOut: initialData?.timeOut ? isoToTimeInput(initialData.timeOut) : '09:00',
    amount: initialData ? initialData.amount.toString() : defaultService.defaultPrice.toString(),
    therapist: initialData?.therapist || defaultTherapist
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert date to ISO format (2025-11-26T00:00:00.000Z) - midnight UTC
    const dateISO = new Date(`${formData.date}T00:00:00.000Z`).toISOString();
    
    // Convert time to ISO format - save exactly as user entered, treating as UTC
    // User enters "16:00" -> save as "2025-11-26T16:00:00.000Z"
    const timeInISO = `${formData.date}T${formData.timeIn}:00.000Z`;
    const timeOutISO = `${formData.date}T${formData.timeOut}:00.000Z`;
    
    const newEntry: ServiceEntry = {
      id: initialData?.id || Date.now().toString(),
      date: dateISO,
      clientName: formData.clientName,
      address: formData.address,
      serviceType: formData.serviceType,
      timeIn: timeInISO,
      timeOut: timeOutISO,
      amount: parseFloat(formData.amount),
      therapist: formData.therapist
    };
    onAdd(newEntry);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedName = e.target.value;
    const serviceDef = availableServices.find(s => s.name === selectedName);
    
    // Only update price if we are NOT editing, or if user changed service type while editing
    // If editing, we generally want to keep the custom price unless service type changes explicitly?
    // Current logic: update price on service change. 
    setFormData(prev => ({ 
      ...prev, 
      serviceType: selectedName,
      amount: serviceDef ? serviceDef.defaultPrice.toString() : prev.amount
    }));
  };

  return (
    <div className="px-4 pt-4 pb-24 max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2">
          {initialData ? 'Edit Service Record' : 'New Service Record'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
             <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Date</label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
             <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Address</label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Client Name</label>
            <input
              type="text"
              name="clientName"
              placeholder="e.g. Juan Dela Cruz"
              required
              value={formData.clientName}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Service</label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleServiceChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
              >
                {availableServices.length > 0 ? (
                  availableServices.map(service => (
                    <option key={service.id} value={service.name}>{service.name}</option>
                  ))
                ) : (
                  <option value="Signature">Signature</option>
                )}
              </select>
            </div>
            <div>
               <label className="block text-xs font-semibold text-gray-500 mb-1">Therapist</label>
              <select
                name="therapist"
                value={formData.therapist}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
              >
                {availableTherapists.length > 0 ? (
                  availableTherapists.map(therapist => (
                    <option key={therapist.id} value={therapist.name}>{therapist.name}</option>
                  ))
                ) : (
                  <option value="Unknown">Unknown</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Time In</label>
              <input
                type="time"
                name="timeIn"
                required
                value={formData.timeIn}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Time Out</label>
              <input
                type="time"
                name="timeOut"
                required
                value={formData.timeOut}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">Amount (PHP)</label>
            <input
              type="number"
              name="amount"
              required
              min="0"
              step="50"
              value={formData.amount}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent font-mono text-lg"
            />
          </div>

          <div className="flex gap-4 pt-4">
             <button
              type="button"
              onClick={onCancel}
              className="flex-1 flex items-center justify-center gap-2 p-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              <X size={20} />
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 p-3 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors shadow-md"
            >
              <Save size={20} />
              {initialData ? 'Update Record' : 'Save Record'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};