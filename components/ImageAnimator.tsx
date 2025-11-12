import React, { useState, useCallback } from 'react';
import { animateImage, VEO_API_KEY_ERROR_MESSAGE } from '../services/geminiService';
import type { UploadedImage, AnimationAspectRatio } from '../types';
import { useVeoApiKey } from '../hooks/useVeoApiKey';
import ImageUpload from './ImageUpload';
import AspectRatioSelector from './AspectRatioSelector';
import LoadingSpinner from './LoadingSpinner';
import ApiKeySelector from './ApiKeySelector';
import GeneratedVideo from './GeneratedVideo';

const ImageAnimator: React.FC = () => {
    const { isKeySelected, isChecking, selectKey, resetKeySelection } = useVeoApiKey();

    const [prompt, setPrompt] = useState<string>('');
    const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
    const [aspectRatio, setAspectRatio] = useState<AnimationAspectRatio>('16:9');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const aspectRatios: AnimationAspectRatio[] = ["16:9", "9:16"];

    const handleAnimate = useCallback(async () => {
        if (!uploadedImage) {
            setError('Please upload an image first.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedVideo(null);
        try {
            const videoUrl = await animateImage(
                uploadedImage.base64,
                uploadedImage.mimeType,
                prompt,
                aspectRatio,
                (message) => setLoadingMessage(message)
            );
            setGeneratedVideo(videoUrl);
        } catch (err: any) {
            if (err.message === VEO_API_KEY_ERROR_MESSAGE) {
                setError("Your API key is invalid or missing permissions. Please select a valid key.");
                resetKeySelection();
            } else {
                setError(err.message || 'An unexpected error occurred during animation.');
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [prompt, uploadedImage, aspectRatio, resetKeySelection]);

    if (isChecking) {
        return (
            <div className="flex flex-col items-center justify-center p-8">
                <LoadingSpinner />
                <p className="mt-2 text-gray-400">Verifying API Key status...</p>
            </div>
        );
    }
    
    if (!isKeySelected) {
        return <ApiKeySelector onSelectKey={selectKey} />;
    }

    return (
        <div className="flex flex-col gap-6">
            <ImageUpload onImageUpload={setUploadedImage} />

            {uploadedImage && (
                <>
                    <div>
                        <label htmlFor="prompt-animate" className="block text-sm font-medium text-gray-400 mb-2">
                            Describe the animation (optional)
                        </label>
                        <textarea
                            id="prompt-animate"
                            rows={3}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition"
                            placeholder="e.g., The car drives off into the sunset, gentle breeze in the trees"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                    </div>

                    <AspectRatioSelector
                        label="Select Video Aspect Ratio"
                        ratios={aspectRatios}
                        selectedRatio={aspectRatio}
                        onSelectRatio={(ratio) => setAspectRatio(ratio as AnimationAspectRatio)}
                    />

                    <button
                        onClick={handleAnimate}
                        disabled={isLoading || !uploadedImage}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading ? <><LoadingSpinner /> Animating...</> : '🎬 Animate Image'}
                    </button>
                </>
            )}

            {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}
            
            {(isLoading || generatedVideo) && (
                 <div className="flex flex-col items-center justify-center p-4 bg-gray-900/50 rounded-lg">
                    {isLoading && (
                        <>
                            <LoadingSpinner />
                            <p className="mt-4 text-gray-300 font-semibold">{loadingMessage}</p>
                            <p className="mt-2 text-sm text-gray-400">Video generation can take a few minutes. Please be patient.</p>
                        </>
                    )}
                    {generatedVideo && !isLoading && <GeneratedVideo src={generatedVideo} />}
                 </div>
            )}
        </div>
    );
};

export default ImageAnimator;
