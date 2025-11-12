import React, { useState, useCallback } from 'react';

interface GeneratedImageProps {
    src: string;
    alt: string;
}

const GeneratedImage: React.FC<GeneratedImageProps> = ({ src, alt }) => {
    const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'webp'>('png');
    const [exportQuality, setExportQuality] = useState<number>(0.9);

    const handleDownload = useCallback(() => {
        const extension = exportFormat;
        const mimeType = `image/${exportFormat}`;

        const performDownload = (url: string) => {
            const link = document.createElement('a');
            link.href = url;
            link.download = `ai-generated-${Date.now()}.${extension}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };

        const sourceIsPng = src.startsWith('data:image/png');

        if (exportFormat === 'png' && sourceIsPng) {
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
                if (exportFormat === 'jpeg' && sourceIsPng) {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0);
                const dataUrl = canvas.toDataURL(mimeType, exportQuality);
                performDownload(dataUrl);
            } else {
                console.error("Could not get canvas context to export image.");
            }
        };
        img.onerror = () => {
            console.error("Failed to load image for conversion. Please try downloading as PNG.");
        };
        img.src = src;

    }, [src, exportFormat, exportQuality]);

    return (
        <div className="mt-4">
            <img 
                src={src} 
                alt={alt} 
                className="rounded-lg shadow-lg w-full"
            />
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
                             <label htmlFor="quality-slider-generated" className="block text-sm font-medium text-gray-400 mb-2">Quality: {Math.round(exportQuality * 100)}%</label>
                             <input
                                id="quality-slider-generated"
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
                    onClick={handleDownload}
                    className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-500 transition-colors flex items-center justify-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    Download Image
                </button>
            </div>
        </div>
    );
};

export default GeneratedImage;
