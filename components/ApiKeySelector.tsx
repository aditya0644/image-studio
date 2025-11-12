import React from 'react';

interface ApiKeySelectorProps {
    onSelectKey: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => {
    return (
        <div className="text-center p-8 bg-gray-900/50 rounded-lg border border-yellow-500/50">
            <h2 className="text-2xl font-bold text-yellow-400 mb-2">Veo API Key Required</h2>
            <p className="text-gray-400 mb-4">
                To use the image animation feature, you must select an API key associated with a project that has billing enabled.
            </p>
            <p className="text-sm text-gray-500 mb-6">
                For more information, please visit the{' '}
                <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-pink-400 hover:underline"
                >
                    billing documentation
                </a>.
            </p>
            <button
                onClick={onSelectKey}
                className="bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg hover:bg-yellow-400 transition-colors"
            >
                Select API Key
            </button>
        </div>
    );
};

export default ApiKeySelector;
