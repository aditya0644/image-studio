import React, { useState, useCallback, useRef } from 'react';
import type { UploadedImage } from '../types';

interface ImageUploadProps {
    onImageUpload: (image: UploadedImage | null) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload }) => {
    const [preview, setPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                setPreview(base64);
                onImageUpload({ file, base64, mimeType: file.type });
            } catch (error) {
                console.error("Error converting file to base64", error);
                setPreview(null);
                onImageUpload(null);
            }
        }
    }, [onImageUpload]);

    const handleRemoveImage = () => {
        setPreview(null);
        onImageUpload(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    return (
        <div className="w-full">
            {preview ? (
                <div className="relative group">
                    <img src={preview} alt="Image preview" className="w-full max-h-96 object-contain rounded-lg shadow-md" />
                    <button
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-2 hover:bg-black/80 transition opacity-0 group-hover:opacity-100"
                        aria-label="Remove image"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            ) : (
                <div className="w-full p-8 border-2 border-dashed border-gray-600 rounded-lg text-center cursor-pointer hover:border-pink-500 hover:bg-gray-800 transition"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                    />
                    <div className="text-gray-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        <p className="mt-2">Click to upload an image</p>
                        <p className="text-xs text-gray-500">PNG, JPG, WEBP</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
