import styles from "./MonthCalendar.module.css"
import MonthDay from "./MonthDay"
import { useRef, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import EventPopup from "@/features/Event/EventPopup";
import EventsListPopup from "@/features/Event/EventsListPopup"
import EventEditPopup from "@/features/Event/EventEditPopup";
import useEventEditPopup from "@/features/Event/hooks/useEventEditPopup";
import useEventPopup from "@/features/Event/hooks/useEventPopup";

import { useGlobalModal } from '@/components/GlobalModal/useGlobalModal';

import { update_event, get_calendar_name_by_id } from "@/utils/backend_connect_functions"

import Toast from "@/components/ui/Toast/Toast";
import useCalendars from "../hooks/useCalendars";
import useVisibleCalendarEvents from "../hooks/useVisibleCalendarEvents";
import isBackendEventInTimeRange from "@/utils/isBackendEventInTimeRange";
import convertEventToFrontendFormat from "@/utils/convertEventToFrontendFormat";



function isSameDate(date1, date2) {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
}

function getMonthMatrix(currentDate) {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDayOfMonth = new Date(year, month, 1);
  
    const startOfCalendar = new Date(firstDayOfMonth);
    startOfCalendar.setDate(- firstDayOfMonth.getDay())
  
    const days = [];
    let current = new Date(startOfCalendar);
  
    for (let i = 0; i <= 42; i++) {
        days.push({
            date: new Date(current),
            inCurrentMonth: current.getMonth() === month,
            isToday: isSameDate(current, new Date()),
            key: `day-${i}`
        });
        current.setDate(current.getDate() + 1);
    }
  
    return days;
}


export default function MonthCalendar({currentDate = new Date()}) {
    const dispatch = useDispatch();
    const { showModal } = useGlobalModal();

    const [events, setEvents] = useState([])
    const [dragTargetDay, setDragTargetDay] = useState(null);
    const [listPopupEvents, setListPopupEvents] = useState(null)
    const [listPopupPosition, setListPopupPosition] = useState({'x':0, 'y':0})
    const [dragEvent, setDragEvent] = useState(null);
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInEdit, setEventInEdit] = useState(null)
    const [showToast, setShowToast] = useState(false);
    const [toastText, setToastText] = useState("You cannot modify this event")


    const dragTargetDayRef = useRef(null);
    const dragEventRef = useRef(null);

    useEffect(() => { dragTargetDayRef.current = dragTargetDay }, [dragTargetDay]);
    useEffect(() => { dragEventRef.current = dragEvent }, [dragEvent]);

    const monthDaysMatrix = getMonthMatrix(currentDate)


    const eventEditPopup = useEventEditPopup({setEvents, setEventInEdit})
    const eventPopup = useEventPopup({setEvents, setPopupEvent, setEventInEdit})

    const {
        currentCalendarId, 
        calendarColorMap, 
        calendarNameMap, 
        editable_calendars_ids
    } = useCalendars("MonthCalendar")

    const {
        visibleCalendars,  
        allEvents
    } = useVisibleCalendarEvents("MonthCalendar")


    // Get events from all visible calendars for the month
    // Expand multi-day events to show on all days they span
    const monthEvents = useMemo(() => {
        const monthMatrixStart = new Date(monthDaysMatrix[0].date)
        const monthMatrixEnd = new Date(monthDaysMatrix[monthDaysMatrix.length - 1].date)
        monthMatrixEnd.setDate(monthMatrixEnd.getDate() + 1)

        const events = [];
        
        Object.keys(visibleCalendars)
            .filter(calId => visibleCalendars[calId] !== false)
            .forEach(calId => {
                const calendarEvents = allEvents[calId] || [];
                calendarEvents
                .filter(event => {
                    const rangeStart = monthMatrixStart
                    const rangeEnd = monthMatrixEnd
                    return isBackendEventInTimeRange(event, rangeStart, rangeEnd, "MonthCalendar")
                })
                .forEach(event => {
                    const convertedEvent = convertEventToFrontendFormat({
                        event,
                        editable_calendars_ids,
                        calculate_pos: false,
                        log: false,
                        componentName: "MonthCalendar"
                    })

                    convertedEvent["calendarId"] = calId
                    convertedEvent["editable"] = editable_calendars_ids.has(calId)

                    events.push(convertedEvent)
                });
            });
        
        return events;
    }, [visibleCalendars, allEvents, currentDate]);


    // Group events by date (using date string as key to handle all days correctly)
    const eventsByDate = useMemo(() => {
        const grouped = {};
        monthEvents.forEach(event => {
            const eventDate = event.date;
            const dateKey = `${eventDate.getFullYear()}-${eventDate.getMonth()}-${eventDate.getDate()}`;
            if (!grouped[dateKey]) {
                grouped[dateKey] = [];
            }
            grouped[dateKey].push(event);
        });
        return grouped;
    }, [monthEvents]);


    const onDrag = () => {}

    const onDragStart = (event) => {
        setDragEvent(event)
        setDragTargetDay(event.date)
    }

    const moveEventToDay = (event, newDate) => {
        if (!event.editable) {
            setToastText("You cannot modify this event")
            setShowToast(true);
            return
        }
        if (listPopupEvents !== null 
            && listPopupEvents.length > 0 
            && isSameDate(listPopupEvents[0].date, event.date)
            && !isSameDate(listPopupEvents[0].date, newDate)) {
            setListPopupEvents(prev => prev.filter(e => e.id !== event.id))
        }

        if (!isSameDate(event.date, newDate)) {
            event.date = newDate
            update_event(event, dispatch, currentCalendarId)

            setEvents((prev) => {
                const withoutOld = prev.filter(e => e.id !== event.id);
                // const moved = { ...event, date: newDate };
                return [...withoutOld];
            });
        }
    }

    const onDragEnd = () => {
        const event = dragEventRef.current;
        const day = dragTargetDayRef.current;

        if (event && day) {
            moveEventToDay(event, day)
            
        }

        setDragEvent(null)
        setDragTargetDay(null)
    }


    const onDayHover = (date) => {
        if (dragEvent) {
            setDragTargetDay(date)
        }
    }

    const drag_events = {
        onDrag, onDragEnd, onDragStart
    }

    
    return (
        <div className={styles.month_calendar_wrapper}>
            <div className={styles.week_day_names}>
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
            </div>
            <div className={styles.month_calendar}>
                {monthDaysMatrix.slice(1).map((day, index) => {
                    const dayEvents = events.filter(val => isSameDate(val.date, day.date));
                    const dateKey = `${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`;
                    const backendDayEvents = eventsByDate[dateKey] || [];
                    // Combine local events with backend events, avoiding duplicates
                    const allDayEvents = [...dayEvents];
                    backendDayEvents.filter(bev => {
                        const originalId = bev.originalId || bev.id;

                        return !allDayEvents.find(e => {
                            const eOriginalId = e.originalId || e.backendId || e.id;
                            return eOriginalId === originalId || e.id === bev.id || e.backendId === originalId;
                        })
                    }).forEach(bev => allDayEvents.push(bev));

                    return (
                        <MonthDay
                            key={day.key}
                            day={day}
                            setEvents={setEvents}
                            setPopupEvent={setPopupEvent}
                            setListPopupEvents={setListPopupEvents}
                            setListPopupPosition={setListPopupPosition}
                            events={allDayEvents}
                            backendEvents={backendDayEvents}
                            calendarColorMap={calendarColorMap}
                            calendarNameMap={calendarNameMap}
                            currentCalendarId={currentCalendarId}
                            isDragTargetDay={dragTargetDay && isSameDate(dragTargetDay, day.date)}
                            onHoverDay={onDayHover}
                            dragEventHandlers={drag_events}
                            ghostEvent={dragEvent}
                            onInvalidAction={() => {
                                setToastText("Can't edit `" 
                                            + get_calendar_name_by_id(currentCalendarId, internalCalendars, externalCalendars)
                                            + "` calendar")
                                setShowToast(true)
                            }}
                        />
                    );
                })}
            </div>
            {popupEvent ? 
                <EventPopup 
                    event={popupEvent}
                    onClose={() => eventPopup.onClose(popupEvent)}
                    onEdit={() => eventPopup.onEdit(popupEvent)}
                    onDelete={
                        async () => eventPopup.onDelete(currentCalendarId, popupEvent, null, showModal)
                    }
                />
            : ""}
            {listPopupEvents && listPopupEvents.length ?
                <EventsListPopup
                   events={listPopupEvents}
                   position={listPopupPosition}
                   onCloseList={() => setListPopupEvents(null)}
                   setEvents={setEvents}
                   dragEventHandlers={drag_events}
                   setPopupEvent={setPopupEvent}
                   setListPopupEvents={setListPopupEvents}
                   calendarColorMap={calendarColorMap}
                   calendarNameMap={calendarNameMap}
                   currentCalendarId={currentCalendarId}
                />
            : ""}
            {eventInEdit ?
                <EventEditPopup
                    event={eventInEdit}
                    onClose={() => eventEditPopup.onClose()}
                    onSave={
                        async (edited_data) => {
                            eventEditPopup.onSave(
                                currentCalendarId, eventInEdit, edited_data, null, showModal
                            )
                        }
                    }
                    onDelete={async () => eventEditPopup.onDelete(currentCalendarId, eventInEdit, showModal)}
                />
            : ""}
            <Toast
                message={toastText}
                show={showToast}
                onClose={() => setShowToast(false)}
            />
        </div>
    )
}
