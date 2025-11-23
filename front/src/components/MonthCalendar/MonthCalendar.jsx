import styles from "./MonthCalendar.module.css"
import MonthDay from "../MonthDay/MonthDay"
import EventPopup from "../EventPopup/EventPopup";
import EventsListPopup from "../EventsListPopup/EventsListPopup"
import EventEditPopup from "../EventEditPopup/EventEditPopup";
import { useRef, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserCalendars, fetchCalendarEvents } from "../../store/calendarSlice";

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


function setup_popupEventFunctions(
    setEvents, setPopupEvent, setEventInEdit, setListPopupEvents, popupEvent) {
    return {
        onClose: () => {
            setEvents(events =>
                events.map(ev =>
                ev.id === popupEvent.id
                  ? {
                      ...ev,
                      isPopupOpen: false
                    }
                  : ev
              )
            );
            setPopupEvent(null);
        },
        
        onEdit: (popupEvent) => {
            setEventInEdit(popupEvent);
            setPopupEvent(null);
        },
          
        onDelete: (popupEvent, listPopupEvents) => {
            setEvents(events => events.filter(event => event.id !== popupEvent.id));
            if (listPopupEvents && listPopupEvents.length) {
                setListPopupEvents(events => events.filter(event => event.id !== popupEvent.id))
            }
            setPopupEvent(null);
        }
    }
}


function setup_eventEditPopupFunctions(setEventInEdit,) {
    return {
        onClose: () => {
            setEventInEdit(null);
        },
        onSave: async ({ title, description }) => {
            setEventInEdit(null);
            // if (eventInEdit.backendId && currentCalendarId) {
            //     try {
            //         console.log('[DayCalendar] Updating event:', eventInEdit.backendId);
                    
            //         const updates = {
            //             title: title || "Untitled Event",
            //             description: description || "",
            //         };
                    
            //         await dispatch(updateExistingEvent({
            //             calendarId: currentCalendarId,
            //             eventId: eventInEdit.backendId,
            //             updates
            //         })).unwrap();
                    
            //         // Update local event
            //         setEvents(events =>
            //             events.map(ev =>
            //             ev.id === eventInEdit.id
            //                 ? {
            //                     ...ev,
            //                     header: title,
            //                     description: description
            //                 }
            //                 : ev
            //             )
            //         );
                    
            //         setEventInEdit(null);
                    
            //         // Refetch to ensure sync
            //         dispatch(fetchCalendarEvents(currentCalendarId));
            //     } catch (error) {
            //         console.error('[DayCalendar] Failed to update event:', error);
            //         alert("Failed to update event. Please try again.");
            //     }
            // } else {
            //     setEventInEdit(null);
            // }
        },
        onDelete: (eventInEdit) => {
            // // Delete from backend if it has a backendId
            // if (eventInEdit.backendId && currentCalendarId) {
            //     dispatch(removeEvent({ 
            //         calendarId: currentCalendarId, 
            //         eventId: eventInEdit.backendId 
            //     }));
            // }
            setEvents(events.filter(event => event.id !== eventInEdit.id));
            setEventInEdit(null);
        }
    }
}


export default function MonthCalendar({currentDate = new Date()}) {
    const dispatch = useDispatch();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    const allEvents = useSelector((state) => state.calendar.events);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const token = useSelector((state) => state.auth.token);

    const [events, setEvents] = useState([])
    const [dragTargetDay, setDragTargetDay] = useState(null);
    const [listPopupEvents, setListPopupEvents] = useState(null)
    const [listPopupPosition, setListPopupPosition] = useState({'x':0, 'y':0})
    const [dragEvent, setDragEvent] = useState(null);
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInEdit, setEventInEdit] = useState(null)

    const dragTargetDayRef = useRef(null);
    const dragEventRef = useRef(null);

    useEffect(() => { dragTargetDayRef.current = dragTargetDay }, [dragTargetDay]);
    useEffect(() => { dragEventRef.current = dragEvent }, [dragEvent]);

    // Fetch user's calendars on mount
    useEffect(() => {
        dispatch(fetchUserCalendars());
    }, [dispatch]);

    // Track previous token to detect token refresh
    const prevTokenRef = useRef(token);
    
    // Fetch events for all visible calendars
    // Also refetch when token changes (e.g., after token refresh)
    useEffect(() => {
        const visibleCalendarIds = Object.keys(visibleCalendars).filter(
            calId => visibleCalendars[calId] !== false
        );
        
        // Check if token was refreshed (changed from non-null to different non-null)
        const tokenWasRefreshed = prevTokenRef.current && token && prevTokenRef.current !== token;
        
        visibleCalendarIds.forEach(calId => {
            // Fetch if:
            // 1. We don't have events for this calendar, OR
            // 2. Token was refreshed (to ensure we get fresh data after token expiration)
            if (!allEvents[calId] || tokenWasRefreshed) {
                dispatch(fetchCalendarEvents(calId));
            }
        });
        
        // Update previous token reference
        prevTokenRef.current = token;
    }, [visibleCalendars, dispatch, allEvents, token]);

    // Get events from all visible calendars for the month
    // Expand multi-day events to show on all days they span
    const monthEvents = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const monthStart = new Date(year, month, 1);
        const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);

        const events = [];
        
        Object.keys(visibleCalendars)
            .filter(calId => visibleCalendars[calId] !== false)
            .forEach(calId => {
                const calendarEvents = allEvents[calId] || [];
                calendarEvents.forEach(event => {
                    const rawStart = event.start_time || event.begin;
                    const rawEnd = event.end_time || event.end;
                    
                    if (!rawStart || !rawEnd) return;
                    
                    const startDate = new Date(rawStart);
                    const endDate = new Date(rawEnd);
                    
                    // Check if event overlaps with this month
                    if (endDate < monthStart || startDate > monthEnd) return;
                    
                    // Clamp dates to month boundaries
                    const eventStart = startDate < monthStart ? monthStart : startDate;
                    const eventEnd = endDate > monthEnd ? monthEnd : endDate;
                    
                    // Create an event entry for each day the event spans
                    const currentDay = new Date(eventStart);
                    currentDay.setHours(0, 0, 0, 0);
                    const lastDay = new Date(eventEnd);
                    lastDay.setHours(0, 0, 0, 0);
                    
                    while (currentDay <= lastDay) {
                        events.push({
                            id: `${event._id || event.id}-${currentDay.getTime()}`,
                            originalId: event._id || event.id,
                            date: new Date(currentDay),
                            title: event.title || "",
                            calendarId: calId
                        });
                        currentDay.setDate(currentDay.getDate() + 1);
                    }
                });
            });
        
        return events;
    }, [visibleCalendars, allEvents, currentDate]);

    // Create a map of calendarId -> color for quick lookup
    const calendarColorMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.color || '#1a73e8';
        });
        return map;
    }, [internalCalendars, externalCalendars]);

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

    const monthDays = getMonthMatrix(currentDate);

    const onDrag = () => {}

    const onDragStart = (event) => {
        setDragEvent(event)
        setDragTargetDay(event.date)
    }

    const moveEventToDay = (event, newDate) => {
        setEvents((prev) => {
            const withoutOld = prev.filter(e => e.id !== event.id);
            const moved = { ...event, date: newDate };
            return [...withoutOld, moved];
        });
        if (listPopupEvents !== null 
            && listPopupEvents.length > 0 
            && isSameDate(listPopupEvents[0].date, event.date)
            && !isSameDate(listPopupEvents[0].date, newDate)) {
            setListPopupEvents(prev => prev.filter(e => e.id !== event.id))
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

    const popupEventFunctions = setup_popupEventFunctions(
        setEvents,
        setPopupEvent,
        setEventInEdit,
        setListPopupEvents,
        popupEvent
    )

    const eventEditPopupFunctions = setup_eventEditPopupFunctions(
        setEventInEdit,
        eventInEdit
    )

    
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
                {monthDays.slice(1).map((day, index) => {
                    const dayEvents = events.filter(val => isSameDate(val.date, day.date));
                    const dateKey = `${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`;
                    const backendDayEvents = eventsByDate[dateKey] || [];
                    // Combine local events with backend events, avoiding duplicates
                    const allDayEvents = [...dayEvents];
                    backendDayEvents.forEach(bev => {
                        const originalId = bev.originalId || bev.id;
                        if (!allDayEvents.find(e => {
                            const eOriginalId = e.originalId || e.backendId || e.id;
                            return eOriginalId === originalId || e.id === bev.id || e.backendId === originalId;
                        })) {
                            allDayEvents.push({
                                id: bev.id,
                                backendId: originalId,
                                originalId: originalId,
                                date: bev.date,
                                header: bev.title,
                                startMinutes: 0,
                                endMinutes: 24 * 60,
                                calendarId: bev.calendarId
                            });
                        }
                    });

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
                            currentCalendarId={currentCalendarId}
                            isDragTargetDay={dragTargetDay && isSameDate(dragTargetDay, day.date)}
                            onHoverDay={onDayHover}
                            dragEventHandlers={drag_events}
                            ghostEvent={dragEvent}
                        />
                    );
                })}
            </div>
            {popupEvent ? 
                <EventPopup
                    event={popupEvent}
                    onClose={popupEventFunctions.onClose}
                    onEdit={() => popupEventFunctions.onEdit(popupEvent)}
                    onDelete={() => popupEventFunctions.onDelete(popupEvent, listPopupEvents)} 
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
                />
            : ""}
            {eventInEdit ?
                <EventEditPopup
                  event={eventInEdit}
                  onClose={eventEditPopupFunctions.onClose}
                  onSave={eventEditPopupFunctions.onSave}
                  onDelete={() => eventEditPopupFunctions.onDelete(eventInEdit)}/>
            : ""}
        </div>
    )
}
