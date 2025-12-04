import styles from "./EventCreationPopup.module.css"
import CloseIcon from '../../svgs/Close.svg?react';
import EventIcon from '../../svgs/Event.svg?react';
import ScheduleIcon from '../../svgs/Schedule.svg?react';
import DeadlineIcon from '../../svgs/Deadline.svg?react';
import NotesIcon from '../../svgs/Notes.svg?react';
import GroupIcon from '../../svgs/Group.svg?react';
import VideoIcon from '../../svgs/Video.svg?react';
import { useState } from 'react'
import { useNavigate } from "react-router-dom";


import TimeSelector from "../TimeSelector/TimeSelector";
import DaylongCheckbox from "../DaylongCheckbox/DaylongCheckbox"
import GuestsSelector from "../GuestsSelector/GuestsSelector";
import GuestDataPreview from "../GuestDataPreview/GuestDataPreview";
import GenerateMeetButton from "../GenerateMeetButton/GenerateMeetButton"
import DeadlineSelectButton from "../DeadlineSelectButton/DeadlineSelectButton";

import { 
    beautify_date
} from "../../utils/time_functions";
// import DateSelector from "../DateSelector/DateSelector";
import CalendarSelector from "../CalendarSelector/CalendarSelector"



export default function EventCreationPopup({
    event, onClose, onHeaderChange, onSave, 
    onStartTimeSet, onEndTimeSet, onTypeChange,
    onDeadlineSet, onDescriptionChange, onGuestsListChange,
    onMeetLinkChange}) {
    const date_label = beautify_date(event.date)

    const start_time_choices = []
    for (let i = 0; i <= 24 * 60 - 30; i+=30) {
        start_time_choices.push(i)
    }

    const end_time_choices = []
    for (let i = event.startMinutes; i <= 24 * 60 - 30; i+=30) {
        end_time_choices.push(i)
    }

    const navigate = useNavigate()
    const [chosedStartTime, setChosedStartTime] = useState(event.startMinutes)
    const [chosedEndTime, setChosedEndTime] = useState(event.endMinutes)
    const [startTimeOpen, setStartTimeOpen] = useState(false)
    const [endTimeOpen, setEndTimeOpen] = useState(false)

    const [deadlineDate, setDeadlineDate] = useState(event.date)
    const [deadlineDateOpen, setDeadlineDateOpen] = useState(false)

    const event_types = ['arrangement', 'task', 'reminder']
    const [eventType, setEventType] = useState(0)

    const [showGuestsList, setShowGuestsList] = useState(false)
    const [guestsList, setGuestsList] = useState([])
    

    function changeEventType(new_type) {
        const new_type_idx = event_types.indexOf(new_type)
        if (new_type_idx === eventType || new_type_idx === -1) {
            return
        }

        setEventType(new_type_idx)
        onTypeChange(new_type)
    }

    const [daylongChecked, setDaylongChecked] = useState(
        event.startMinutes === 0 && event.endMinutes === 24 * 60
    )


    function handleSelectStartTime(minutes) {
        const start_end_diff = chosedEndTime - chosedStartTime
        setChosedStartTime(minutes)
        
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

    function handleDeadlineSelect(date) {
        if (date !== deadlineDate) {
            setDeadlineDate(date)
            onDeadlineSet(date)
        }
    }


    function handleGuestsListAdd(guest) {
        const new_guests_list = [...guestsList, guest]
        setGuestsList(new_guests_list)
        onGuestsListChange(new_guests_list.map(u => u._id))
    }

    function handleGuestsListRemove(guest) {
        const new_guests_list = guestsList.filter(u => u._id !== guest._id)
        setGuestsList(new_guests_list)
        onGuestsListChange(new_guests_list.map(u => u._id))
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
                <div className={styles.event_type_input}>
                    {event_types.map((ev, idx) => (
                        <button className={eventType === idx ? styles.current_event_type : ""}
                                onClick={() => changeEventType(ev)}>
                            {ev}
                        </button>
                    ))}
                </div>
            </div>
            <div className={styles.time_input_wrapper}>
                <ScheduleIcon/>
                <div>
                <div className={styles.date_of_event}>
                    <div>{date_label}</div>
                    {daylongChecked ? "" : 
                    <TimeSelector
                        buttonTime={chosedStartTime}
                        onButtonClick={() => { setEndTimeOpen(false) }}
                        onTimeSelected={(minutes) => { handleSelectStartTime(minutes) }}
                        startTime={0}
                        optionsOpen={startTimeOpen}
                        setOptionsOpen={setStartTimeOpen}
                    />
                    }
                    {daylongChecked ? "" : 
                    <div className={styles.time_range_separator}><span>-</span></div>
                    }
                    {daylongChecked ? "" : 
                    <TimeSelector
                        buttonTime={chosedEndTime}
                        onButtonClick={() => { setStartTimeOpen(false) }}
                        onTimeSelected={(minutes) => { handleSelectEndTime(minutes) }}
                        startTime={chosedStartTime}
                        optionsOpen={endTimeOpen}
                        setOptionsOpen={setEndTimeOpen}
                    />
                    }
                </div>
                <DaylongCheckbox
                    isChecked={daylongChecked}
                    onDaylongChecked={handleDaylongChecked}
                />
                </div>
            </div>
            {event_types[eventType] === "task" ?
            <div className={styles.deadline_input_wrapper}>
                <DeadlineIcon/>
                <DeadlineSelectButton
                    onDeadlineChange={onDeadlineSet}
                />
                {/* <div className={styles.deadline_input}>
                    <div className={styles.deadline_header}>
                        Deadline
                    </div>
                    <DateSelector
                        selectedDate={deadlineDate}
                        onButtonClick={() => {setStartTimeOpen(false);setEndTimeOpen(false);}}
                        onDateSelected={(date) => handleDeadlineSelect(date) }
                        optionsOpen={deadlineDateOpen}
                        setOptionsOpen={setDeadlineDateOpen}
                        short_form={true}
                    />
                </div> */}
            </div>
            : ""}
            {event_types[eventType] === "arrangement" ?
            <div className={styles.event_participants}>
                <GroupIcon/>
                {showGuestsList ?
                <div className={styles.guests_list_input}>
                    <GuestsSelector
                        onGuestSelected={(guest) => {
                            handleGuestsListAdd(guest)
                        }}
                        selectedGuests={guestsList}
                    />
                    <div className={styles.guests_list}>
                        {guestsList.map(user => (
                            <GuestDataPreview 
                                user={user}
                                onRemove={() => handleGuestsListRemove(user)}
                            />
                        ))}
                    </div>
                </div>
                :
                <div className={styles.show_guests_list_wrapper}>
                    <button onClick={() => setShowGuestsList(true)}>
                        Add guests
                    </button>
                </div>
                }
            </div>
            : ""}
            {event_types[eventType] === "arrangement" ?
            <div className={styles.event_link_wrapper}>
                <VideoIcon/>
                <GenerateMeetButton
                  onGenerate={(new_link) => {onMeetLinkChange(new_link)}}
                  onDelete={() => {onMeetLinkChange(null)}}
                />
            </div>
            : ""}
            <div className={styles.description_input_wrapper}>
                <NotesIcon/>
                <div className={styles.description_input}>
                    <textarea placeholder="Add description"
                              value={event.description || ""}
                              onChange={onDescriptionChange}>
                    </textarea>
                </div>
            </div>
            <div className={styles.event_calendar_wrapper}>
                <EventIcon/>
                <CalendarSelector/>
            </div>
        </div>
        <div className={styles.popup_bottom_buttons}>
            <button className={styles.options_button} 
                    onClick={() => navigate('/event_create')}>
                Other options
            </button>
            <button className={styles.save_button} onClick={onSave}>
                Save event
            </button>
        </div>
      </div>
    </div>
    )
}