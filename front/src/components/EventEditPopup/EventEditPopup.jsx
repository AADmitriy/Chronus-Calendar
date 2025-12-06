import { useState, useEffect } from "react";
import { useSelector } from 'react-redux'
import styles from "./EventEditPopup.module.css"
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';
import GroupIcon from '../../svgs/Group.svg?react';

import { 
    beautify_date,
    formatTimeRangeMinutes,
    formatMinutesTo12Clock
} from "../../utils/time_functions";

import GuestsSelector from '../GuestsSelector/GuestsSelector'
import GuestDataPreview from "../GuestDataPreview/GuestDataPreview";

import { getUsers, getUserById } from "../../apiSevises/users";


function get_end_time_choices(startTime) {
    const end_time_choices = []
    for (let i = startTime; i <= 24 * 60 - 30; i+=30) {
        end_time_choices.push(i)
    }
    return end_time_choices
}

export default function EventEditPopup({event, onClose, onSave, onDelete}) {
    const [title, setTitle] = useState(event.header || "");
    const [description, setDescription] = useState(event.description || "");
    const [chosedStartTime, setChosedStartTime] = useState(event.startMinutes || 0);
    const [chosedEndTime, setChosedEndTime] = useState(event.endMinutes || 30);
    const [guestsList, setGuestsList] = useState([])
    const token = useSelector((state) => state.auth.token);
    // console.log(event)

    useEffect(() => {
        async function getGuestsData() {
            const guests_data = []
            // const guests_ids = new Set(event.guests_list)
            // const all_users_data = await getUsers()
            // console.log(all_users_data)
            // setGuestsList(all_users_data.filter(u => guests_ids.has(u._id)))
            for (let guest_id of event.guests_list) {
                const guest_data = await getUserById(guest_id, token)
                console.log(guest_data)
                if (guest_data.success) {
                    guests_data.push(guest_data.user)
                }
            }
            console.log(guests_data)
            setGuestsList(guests_data)
        }
        getGuestsData()
    }, [])
    
    // Format date for date input (YYYY-MM-DD)
    const formatDateForInput = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    
    const [selectedDate, setSelectedDate] = useState(() => formatDateForInput(event.date));
    
    const start_time_choices = []
    for (let i = 0; i <= 24 * 60 - 30; i+=30) {
        start_time_choices.push(i)
    }

    const [endTimeChoices, setEndTimeChoices] = useState(() => get_end_time_choices(chosedStartTime));
    const [startTimeOpen, setStartTimeOpen] = useState(false);
    const [endTimeOpen, setEndTimeOpen] = useState(false);
    
    const date_label = beautify_date(new Date(selectedDate));
    
    function handleSelectStartTime(minutes) {
        const start_end_diff = chosedEndTime - chosedStartTime;
        setChosedStartTime(minutes);
        setEndTimeChoices(get_end_time_choices(minutes));
        setChosedEndTime(Math.min(minutes + start_end_diff, 24 * 60 - 30));
        setStartTimeOpen(false);
    }

    function handleSelectEndTime(minutes) {
        setChosedEndTime(minutes);
        setEndTimeOpen(false);
    }
    
    const handleSave = () => {
        onSave({ 
            title, 
            description,
            startMinutes: chosedStartTime,
            endMinutes: chosedEndTime,
            date: new Date(selectedDate),
            guests_list: guestsList.map(guest => guest._id)
        });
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
                    <div className={styles.date_input_wrapper}>
                        <input 
                            type="date"
                            className={styles.date_input}
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                        <span className={styles.date_display}>{date_label}</span>
                    </div>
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
                    <div className={styles.time_range_separator}><span>-</span></div>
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
            {!event.type || event.type === "arrangement" ?
            <div className={styles.event_participants}>
                <GroupIcon/>
                <div className={styles.guests_list_input}>
                    <GuestsSelector
                        onGuestSelected={(guest) => {
                            setGuestsList(prev => [...prev, guest])
                        }}
                        selectedGuests={guestsList}
                    />
                    <div className={styles.guests_list}>
                        {guestsList.map(user => (
                            <GuestDataPreview 
                                user={user}
                                onRemove={() => setGuestsList(prev => prev.filter(u => u._id !== user._id))}
                            />
                        ))}
                    </div>
                </div>
            </div>
            : ""}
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

