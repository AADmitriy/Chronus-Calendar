import { createContext, useState, useCallback, useEffect } from 'react';
import GlobalModal from './GlobalModal';

export const GlobalModalContext = createContext(null);

export function GlobalModalProvider({ children }) {
    const [modalState, setModalState] = useState({
        isOpen: false,
        title: '',
        message: '',
        variant: 'default', // 'default', 'success', 'error'
        type: 'alert', // 'alert', 'confirm'
        details: null,
        onConfirm: null,
        onCancel: null,
    });

    const showModal = useCallback((title, message, variant = 'default', details = null) => {
        setModalState({
            isOpen: true,
            title,
            message,
            variant,
            type: 'alert',
            details,
            onConfirm: null,
            onCancel: null,
        });
    }, []);

    const showConfirm = useCallback((title, message, onConfirm, onCancel = null, variant = 'default') => {
        setModalState({
            isOpen: true,
            title,
            message,
            variant,
            type: 'confirm',
            details: null,
            onConfirm,
            onCancel,
        });
    }, []);

    const closeModal = useCallback(() => {
        setModalState(prev => ({
            ...prev,
            isOpen: false,
        }));
    }, []);

    // Expose global function for use in middleware and non-React contexts
    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.showGlobalModal = showModal;
        }
        return () => {
            if (typeof window !== 'undefined' && window.showGlobalModal) {
                delete window.showGlobalModal;
            }
        };
    }, [showModal]);

    const value = {
        modalState,
        showModal,
        showConfirm,
        closeModal,
    };

    return (
        <GlobalModalContext.Provider value={value}>
            {children}
            <GlobalModal />
        </GlobalModalContext.Provider>
    );
}

