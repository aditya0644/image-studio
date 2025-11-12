import React, { useState } from 'react';
import { Tab } from './types';
import Tabs from './components/Tabs';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import ImageAnimator from './components/ImageAnimator';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('generate');

    const renderContent = () => {
        switch (activeTab) {
            case 'generate':
                return <ImageGenerator />;
            case 'edit':
                return <ImageEditor />;
            case 'animate':
                return <ImageAnimator />;
            default:
                return <ImageGenerator />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
            <main className="container mx-auto px-4 py-8">
                <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500">
                        AI Image Studio
                    </h1>
                    <p className="mt-2 text-lg text-gray-400">
                        Generate, Edit, and Animate your wildest ideas into reality.
                    </p>
                </header>
                
                <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
                
                <div className="mt-8 bg-gray-800/50 p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-700">
                    {renderContent()}
                </div>
            </main>
            <footer className="text-center py-4 text-gray-500 text-sm">
                <p>Powered by Google Gemini</p>
            </footer>
        </div>
    );
};

export default App;
