import styles from "./EventCreationPopup.module.css"
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';
import { useState } from 'react'

import { 
    beautify_date,
    formatMinutesTo12Clock
} from "../../utils/time_functions";


function get_end_time_choices(startTime) {
    const end_time_choices = []

    for (let i = startTime; i <= 24 * 60 - 30; i+=30) {
        end_time_choices.push(i)
    }
    return end_time_choices
}


export default function EventCreationPopup({
    event, onClose, onHeaderChange, onSave, 
    onStartTimeSet, onEndTimeSet}) {
    const date_label = beautify_date(event.date)

    const start_time_choices = []
    for (let i = 0; i <= 24 * 60 - 30; i+=30) {
        start_time_choices.push(i)
    }

    const end_time_choices = []
    for (let i = event.startMinutes; i <= 24 * 60 - 30; i+=30) {
        end_time_choices.push(i)
    }

    const [chosedStartTime, setChosedStartTime] = useState(event.startMinutes)
    const [chosedEndTime, setChosedEndTime] = useState(event.endMinutes)
    const [endTimeChoices, setEndTimeChoices] = useState(end_time_choices)
    const [startTimeOpen, setStartTimeOpen] = useState(false)
    const [endTimeOpen, setEndTimeOpen] = useState(false)

    const [daylongChecked, setDaylongChecked] = useState(
        event.startMinutes === 0 && event.endMinutes === 24 * 60
    )


    function handleSelectStartTime(minutes) {
        const start_end_diff = chosedEndTime - chosedStartTime
        setChosedStartTime(minutes)

        setEndTimeChoices(get_end_time_choices(minutes))
        
        const newEndTime = Math.min(minutes + start_end_diff, 24 * 60 - 30)
        setChosedEndTime(newEndTime)
        onEndTimeSet(newEndTime)
        
        setStartTimeOpen(false);

        onStartTimeSet(minutes)
    }

    function handleSelectEndTime(minutes) {
        setChosedEndTime(minutes)
        setEndTimeOpen(false);

        onEndTimeSet(minutes)
    }

    function handleDaylongChecked() {
        if (daylongChecked) {
            setChosedEndTime(24 * 60 - 30)
            onEndTimeSet(24 * 60 - 30)
        }
        else {
            setChosedStartTime(0)
            setChosedEndTime(24 * 60)
            onStartTimeSet(0)
            onEndTimeSet(24 * 60)
        }
        setDaylongChecked(prev => !prev)
    }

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
                    <div>{date_label}</div>
                    {daylongChecked ? "" : 
                    <div className={`${styles.time_selector} ${startTimeOpen ? styles.time_selector_focus : ""}`}>
                        <button onClick={() => {setStartTimeOpen((o) => !o); setEndTimeOpen(false)}}>
                            {formatMinutesTo12Clock(chosedStartTime, true)}
                        </button>

                        {startTimeOpen && (
                            <div className={styles.time_options}>
                                {start_time_choices.map(minutes => (
                                    <div key={minutes}
                                         onClick={() => { handleSelectStartTime(minutes) }}>
                                        {formatMinutesTo12Clock(minutes, true)}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    }
                    {daylongChecked ? "" : 
                    <div className={styles.time_range_separator}><span>-</span></div>
                    }
                    {daylongChecked ? "" : 
                    <div className={`${styles.time_selector} ${endTimeOpen ? styles.time_selector_focus : ""}`}>
                        <button onClick={() => {setEndTimeOpen((o) => !o); setStartTimeOpen(false)}}>
                            {formatMinutesTo12Clock(chosedEndTime, true)}
                        </button>

                        {endTimeOpen && (
                            <div className={styles.time_options}>
                                {endTimeChoices.map(minutes => (
                                    <div key={minutes}
                                         onClick={() => { handleSelectEndTime(minutes) }}>
                                        {formatMinutesTo12Clock(minutes, true)}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    }
                </div>
                <label className={styles.daylong_option}>
                    <div className={styles.daylong_checkbox}>
                        <input type="checkbox"
                               checked={daylongChecked}
                               onChange={handleDaylongChecked}/>
                    </div>
                    <span>Daylong</span>
                </label>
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