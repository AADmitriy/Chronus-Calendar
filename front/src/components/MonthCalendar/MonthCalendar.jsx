import styles from "./MonthCalendar.module.css"
import MonthDay from "../MonthDay/MonthDay"
import EventPopup from "../EventPopup/EventPopup";
import EventsListPopup from "../EventsListPopup/EventsListPopup"
import EventEditPopup from "../EventEditPopup/EventEditPopup";
import { useRef, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserCalendars, fetchCalendarEvents } from "../../store/calendarSlice";

import { has_rights_to_modify_event } from "../../utils/backend_connect_functions";

import handleEventEditPopup from "../../utils/EventEditPopupHandlers"
import handleEventPopup from "../../utils/EventPopupHandlers"
import { useGlobalModal } from '../GlobalModal/useGlobalModal';

import { update_event, get_calendar_name_by_id } from "../../utils/backend_connect_functions"
import { getMinutesDiff } from "../../utils/time_functions"

import Toast from "../Toast/Toast";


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
    const [showToast, setShowToast] = useState(false);
    const [toastText, setToastText] = useState("You cannot modify this event")


    const dragTargetDayRef = useRef(null);
    const dragEventRef = useRef(null);

    useEffect(() => { dragTargetDayRef.current = dragTargetDay }, [dragTargetDay]);
    useEffect(() => { dragEventRef.current = dragEvent }, [dragEvent]);

    const monthDaysMatrix = getMonthMatrix(currentDate)

    let user = useSelector((state) => state.auth.user) || {
        login: "no_name",
        email: "no_name",
        full_name: "no_name",
        profile_picture: null
    }

    const {
        _id: id,
        login,
        full_name,
        email,
        avatar,
    } = user

    const editable_calendars_ids = new Set([...internalCalendars, ...externalCalendars.filter(
        cal => id in cal.editors && cal.editors[id]
    )].map(cal => cal._id))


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
        const monthMatrixStart = new Date(monthDaysMatrix[0].date)
        const monthMatrixEnd = new Date(monthDaysMatrix[monthDaysMatrix.length - 1].date)
        monthMatrixEnd.setDate(monthMatrixEnd.getDate() + 1)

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
                    if (endDate > monthMatrixEnd || startDate < monthMatrixStart) return;
                    
                    // Clamp dates to month boundaries
                    // const eventStart = startDate < monthStart ? monthStart : startDate;
                    // const eventEnd = endDate > monthEnd ? monthEnd : endDate;

                    const eventStart = startDate;
                    const eventEnd = endDate;
                    
                    // Create an event entry for each day the event spans
                    const currentDay = new Date(eventStart);
                    currentDay.setHours(0, 0, 0, 0);
                    const lastDay = new Date(eventEnd);
                    lastDay.setHours(0, 0, 0, 0);

                    
                    while (currentDay <= lastDay) {
                        events.push({
                            id: `${event._id || event.id}-${currentDay.getTime()}`,
                            originalId: event._id || event.id,
                            type: event.type || "arrangement",
                            // date: new Date(currentDay),
                            date: startDate,
                            title: event.title || "",
                            calendarId: calId,
                            begin: rawStart,
                            end: rawEnd,
                            deadline: (event.type === "task" && event.deadline ? event.deadline : null),
                            guests_list: event.guests_list,
                            link: event.link || "",
                            done: event.done || ""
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
    
    // Create a map of calendarId -> name for quick lookup
    const calendarNameMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.name || 'Unknown Calendar';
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
                    backendDayEvents.forEach(bev => {
                        const originalId = bev.originalId || bev.id;
                        if (!allDayEvents.find(e => {
                            const eOriginalId = e.originalId || e.backendId || e.id;
                            return eOriginalId === originalId || e.id === bev.id || e.backendId === originalId;
                        })) {
                            const startTime = new Date(bev.begin);
                            const endTime = new Date(bev.end);
                            
                            const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
                            const endMinutes = Math.min(
                                startMinutes + getMinutesDiff(startTime, endTime),
                                24 * 60
                            )

                            allDayEvents.push({
                                id: bev.id,
                                backendId: originalId,
                                originalId: originalId,
                                type: bev.type,
                                date: bev.date,
                                header: bev.title,
                                startMinutes: startMinutes,
                                endMinutes: endMinutes,
                                deadline: (bev.deadline ? new Date(bev.deadline) : null),
                                calendarId: bev.calendarId,
                                editable: editable_calendars_ids.has(bev.calendarId),
                                guests_list: bev.guests_list,
                                link: bev.link,
                                done: bev.done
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
                    onClose={() => handleEventPopup.onClose(
                                            popupEvent, setEvents,
                                            setPopupEvent)
                    }
                    onEdit={() => handleEventPopup.onEdit(
                                            popupEvent, setEventInEdit, 
                                            setPopupEvent)
                    }
                    onDelete={async () => handleEventPopup.onDelete(
                                            dispatch, currentCalendarId, popupEvent,
                                            setEvents, setPopupEvent, 
                                            listPopupEvents, setListPopupEvents, showModal)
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
                    onClose={() => handleEventEditPopup.onClose(setEventInEdit)}
                    onSave={async ({ title, description, startMinutes, endMinutes, date, guests_list }) => {
                        handleEventEditPopup.onSave(
                            dispatch, currentCalendarId, eventInEdit,
                            setEvents, setEventInEdit,
                            { title, description, startMinutes, endMinutes, date, guests_list },
                            listPopupEvents, setListPopupEvents, showModal
                        )}
                    }
                    onDelete={async () => handleEventEditPopup.onDelete(
                                            dispatch, currentCalendarId, eventInEdit,
                                            setEvents, setEventInEdit, showModal)
                    }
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
