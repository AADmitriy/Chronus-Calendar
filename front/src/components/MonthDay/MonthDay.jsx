import styles from "./MonthDay.module.css"
import { useRef, useState } from "react";
import EventCreationPopup from "../EventCreationPopup/EventCreationPopup";
import MonthDayEvent from "../MonthDayEvent/MonthDayEvent"

function setup_eventCreationPopupFunctions(setEvents, setEventInCreation, eventInCreation) {
    return {
        onClose: (eventInCreation) => {
            setEvents(events => events.filter(event => event.id !== eventInCreation.id));
            setEventInCreation(null);
        },

        onHeaderChange: (e) => {
            setEvents(events =>
                events.map(ev =>
                ev.id === eventInCreation.id
                  ? {
                      ...ev,
                      header: e.target.value
                    }
                  : ev
              )
            );
        },

        onSave: () => {
            setEventInCreation(null);
        },

        onStartTimeSet: (minutes) => {
            setEvents(events =>
                events.map(ev =>
                ev.id === eventInCreation.id
                  ? {
                      ...ev,
                      startMinutes: minutes
                    }
                  : ev
              )
            );
        },

        onEndTimeSet: (minutes) => {
            setEvents(events =>
                events.map(ev =>
                ev.id === eventInCreation.id
                  ? {
                      ...ev,
                      endMinutes: minutes
                    }
                  : ev
              )
            );
        }
    }
}

function setup_eventFunctions(setEvents, setEventInCreation, date, currentCalendarId) {
    return {
        handleCreateEvent: (e, gridRef) => {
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

function display_events(events, setEvents, dragEventHandlers, setPopupEvent, setListPopupEvents, setListPopupPosition, calendarColorMap = {}) {
    const sorted_events = events.sort((a, b) => (a.startMinutes - b.startMinutes) * 10000 + (b.endMinutes - a.endMinutes));
    if (events.length < 3) {
        return (
            <div className={styles.real_events}>
                {sorted_events.map((event, ind) => {
                    const calendarId = event.calendarId;
                    const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                    return (
                        <MonthDayEvent
                            key={event.id}
                            event={event}
                            setEvents={setEvents}
                            dragEventHandlers={dragEventHandlers}
                            setPopupEvent={setPopupEvent}
                            top_offset={(ind === 1) ? 26 : null}
                            calendarColor={calendarColor}
                        />
                    );
                })}
            </div>
        )
    }

    const firstEvent = sorted_events[0];
    const firstEventCalendarId = firstEvent.calendarId;
    const firstEventColor = calendarColorMap[firstEventCalendarId] || '#1a73e8';

    return (
        <div className={styles.real_events}>
            <MonthDayEvent
                event={firstEvent}
                setEvents={setEvents}
                dragEventHandlers={dragEventHandlers}
                setPopupEvent={setPopupEvent}
                setListPopupEvents={setListPopupEvents}
                calendarColor={firstEventColor}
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
    events, backendEvents = [], calendarColorMap = {}, currentCalendarId, isDragTargetDay, onHoverDay, dragEventHandlers, ghostEvent,}) {

    const key_value = day.key
    const date = day.date
    const current_day = day.isToday
    const [eventInCreation, setEventInCreation] = useState(null)
    
    const gridRef = useRef(null)

    const date_number = date.getDate()

    // Get event indicators for dots display
    const eventIndicators = backendEvents
        .slice(0, 3) // Show max 3 event indicators
        .map(event => calendarColorMap[event.calendarId] || '#1a73e8');
    const hasMoreEvents = backendEvents.length > 3;

    const eventCreationPopupFunctions = setup_eventCreationPopupFunctions(
        setEvents,
        setEventInCreation,
        eventInCreation
    )

    const eventFunctions = setup_eventFunctions(
        setEvents,
        setEventInCreation,
        date,
        currentCalendarId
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
                /> : ""}
                {display_events(
                    events, setEvents, dragEventHandlers, 
                    setPopupEvent, setListPopupEvents, setListPopupPosition,
                    calendarColorMap
                )}
            </div>
            {eventInCreation ?
                <EventCreationPopup
                    event={eventInCreation}
                    onClose={() => eventCreationPopupFunctions.onClose(eventInCreation)}
                    onHeaderChange={eventCreationPopupFunctions.onHeaderChange}
                    onSave={eventCreationPopupFunctions.onSave}
                    onStartTimeSet={eventCreationPopupFunctions.onStartTimeSet}
                    onEndTimeSet={eventCreationPopupFunctions.onEndTimeSet}
                /> 
            : ""}
        </div>
    )
}