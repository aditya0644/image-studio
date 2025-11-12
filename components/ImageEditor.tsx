import React, { useState, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import type { UploadedImage } from '../types';
import ImageUpload from './ImageUpload';
import LoadingSpinner from './LoadingSpinner';

const ImageEditor: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
    const [exportQuality, setExportQuality] = useState<number>(0.9);

    const handleEdit = useCallback(async () => {
        if (!uploadedImage) {
            setError('Please upload an image first.');
            return;
        }
        if (!prompt.trim()) {
            setError('Please enter an editing prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setEditedImage(null);
        try {
            const resultUrl = await editImage(uploadedImage.base64, uploadedImage.mimeType, prompt);
            setEditedImage(resultUrl);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [prompt, uploadedImage]);

    const handleDownload = useCallback((src: string | null) => {
        if (!src) {
            setError("No edited image to download.");
            return;
        }

        const extension = exportFormat;
        const mimeType = `image/${exportFormat}`;

        const performDownload = (url: string) => {
            const link = document.createElement('a');
            link.href = url;
            link.download = `ai-edited-${Date.now()}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
        
        const sourceIsPng = src.startsWith('data:image/png');

        if (exportFormat === 'png' && (src.startsWith('data:image/png') || src.startsWith('data:image/webp'))) { // Gemini editor can return WEBP
            performDownload(src);
            return;
        }

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                if (exportFormat === 'jpeg' && (sourceIsPng || src.startsWith('data:image/webp'))) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL(mimeType, exportQuality);
                performDownload(dataUrl);
            } else {
                setError("Could not get canvas context to export image.");
            }
        };
        img.onerror = () => {
            setError("Failed to load image for conversion. Please try downloading as PNG.");
        };
        img.src = src;

    }, [exportFormat, exportQuality]);

    return (
        <div className="flex flex-col gap-6">
            <ImageUpload onImageUpload={setUploadedImage} />

            {uploadedImage && (
                <>
                    <div>
                        <label htmlFor="prompt-edit" className="block text-sm font-medium text-gray-400 mb-2">
                            Describe your desired edit
                        </label>
                        <textarea
                            id="prompt-edit"
                            rows={3}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition"
                            placeholder="e.g., Add a retro filter, remove the person in the background"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleEdit}
                        disabled={isLoading || !uploadedImage}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading ? <><LoadingSpinner /> Editing...</> : '🎨 Edit Image'}
                    </button>
                </>
            )}

            {error && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-center">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {uploadedImage && (
                    <div>
                        <h3 className="text-center font-semibold mb-2 text-gray-400">Original</h3>
                        <img src={uploadedImage.base64} alt="Original upload" className="rounded-lg shadow-lg w-full" />
                    </div>
                )}
                <div>
                     <h3 className="text-center font-semibold mb-2 text-gray-400">Edited</h3>
                     <div className="relative w-full aspect-square bg-gray-900/50 rounded-lg flex items-center justify-center">
                        {isLoading && (
                             <div className="flex flex-col items-center">
                                <LoadingSpinner />
                                <p className="mt-2 text-gray-400">Applying edits...</p>
                            </div>
                        )}
                        {editedImage && !isLoading && (
                            <img src={editedImage} alt="Edited result" className="rounded-lg shadow-lg w-full" />
                        )}
                        {!editedImage && !isLoading && (
                            <p className="text-gray-500">Your edited image will appear here</p>
                        )}
                     </div>
                     {editedImage && !isLoading && (
                        <div className="mt-4 p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                            <h3 className="text-lg font-semibold mb-3 text-gray-300">Export Options</h3>
                            <div className="flex flex-col sm:flex-row gap-4 items-start mb-4">
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Format</label>
                                    <div className="flex gap-2">
                                        {(['png', 'jpeg', 'webp'] as const).map((format) => (
                                            <button
                                                key={format}
                                                onClick={() => setExportFormat(format)}
                                                className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ease-in-out border-2 ${
                                                    exportFormat === format
                                                        ? 'bg-pink-600 border-pink-600 text-white'
                                                        : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500'
                                                }`}
                                            >
                                                {format.toUpperCase()}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {(exportFormat === 'jpeg' || exportFormat === 'webp') && (
                                    <div className="flex-1 w-full">
                                        <label htmlFor="quality-slider-edited" className="block text-sm font-medium text-gray-400 mb-2">Quality: {Math.round(exportQuality * 100)}%</label>
                                        <input
                                            id="quality-slider-edited"
                                            type="range"
                                            min="0.1"
                                            max="1"
                                            step="0.05"
                                            value={exportQuality}
                                            onChange={(e) => setExportQuality(parseFloat(e.target.value))}
                                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                                        />
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={() => handleDownload(editedImage)}
                                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-500 transition-colors flex items-center justify-center"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                                Download Edited Image
                            </button>
                        </div>
                     )}
                </div>
            </div>
        </div>
    );
};

export default ImageEditor;
