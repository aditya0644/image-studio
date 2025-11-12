export type Tab = 'generate' | 'edit' | 'animate';

export type GenerationAspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type AnimationAspectRatio = "16:9" | "9:16";

export interface UploadedImage {
    file: File;
    base64: string;
    mimeType: string;
}

// This is a global declaration for the aistudio object for TypeScript

declare global {
  interface Window {
    // FIX: Replaced the separate `AIStudio` interface with an inline, optional type
    // to resolve declaration merging errors and align with runtime checks for `window.aistudio`.
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
