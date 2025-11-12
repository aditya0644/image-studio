import React from 'react';
import type { Tab } from '../types';

interface TabsProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    const tabs: { id: Tab; label: string, icon: string }[] = [
        { id: 'generate', label: 'Generate', icon: '✨' },
        { id: 'edit', label: 'Edit', icon: '🎨' },
        { id: 'animate', label: 'Animate', icon: '🎬' },
    ];

    return (
        <div className="flex justify-center mb-8 bg-gray-800 p-2 rounded-full shadow-lg">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                        w-1/3 px-4 py-3 text-sm font-semibold rounded-full transition-all duration-300 ease-in-out
                        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-pink-500
                        ${
                            activeTab === tab.id
                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                                : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                        }
                    `}
                >
                    <span className="mr-2">{tab.icon}</span>
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default Tabs;
