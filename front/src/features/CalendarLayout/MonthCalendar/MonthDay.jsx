import styles from "./MonthDay.module.css"
import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import EventCreationPopup from "@/features/Event/EventCreationPopup";
import useEventCreationPopup from "@/features/Event/hooks/useEventCreationPopup";
import MonthDayEvent from "./MonthDayEvent"

import { useGlobalModal } from '@/components/GlobalModal/useGlobalModal';



function setup_eventFunctions(
    setEvents, setEventInCreation, date, currentCalendarId, 
    editable_calendars_ids, onInvalidAction) {
    return {
        handleCreateEvent: (e, gridRef) => {
            if (!(editable_calendars_ids.has(currentCalendarId)) && onInvalidAction) {
                onInvalidAction()
                return
            }
            if (e.target === e.eventTarget) {
                e.preventDefault()
                return
            }
    
            const newEvent = {
                id: crypto.randomUUID(),
                date: date,
                startMinutes: 0,
                endMinutes: 24 * 60,
                isPopupOpen: false,
                header: "",
                calendarId: currentCalendarId // Associate new event with current calendar
            };
            console.log(newEvent)
    
            setEvents(prev => [...prev, newEvent]);
            setEventInCreation(newEvent)
        }
    }
}

function display_events(events, setEvents, dragEventHandlers, setPopupEvent, setListPopupEvents, setListPopupPosition, calendarColorMap = {}, calendarNameMap = {}, currentCalendarId = null) {
    const sorted_events = events.sort((a, b) => (a.startMinutes - b.startMinutes) * 10000 + (b.endMinutes - a.endMinutes));
    if (events.length < 3) {
        return (
            <div className={styles.real_events}>
                {sorted_events.map((event, ind) => {
                    const calendarId = event.calendarId;
                    const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                    const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                    const isSelected = calendarId === currentCalendarId;
                    return (
                        <MonthDayEvent
                            key={event.id}
                            event={event}
                            setEvents={setEvents}
                            dragEventHandlers={dragEventHandlers}
                            setPopupEvent={setPopupEvent}
                            top_offset={(ind === 1) ? 26 : null}
                            calendarColor={calendarColor}
                            calendarName={calendarName}
                            isSelected={isSelected}
                        />
                    );
                })}
            </div>
        )
    }

    const firstEvent = sorted_events[0];
    const firstEventCalendarId = firstEvent.calendarId;
    const firstEventColor = calendarColorMap[firstEventCalendarId] || '#1a73e8';
    const firstEventName = calendarNameMap[firstEventCalendarId] || 'Unknown Calendar';
    const isSelected = firstEventCalendarId === currentCalendarId;

    return (
        <div className={styles.real_events}>
            <MonthDayEvent
                event={firstEvent}
                setEvents={setEvents}
                dragEventHandlers={dragEventHandlers}
                setPopupEvent={setPopupEvent}
                setListPopupEvents={setListPopupEvents}
                calendarColor={firstEventColor}
                calendarName={firstEventName}
                isSelected={isSelected}
            />
            <button className={styles.more_events_btn}
                    onClick={(e) => {
                        setListPopupPosition({'x':e.clientX, 'y':e.clientY})
                        setListPopupEvents(events)
                    }}>
                {`See ${events.length - 1} more`}
            </button>
       </div>
    )
}

export default function MonthDay({
    day, setEvents, setPopupEvent, setListPopupEvents, setListPopupPosition,
    events, backendEvents = [], calendarColorMap = {}, calendarNameMap = {},
    currentCalendarId, isDragTargetDay, onHoverDay, dragEventHandlers, ghostEvent,
    onInvalidAction=null}) {

    const key_value = day.key
    const date = day.date
    const current_day = day.isToday
    const [eventInCreation, setEventInCreation] = useState(null)
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);

    const dispatch = useDispatch()
    const { showModal } = useGlobalModal();
    
    const gridRef = useRef(null)

    let user = useSelector((state) => state.auth.user)
    const user_id = user["_id"]

    const editable_calendars_ids = new Set([...internalCalendars, ...externalCalendars.filter(
        cal => user_id in cal.editors && cal.editors[user_id]
    )].map(cal => cal._id))

    const eventCreationPopup = useEventCreationPopup({dispatch, setEvents, setEventInCreation})

    const date_number = date.getDate()

    // Get event indicators for dots display
    const eventIndicators = backendEvents
        .slice(0, 3) // Show max 3 event indicators
        .map(event => calendarColorMap[event.calendarId] || '#1a73e8');
    const hasMoreEvents = backendEvents.length > 3;


    const eventFunctions = setup_eventFunctions(
        setEvents,
        setEventInCreation,
        date,
        currentCalendarId,
        editable_calendars_ids,
        onInvalidAction
    )


    return (
        <div key={key_value} className={styles.month_day}
             onMouseEnter={() => onHoverDay(date)}>
            <div className={styles.day_header}>
                <p className={`${styles.day_date_number} ${current_day ? styles.current_day : ""}`}>
                    {date_number}
                </p>
                {eventIndicators.length > 0 && (
                    <div className={styles.event_indicators}>
                        {eventIndicators.map((color, idx) => (
                            <div
                                key={idx}
                                className={styles.event_indicator}
                                style={{ backgroundColor: color }}
                            />
                        ))}
                        {hasMoreEvents && (
                            <span className={styles.more_events_count}>+{backendEvents.length - 3}</span>
                        )}
                    </div>
                )}
            </div>
            <div className={styles.event_create_area}
                 ref={gridRef}
                 onClick={(e) => eventFunctions.handleCreateEvent(e, gridRef)}></div>
            <div className={styles.events_container}>
                {isDragTargetDay && ghostEvent ? 
                <MonthDayEvent
                    event={ghostEvent}
                    setEvents={setEvents}
                    dragEventHandlers={dragEventHandlers}
                    setPopupEvent={setPopupEvent}
                    isGhost={true}
                    calendarColor={calendarColorMap[ghostEvent.calendarId] || '#1a73e8'}
                    calendarName={calendarNameMap[ghostEvent.calendarId] || 'Unknown Calendar'}
                    isSelected={ghostEvent.calendarId === currentCalendarId}
                /> : ""}
                {display_events(
                    events, setEvents, dragEventHandlers, 
                    setPopupEvent, setListPopupEvents, setListPopupPosition,
                    calendarColorMap, calendarNameMap, currentCalendarId
                )}
            </div>
            {eventInCreation ?
                <EventCreationPopup
                    event={eventInCreation}
                    onClose={() => eventCreationPopup.onClose(eventInCreation)}
                    onHeaderChange={(e) => eventCreationPopup.onHeaderChange(e, eventInCreation)}
                    onStartTimeSet={(minutes) => eventCreationPopup.onStartTimeSet(minutes, eventInCreation)}
                    onEndTimeSet={(minutes) => eventCreationPopup.onEndTimeSet(minutes, eventInCreation)}
                    onSave={
                        async () => eventCreationPopup.onSave(currentCalendarId,  eventInCreation, showModal)
                    }
                    onTypeChange={(new_type) => eventCreationPopup.onTypeChange(new_type, eventInCreation)}
                    onDeadlineSet={(deadline) => eventCreationPopup.onDeadlineSet(deadline, eventInCreation)}
                    onDescriptionChange={(e) => eventCreationPopup.onDescriptionChange(e, eventInCreation)}
                    onGuestsListChange={(guests) => eventCreationPopup.onGuestsListChange(guests, eventInCreation)}
                    onMeetLinkChange={(new_link) => eventCreationPopup.onMeetLinkChange(new_link, eventInCreation)
                    }
                />
            : ""}
        </div>
    )
}