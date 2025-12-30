import { useState } from "react";
import styles from "./CalendarCreationPopup.module.css";
import CloseIcon from '@/assets/Close.svg?react';
import { useGlobalModal } from '@/components/GlobalModal/useGlobalModal';

export default function CalendarCreationPopup({ onClose, onSave }) {
    const { showModal } = useGlobalModal();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [color, setColor] = useState("#1a73e8");
    
    const handleSave = () => {
        if (!name.trim()) {
            showModal('Validation Error', 'Please enter a calendar name', 'error');
            return;
        }
        onSave({ name, description, color });
    };
    
    const colorOptions = [
        "#1a73e8", // Blue
        "#0b8043", // Green
        "#d50000", // Red
        "#f4511e", // Orange
        "#e67c73", // Pink
        "#7986cb", // Purple
        "#039be5", // Light Blue
        "#8e24aa", // Dark Purple
        "#33b679", // Teal
    ];
    
    return (
        <div className={styles.overlay}>
            <div className={styles.popup}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Create new calendar</h2>
                    <button onClick={onClose} className={styles.closeButton} title="Close">
                        <CloseIcon/>
                    </button>
                </div>
                
                <div className={styles.content}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Calendar name *</label>
                        <input 
                            type="text"
                            className={styles.input}
                            placeholder="e.g. Work, Personal, Family"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoFocus
                        />
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Description (optional)</label>
                        <textarea
                            className={styles.textarea}
                            placeholder="Add a description for your calendar..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Color</label>
                        <div className={styles.colorPicker}>
                            {colorOptions.map((colorOption) => (
                                <button
                                    key={colorOption}
                                    className={`${styles.colorOption} ${color === colorOption ? styles.colorOptionActive : ''}`}
                                    style={{ backgroundColor: colorOption }}
                                    onClick={() => setColor(colorOption)}
                                    title={colorOption}
                                />
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className={styles.footer}>
                    <button className={styles.cancelButton} onClick={onClose}>
                        Cancel
                    </button>
                    <button className={styles.createButton} onClick={handleSave}>
                        Create calendar
                    </button>
                </div>
            </div>
        </div>
    );
}

