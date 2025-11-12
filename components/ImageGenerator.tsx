import React, { useState, useCallback } from 'react';
import { generateImage } from '../services/geminiService';
import type { GenerationAspectRatio } from '../types';
import AspectRatioSelector from './AspectRatioSelector';
import LoadingSpinner from './LoadingSpinner';
import GeneratedImage from './GeneratedImage';

const ImageGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<GenerationAspectRatio>('1:1');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const aspectRatios: GenerationAspectRatio[] = ["1:1", "3:4", "4:3", "9:16", "16:9"];

    const handleGenerate = useCallback(async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);
        try {
            const imageUrl = await generateImage(prompt, aspectRatio);
            setGeneratedImage(imageUrl);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [prompt, aspectRatio]);

    return (
        <div className="flex flex-col gap-6">
            <div>
                <label htmlFor="prompt-generate" className="block text-sm font-medium text-gray-400 mb-2">
                    Enter a prompt to create an image
                </label>
                <textarea
                    id="prompt-generate"
                    rows={3}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition"
                    placeholder="e.g., A futuristic city at sunset with flying cars, photorealistic"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                />
            </div>
            <AspectRatioSelector
                label="Select Aspect Ratio"
                ratios={aspectRatios}
                selectedRatio={aspectRatio}
                onSelectRatio={(ratio) => setAspectRatio(ratio as GenerationAspectRatio)}
            />
            <button
                onClick={handleGenerate}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {isLoading ? <><LoadingSpinner /> Generating...</> : '✨ Generate Image'}
            </button>

            {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}
            
            {isLoading && !generatedImage && (
                 <div className="flex flex-col items-center justify-center p-8 bg-gray-900/50 rounded-lg">
                    <LoadingSpinner />
                    <p className="mt-2 text-gray-400">Creating your vision...</p>
                 </div>
            )}
            
            {generatedImage && <GeneratedImage src={generatedImage} alt={prompt} />}
        </div>
    );
};

export default ImageGenerator;
