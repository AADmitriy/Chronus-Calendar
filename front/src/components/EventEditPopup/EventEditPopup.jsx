import { useState } from "react";
import styles from "./EventEditPopup.module.css"
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';

import { 
    beautify_date,
    formatTimeRangeMinutes
} from "../../utils/time_functions";



export default function EventEditPopup({event, onClose, onSave, onDelete}) {
    const [title, setTitle] = useState(event.header || "");
    const [description, setDescription] = useState(event.description || "");
    
    const date_label = beautify_date(event.date) + " " 
                       + formatTimeRangeMinutes(event.startMinutes, event.endMinutes);
    
    const handleSave = () => {
        onSave({ title, description });
    };
    
    return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <div className={styles.popup_buttons}>
            <button onClick={onClose} title="Close"><CloseIcon/></button>
        </div>
        <div className={styles.popup_text_info}>
            <div className={styles.popup_header_wrapper}>
                <input 
                    className={styles.popup_header_input} 
                    placeholder="Event title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <div className={styles.date_of_event}>
                    {date_label}
                </div>
            </div>
            <div className={styles.description_section}>
                <textarea
                    className={styles.description_input}
                    placeholder="Add description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                />
            </div>
            <div className={styles.event_participants}>
                <EventIcon/>
                <span>No Participants</span>
            </div>
        </div>
        <div className={styles.popup_bottom_buttons}>
            <button className={styles.delete_button} onClick={onDelete}>
                Delete event
            </button>
            <button className={styles.save_button} onClick={handleSave}>
                Save changes
            </button>
        </div>
      </div>
    </div>
    )
}

