import styles from "../../styles/EventPopup.module.css"
import EditIcon from '../../svgs/Edit.svg?react';
import DeleteIcon from '../../svgs/Delete.svg?react';
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';

import { 
    get_name_of_week_day, 
    get_name_of_month,
    formatTimeFromMinutes
} from "../../utils/time_functions";

function beautify_date(date) {
    const day_of_month = date.getDate()
    const day_of_week = get_name_of_week_day(date)
    const monthName = get_name_of_month(date);

    return `${day_of_week}, ${day_of_month} ${monthName}`
}


export default function EventPopup({event, onClose, onDelete}) {
    const date_label = beautify_date(event.date) + " " 
                       + formatTimeFromMinutes(event.startMinutes) + " - " 
                       + formatTimeFromMinutes(event.endMinutes)
    return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <div className={styles.popup_buttons}>
            <button><EditIcon/></button>
            <button onClick={onDelete}><DeleteIcon/></button>
            <button onClick={onClose}><CloseIcon/></button>
        </div>
        <div className={styles.popup_text_info}>
            <div className={styles.popup_header_wrapper}>
                <p className={styles.popup_header}>(No event header)</p>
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