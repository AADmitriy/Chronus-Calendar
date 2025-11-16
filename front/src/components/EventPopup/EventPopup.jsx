import styles from "./EventPopup.module.css"
import EditIcon from '../../svgs/Edit.svg?react';
import DeleteIcon from '../../svgs/Delete.svg?react';
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';

import { 
    beautify_date,
    formatTimeRangeMinutes
} from "../../utils/time_functions";


export default function EventPopup({event, onClose, onDelete, onEdit}) {
    const date_label = beautify_date(event.date) + " " 
                       + formatTimeRangeMinutes(event.startMinutes, event.endMinutes)
    return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <div className={styles.popup_buttons}>
            <button onClick={onEdit} title="Edit event"><EditIcon/></button>
            <button onClick={onDelete} title="Delete event"><DeleteIcon/></button>
            <button onClick={onClose} title="Close"><CloseIcon/></button>
        </div>
        <div className={styles.popup_text_info}>
            <div className={styles.popup_header_wrapper}>
                <p className={styles.popup_header}>
                    {event.header === "" ? "(No header)" : event.header}
                </p>
                <div className={styles.date_of_event}>
                    {date_label}
                </div>
            </div>
            <div className={styles.event_participants}>
                <EventIcon/>
                <span>No Participants</span>
            </div>
        </div>
      </div>
    </div>
    )
}