import { useContext } from 'react';
import { GlobalModalContext } from './GlobalModalContext';
import styles from './GlobalModal.module.css';

export default function GlobalModal() {
    const { modalState, closeModal } = useContext(GlobalModalContext);

    if (!modalState.isOpen) {
        return null;
    }

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    const handleOkClick = () => {
        if (modalState.onConfirm) {
            modalState.onConfirm();
        }
        closeModal();
    };

    const handleCancelClick = () => {
        if (modalState.onCancel) {
            modalState.onCancel();
        }
        closeModal();
    };

    const isConfirm = modalState.type === 'confirm';

    return (
        <div className={styles.overlay} onClick={handleBackdropClick}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h2 className={styles.title}>{modalState.title}</h2>
                </div>
                
                <div className={styles.content}>
                    <p className={styles.message}>{modalState.message}</p>
                    
                    {modalState.variant === 'error' && modalState.details && (
                        <div className={styles.details}>
                            <pre className={styles.detailsText}>{modalState.details}</pre>
                        </div>
                    )}
                </div>
                
                <div className={styles.footer}>
                    {isConfirm ? (
                        <>
                            <button 
                                className={styles.cancelButton}
                                onClick={handleCancelClick}
                            >
                                Cancel
                            </button>
                            <button 
                                className={`${styles.okButton} ${styles[`okButton${modalState.variant || 'default'}`]}`}
                                onClick={handleOkClick}
                            >
                                OK
                            </button>
                        </>
                    ) : (
                        <button 
                            className={`${styles.okButton} ${styles[`okButton${modalState.variant || 'default'}`]}`}
                            onClick={handleOkClick}
                        >
                            OK
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

