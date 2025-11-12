import React from 'react';

interface AspectRatioSelectorProps {
    label: string;
    ratios: string[];
    selectedRatio: string;
    onSelectRatio: (ratio: string) => void;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ label, ratios, selectedRatio, onSelectRatio }) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{label}</label>
            <div className="flex flex-wrap gap-2">
                {ratios.map((ratio) => (
                    <button
                        key={ratio}
                        onClick={() => onSelectRatio(ratio)}
                        className={`
                            px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ease-in-out border-2
                            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-pink-500
                            ${
                                selectedRatio === ratio
                                    ? 'bg-pink-600 border-pink-600 text-white'
                                    : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500'
                            }
                        `}
                    >
                        {ratio}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default AspectRatioSelector;
