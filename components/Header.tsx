import React from 'react';
import { Settings, Bell } from 'lucide-react';
import { TabView } from '../types';

interface HeaderProps {
  onMenuClick: () => void;
  companyName: string;
  branchName: string;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, companyName, branchName }) => {
  return (
    <div className="bg-teal-600 text-white shadow-md sticky top-0 z-50 print:hidden">
      <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button 
            onClick={onMenuClick}
            className="p-1 hover:bg-teal-700 rounded-full transition-colors"
            title="Admin Settings"
          >
            <Settings size={24} />
          </button>
          <div className="flex flex-col">
             <h1 className="text-lg font-bold tracking-tight leading-tight">{companyName}</h1>
             <span className="text-xs text-teal-100 font-medium">{branchName}</span>
          </div>
        </div>
        <button className="p-1 hover:bg-teal-700 rounded-full relative">
          <Bell size={24} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full border border-teal-600"></span>
        </button>
      </div>
    </div>
  );
};