import React from 'react';
import { Home, PlusCircle, BarChart2 } from 'lucide-react';
import { TabView } from '../types';

interface BottomNavProps {
  activeTab: TabView;
  setActiveTab: (tab: TabView) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 pb-safe print:hidden">
      <div className="max-w-7xl mx-auto px-4 h-16 flex justify-around items-center">
        <button 
          onClick={() => setActiveTab(TabView.HOME)}
          className={`flex flex-col items-center justify-center w-full h-full ${activeTab === TabView.HOME ? 'text-teal-600' : 'text-gray-500'}`}
        >
          <Home size={24} fill={activeTab === TabView.HOME ? "currentColor" : "none"} />
          <span className="text-xs mt-1 font-medium">Log</span>
        </button>

        <button 
          onClick={() => setActiveTab(TabView.ADD)}
          className={`flex flex-col items-center justify-center w-full h-full ${activeTab === TabView.ADD ? 'text-teal-600' : 'text-gray-500'}`}
        >
          <PlusCircle size={24} fill={activeTab === TabView.ADD ? "currentColor" : "none"} />
          <span className="text-xs mt-1 font-medium">Add</span>
        </button>

        <button 
          onClick={() => setActiveTab(TabView.STATS)}
          className={`flex flex-col items-center justify-center w-full h-full ${activeTab === TabView.STATS ? 'text-teal-600' : 'text-gray-500'}`}
        >
          <BarChart2 size={24} fill={activeTab === TabView.STATS ? "currentColor" : "none"} />
          <span className="text-xs mt-1 font-medium">Insights</span>
        </button>
      </div>
    </div>
  );
};