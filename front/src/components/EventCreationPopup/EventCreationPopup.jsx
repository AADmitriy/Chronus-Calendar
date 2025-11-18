import styles from "./EventCreationPopup.module.css"
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';

import { 
    beautify_date,
    formatTimeRangeMinutes
} from "../../utils/time_functions";



export default function EventCreationPopup({event, onClose, onHeaderChange, onSave}) {
    const date_label = beautify_date(event.date) + " " 
                       + formatTimeRangeMinutes(event.startMinutes, event.endMinutes)
    return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <div className={styles.popup_buttons}>
            <button onClick={onClose}><CloseIcon/></button>
        </div>
        <div className={styles.popup_text_info}>
            <div className={styles.popup_header_wrapper}>
                <input className={styles.popup_header_input} 
                       placeholder="Type event header here..."
                       value={event.header || ""}
                       onChange={onHeaderChange} />
                <div className={styles.date_of_event}>
                    {date_label}
                </div>
            </div>
            <div className={styles.event_participants}>
                <EventIcon/>
                <span>No Participants</span>
            </div>
        </div>
        <div className={styles.popup_bottom_buttons}>
            <button className={styles.options_button}>Other options</button>
            <button className={styles.save_button} onClick={onSave}>
                Save event
            </button>
        </div>
      </div>
    </div>
    )
}