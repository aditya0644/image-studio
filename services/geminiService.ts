import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerationAspectRatio, AnimationAspectRatio } from '../types';

// Helper to extract base64 data from a data URL
const getBase64Data = (dataUrl: string) => dataUrl.split(',')[1];

export const VEO_API_KEY_ERROR_MESSAGE = "VEO_API_KEY_ERROR";

/**
 * Generates an image using the Imagen model.
 */
export const generateImage = async (prompt: string, aspectRatio: GenerationAspectRatio): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/png',
            aspectRatio: aspectRatio,
        },
    });

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/png;base64,${base64ImageBytes}`;
};

/**
 * Edits an image using the Gemini 2.5 Flash Image model.
 */
export const editImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not set.");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: getBase64Data(base64Image),
                        mimeType: mimeType,
                    },
                },
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
        const base64ImageBytes = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
    }
    throw new Error("Failed to edit image or no image was returned.");
};

/**
 * Animates an image using the Veo model.
 */
export const animateImage = async (
    base64Image: string,
    mimeType: string,
    prompt: string,
    aspectRatio: AnimationAspectRatio,
    onProgress: (message: string) => void
): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API key is not set for Veo operation.");
    }
    // Create a new instance to ensure the latest key is used
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    onProgress("Initiating video generation...");

    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            image: {
                imageBytes: getBase64Data(base64Image),
                mimeType: mimeType,
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio,
            }
        });

        const progressMessages = [
            "Warming up the animation engine...",
            "Choreographing pixel movements...",
            "Rendering motion frames...",
            "Adding a touch of cinematic magic...",
            "Finalizing the sequence...",
        ];
        let messageIndex = 0;

        while (!operation.done) {
            onProgress(progressMessages[messageIndex % progressMessages.length]);
            messageIndex++;
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        onProgress("Video processing complete. Fetching final result...");

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Video generation succeeded but no download link was found.");
        }
        
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            throw new Error(`Failed to download video: ${videoResponse.statusText}`);
        }
        
        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error: any) {
        if (error?.message?.includes("Requested entity was not found.")) {
             throw new Error(VEO_API_KEY_ERROR_MESSAGE);
        }
        throw error;
    }
};
