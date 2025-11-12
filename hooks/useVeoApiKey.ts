import { useState, useEffect, useCallback } from 'react';

export const useVeoApiKey = () => {
    const [isKeySelected, setIsKeySelected] = useState<boolean>(false);
    const [isChecking, setIsChecking] = useState<boolean>(true);

    const checkKey = useCallback(async () => {
        setIsChecking(true);
        if (window.aistudio) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsKeySelected(hasKey);
        } else {
            // If aistudio is not available, assume we're in a dev environment
            // where the key is set via env vars.
            setIsKeySelected(true); 
        }
        setIsChecking(false);
    }, []);

    useEffect(() => {
        checkKey();
    }, [checkKey]);

    const selectKey = useCallback(async () => {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            // Optimistically assume the user selected a key.
            // A failed API call will reset this if necessary.
            setIsKeySelected(true);
        }
    }, []);

    const resetKeySelection = useCallback(() => {
        setIsKeySelected(false);
    }, []);

    return { isKeySelected, isChecking, selectKey, resetKeySelection };
};
