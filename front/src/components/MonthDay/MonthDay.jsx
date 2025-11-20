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

function setup_eventFunctions(setEvents, setEventInCreation, date) {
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
                header: ""
            };
            console.log(newEvent)
    
            setEvents(prev => [...prev, newEvent]);
            setEventInCreation(newEvent)
        }
    }
}

function display_events(events, setEvents, dragEventHandlers, setPopupEvent, setListPopupEvents, setListPopupPosition) {
    const sorted_events = events.sort((a, b) => (a.startMinutes - b.startMinutes) * 10000 + (b.endMinutes - a.endMinutes));
    if (events.length < 3) {
        return (
            <div className={styles.real_events}>
                {sorted_events.map((event, ind) => (
                    <MonthDayEvent
                        event={event}
                        setEvents={setEvents}
                        dragEventHandlers={dragEventHandlers}
                        setPopupEvent={setPopupEvent}
                        top_offset={(ind === 1) ? 26 : null}
                    />
                ))}
            </div>
        )
    }

    return (
        <div className={styles.real_events}>
            <MonthDayEvent
                event={sorted_events[0]}
                setEvents={setEvents}
                dragEventHandlers={dragEventHandlers}
                setPopupEvent={setPopupEvent}
                setListPopupEvents={setListPopupEvents}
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
    events, isDragTargetDay, onHoverDay, dragEventHandlers, ghostEvent,}) {

    const key_value = day.key
    const date = day.date
    const current_day = day.isToday
    const [eventInCreation, setEventInCreation] = useState(null)
    
    const gridRef = useRef(null)

    const date_number = date.getDate()

    const eventCreationPopupFunctions = setup_eventCreationPopupFunctions(
        setEvents,
        setEventInCreation,
        eventInCreation
    )

    const eventFunctions = setup_eventFunctions(
        setEvents,
        setEventInCreation,
        date
    )


    return (
        <div key={key_value} className={styles.month_day}
             onMouseEnter={() => onHoverDay(date)}>
            <p className={`${styles.day_date_number} ${current_day ? styles.current_day : ""}`}>
                {date_number}
            </p>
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
                /> : ""}
                {display_events(
                    events, setEvents, dragEventHandlers, 
                    setPopupEvent, setListPopupEvents, setListPopupPosition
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