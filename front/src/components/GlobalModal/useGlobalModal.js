import { useContext } from 'react';
import { GlobalModalContext } from './GlobalModalContext';

export function useGlobalModal() {
    const context = useContext(GlobalModalContext);
    
    if (!context) {
        throw new Error('useGlobalModal must be used within a GlobalModalProvider');
    }
    
    return context;
}

