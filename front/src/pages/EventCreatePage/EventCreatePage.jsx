import styles from "./EventCreatePage.module.css"
import { useState, useEffect } from "react"
import ArrangmentIcon from '../../svgs/Arrangment.svg?react';
import TaskIcon from '../../svgs/Task.svg?react';
import ReminderIcon from '../../svgs/Reminder.svg?react';
import ArrowIcon from '../../svgs/Arrow.svg?react';
import TimeSelector from '../../components/TimeSelector/TimeSelector'
import DaylongCheckbox from "../../components/DaylongCheckbox/DaylongCheckbox";
import DateSelector from "../../components/DateSelector/DateSelector";
import GuestsSelector from "../../components/GuestsSelector/GuestsSelector"
import GuestDataPreview from "../../components/GuestDataPreview/GuestDataPreview";
import CalendarSelector from "../../components/CalendarSelector/CalendarSelector";
import GenerateMeetButton from "../../components/GenerateMeetButton/GenerateMeetButton"
import { useDispatch, useSelector } from "react-redux";

import { create_event, convert_time_to_backend_format } from "../../utils/backend_connect_functions"
import { fetchUserCalendars } from "../../store/calendarSlice";
import { useNavigate } from "react-router-dom"

export default function EventCreatePage({date = new Date()}) {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    // const mainCalendarId = useSelector((state) => state.calendar.mainCalendarId);
    // const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    // const externalCalendars = useSelector((state) => state.calendar.externalCalendars);

    // useEffect(() => {
    //     console.log('[EventCreatePage] Calendars loaded:', {
    //         mainCalendarId,
    //         internalCalendars,
    //         externalCalendars,
    //         currentCalendarId,
    //     });
    // }, [mainCalendarId, internalCalendars, externalCalendars, currentCalendarId]);

    useEffect(() => {
        console.log('[DayCalendar] Component mounted, fetching user calendars...');
        dispatch(fetchUserCalendars());
    }, [dispatch]);

    const [header, setHeader] = useState("")
    const event_types = ['arrangement', 'task', 'reminder']
    const [eventType, setEventType] = useState(0)

    const [eventDate, setEventDate] = useState(date)
    const [dateOptionsOpen, setDateOptionsOpen] = useState(false)

    const [daylongChecked, setDaylongChecked] = useState(false)

    const [eventStartTime, setEventStartTime] = useState(12 * 60 + 30)
    const [startOptionsOpen, setStartOptionsOpen] = useState(false)

    const [eventEndTime, setEventEndTime] = useState(13 * 60 + 30)
    const [endOptionsOpen, setEndOptionsOpen] = useState(false)

    const [deadlineDate, setDeadlineDate] = useState(date)
    const [deadlineDateOpen, setDeadlineDateOpen] = useState(false)
    const [deadlineTime, setDeadlineTime] = useState(21 * 60)
    const [deadlineTimeOpen, setDeadlineTimeOpen] = useState(false)

    const [deadlineVisible, setDeadlineVisible] = useState(true)


    const [description, setDescription] = useState("")
    const [descriptionVisible, setDescriptionVisible] = useState(true)

    const [meetLink, setMeetLink] = useState(null)
    const [guestsList, setGuestsList] = useState([])
    const [guestsListVisible, setGuestsListVisible] = useState(true)


    function handleDaylongChecked() {
        if (daylongChecked) {
            setEventEndTime(24 * 60 - 30)
        }
        else {
            setEventStartTime(0)
            setEventEndTime(24 * 60)
        }
        setDaylongChecked(prev => !prev)
    }

    async function handleCreateEvent() {
        const begin = convert_time_to_backend_format(eventDate, eventStartTime)
        const end = convert_time_to_backend_format(eventDate, eventEndTime)

        let deadline = null
        if (event_types[eventType] === 'task') {
            deadline = convert_time_to_backend_format(deadlineDate, deadlineTime)
        }

        const event_type = event_types[eventType]

        const new_event = {
            type: event_type,
            begin: begin,
            end: end,
            start_time: begin,
            end_time: end,
            deadline: deadline,
            title: header || "Untitled Event",
            description: description || "",
            location: "", 
        }

        if (event_type === "arrangement") {
            new_event['link'] = meetLink
            new_event['guests_list'] = guestsList.map(guest => guest._id)
        }
        else if (event_type === "task") {
            new_event['done'] = false
        }

        await create_event(new_event, dispatch, currentCalendarId)

        navigate("/calendar")
    }

    return (
        <div className={styles.page_wrapper}>
            {/* ======================= TopBar event type selector ======================= */}
            <div className={styles.event_types_topbar}>
                <div className={`${styles.event_type}
                                 ${eventType === 0 ? styles.active_event_type : ""}`}
                     onClick={() => setEventType(0)}>
                    <div className={styles.event_type_icon}>
                        <ArrangmentIcon/>
                    </div>
                    <div className={styles.event_type_name}>{event_types[0]}</div>
                </div>
                <div className={`${styles.event_type}
                                 ${eventType === 1 ? styles.active_event_type : ""}`}
                     onClick={() => setEventType(1)}>
                    <div className={styles.event_type_icon}>
                        <TaskIcon/>
                    </div>
                    <div className={styles.event_type_name}>{event_types[1]}</div>
                </div>
                <div className={`${styles.event_type}
                                 ${eventType === 2 ? styles.active_event_type : ""}`}
                     onClick={() => setEventType(2)}>
                    <div className={styles.event_type_icon}>
                        <ReminderIcon/>
                    </div>
                    <div className={styles.event_type_name}>{event_types[2]}</div>
                </div>
            </div>
            
            <div className={styles.event_form}>

                <div className={styles.title_input_wrapper}>
                    <input value={header} 
                           onChange={e => setHeader(e.target.value)}
                           placeholder={`Enter ${event_types[eventType]} header here...`}/>
                </div>
                {/* ======================= Date and time input ======================= */}
                <div className={styles.date_time_input_wrapper}>
                    <div className={styles.datetime_input}>
                        <div>
                            {/* selector for date */}
                            <DateSelector
                            selectedDate={eventDate}
                            onButtonClick={() => {setStartOptionsOpen(false);setEndOptionsOpen(false);}}
                            onDateSelected={(date) => setEventDate(date) }
                            optionsOpen={dateOptionsOpen}
                            setOptionsOpen={setDateOptionsOpen}
                            />
                        </div>
                        {daylongChecked ? "" :
                        <div className={styles.time_selectors_container}>
                            <div className={styles.time_selector_wrapper}>
                                {/* selector for start time */}
                                <TimeSelector
                                buttonTime={eventStartTime}
                                onButtonClick={() => {setEndOptionsOpen(false);setDateOptionsOpen(false);}}
                                onTimeSelected={(minutes) => {
                                    setEventStartTime(minutes);
                                    if (minutes > eventEndTime) {
                                        setEventEndTime(minutes)
                                    }
                                }}
                                startTime={0}
                                optionsOpen={startOptionsOpen}
                                setOptionsOpen={setStartOptionsOpen}
                                />
                            </div>
                            <div>-</div>
                            <div className={styles.time_selector_wrapper}>
                                {/* selector for end time */}
                                <TimeSelector
                                buttonTime={eventEndTime}
                                onButtonClick={() => {setStartOptionsOpen(false);setDateOptionsOpen(false);}}
                                onTimeSelected={(minutes) => {setEventEndTime(minutes);}}
                                startTime={eventStartTime}
                                optionsOpen={endOptionsOpen}
                                setOptionsOpen={setEndOptionsOpen}
                                />
                            </div>
                        </div>
                        }
                    </div>
                    <div className={styles.daylong_checkbox_wrapper}>
                        {/* checkbox for daylong */}
                        <DaylongCheckbox
                          isChecked={daylongChecked}
                          onDaylongChecked={handleDaylongChecked}
                        />
                    </div>
                    
                </div>

                <div className={styles.calendar_input_wrapper}>
                    <CalendarSelector/>
                </div>

                {/* ======================= Deadline input ======================= */}
                {eventType === 1 ? 
                <div className={styles.deadline_input_wrapper}>
                    <div onClick={() => setDeadlineVisible(prev => !prev)}
                            className={`${styles.deadlilne_label}
                                        ${deadlineVisible ? styles.active_deadline_label : ""}`}>
                        <span>Deadline:</span>
                        <ArrowIcon/>
                    </div>
                    {deadlineVisible ?
                    <div className={styles.deadline_input}>
                        <div>
                            {/* selector for date */}
                            <DateSelector
                                selectedDate={deadlineDate}
                                onButtonClick={() => {setDeadlineTimeOpen(false);}}
                                onDateSelected={(date) => setDeadlineDate(date) }
                                optionsOpen={deadlineDateOpen}
                                setOptionsOpen={setDeadlineDateOpen}
                            />
                        </div>
                        <div className={styles.time_selector_wrapper}>
                            {/* selector for start time */}
                            <TimeSelector
                                buttonTime={deadlineTime}
                                onButtonClick={() => {setDeadlineDateOpen(false);}}
                                onTimeSelected={(minutes) => {
                                    setDeadlineTime(minutes);
                                }}
                                startTime={0}
                                optionsOpen={deadlineTimeOpen}
                                setOptionsOpen={setDeadlineTimeOpen}
                            />
                        </div>
                    </div>
                    : ""}
                </div>
                : "" }

                {/* ======================= Description input ======================= */}
                <div className={styles.description_input_wrapper}>
                    <div onClick={() => setDescriptionVisible(prev => !prev)}
                         className={`${styles.description_label}
                                    ${descriptionVisible ? styles.active_description_label : ""}`}>
                        <span>Description:</span>
                        <ArrowIcon/>
                    </div>
                    {descriptionVisible ? 
                    <textarea placeholder="Add description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}>
                    </textarea>
                    : "" }
                </div>

                {/* ======================= Guests list input ======================= */}
                {eventType === 0 ?
                <div className={styles.guests_input_wrapper}>
                    <div onClick={() => setGuestsListVisible(prev => !prev)}
                          className={`${styles.guests_input_label}
                                      ${guestsListVisible ? styles.active_guests_input_label : ""}`}>
                        <span>Guests:</span>
                        <ArrowIcon/>
                    </div>
                    {guestsListVisible ? 
                    <div className={styles.meet_link_wrapper}>
                        <GenerateMeetButton
                            onGenerate={(new_link) => {setMeetLink(new_link)}}
                            onDelete={() => {setMeetLink(null)}}
                        /> 
                    </div>
                    : ""}
                    {guestsListVisible ?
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
                    : ""}
                </div>
                : "" }

                <div className={styles.buttons_wrapper}>
                    <button onClick={() => navigate("/calendar")}>
                        Cancel
                    </button>
                    <button className={styles.save_button}
                            onClick={handleCreateEvent}>
                        Create {event_types[eventType]}
                    </button>
                </div>
            </div>
        </div>
    )
}