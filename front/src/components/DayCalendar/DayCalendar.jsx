import styles from "./DayCalendar.module.css"
import { useRef, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import TimeLabels from "../TimeLabels/TimeLabels";
import CalendarEvent from "../CalendarEvent/CalendarEvent";
import EventPopup from "../EventPopup/EventPopup";
import EventCreationPopup from "../EventCreationPopup/EventCreationPopup";
import EventEditPopup from "../EventEditPopup/EventEditPopup";
import Toast from "../Toast/Toast"
import DayLabel from "../DayLabel/DayLabel"
import { get_name_of_week_day, getMinutesDiff } from "../../utils/time_functions"
import { calculate_slot_parameters, slotHeight } from "../../utils/slot_position_functions"
import { has_rights_to_modify_event, get_calendar_name_by_id } from "../../utils/backend_connect_functions";
import { 
    fetchUserCalendars, 
    fetchCalendarEvents, 
} from "../../store/calendarSlice";


import handleEventCreationPopup from "../../utils/EventCreationPopupHandlers";
import handleEventEditPopup from "../../utils/EventEditPopupHandlers"
import handleEventPopup from "../../utils/EventPopupHandlers"

export default function DayCalendar({
    first_row = false,
    only_day_grid = false,
    date = new Date(),
    holidays = [],
    disableEventCreation = false,
    offset=0, setOffset=null
}) {
    const dispatch = useDispatch();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    const allEvents = useSelector((state) => state.calendar.events);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const token = useSelector((state) => state.auth.token);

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
     
 
    
    // Get events from all visible calendars (memoized to prevent infinite re-renders)
    // Include calendarId with each event so we can look up the calendar color
    const calendarEvents = useMemo(() => {
        return Object.keys(visibleCalendars)
            .filter(calId => visibleCalendars[calId] !== false) // Only visible calendars
            .flatMap(calId => {
                const events = allEvents[calId] || [];
                return events.map(event => ({ ...event, calendarId: calId }));
            });
    }, [visibleCalendars, allEvents]);
    
    // Create a map of calendarId -> color for quick lookup
    const calendarColorMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.color || '#1a73e8'; // Default to blue if no color
        });
        return map;
    }, [internalCalendars, externalCalendars]);
    
    // Create a map of calendarId -> name for quick lookup
    const calendarNameMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.name || 'Unknown Calendar'; // Default name if no name
        });
        return map;
    }, [internalCalendars, externalCalendars]);
    
    const [events, setEvents] = useState([])
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInCreation, setEventInCreation] = useState(null)
    const [eventInEdit, setEventInEdit] = useState(null)
    const [showToast, setShowToast] = useState(false)
    const [toastText, setToastText] = useState("You cannot modify this event")
    const gridRef = useRef(null);

    // Fetch user's calendars on mount
    useEffect(() => {
        console.log('[DayCalendar] Component mounted, fetching user calendars...');
        dispatch(fetchUserCalendars());
    }, [dispatch]);
    
    // Debug: log currentCalendarId whenever it changes
    useEffect(() => {
        console.log('[DayCalendar] currentCalendarId changed to:', currentCalendarId);
    }, [currentCalendarId]);

    // Track previous token to detect token refresh
    const prevTokenRef = useRef(token);
    
    // Fetch events for all visible calendars
    // Also refetch when token changes (e.g., after token refresh)
    useEffect(() => {
        const visibleCalendarIds = Object.keys(visibleCalendars).filter(
            calId => visibleCalendars[calId] !== false
        );
        
        console.log('[DayCalendar] Visible calendars:', visibleCalendarIds);
        
        // Check if token was refreshed (changed from non-null to different non-null)
        const tokenWasRefreshed = prevTokenRef.current && token && prevTokenRef.current !== token;
        
        // Fetch events for each visible calendar
        visibleCalendarIds.forEach(calId => {
            // Fetch if:
            // 1. We don't have events for this calendar, OR
            // 2. Token was refreshed (to ensure we get fresh data after token expiration)
            if (!allEvents[calId] || tokenWasRefreshed) {
                console.log('[DayCalendar] Fetching events for calendar:', calId, tokenWasRefreshed ? '(token refreshed)' : '');
                dispatch(fetchCalendarEvents(calId));
            }
        });
        
        // Update previous token reference
        prevTokenRef.current = token;
    }, [visibleCalendars, dispatch, allEvents, token]);

    // Convert backend events to frontend format when they arrive
    useEffect(() => {
        if (!calendarEvents) return;
        
        console.log('[DayCalendar] Converting backend events:', calendarEvents.length, 'events for date:', date.toDateString());
        
        const convertedEvents = calendarEvents
            .filter(event => {
                // Backend may store times as start_time/end_time or begin/end
                const rawStart = event.start_time || event.begin;
                const rawEnd = event.end_time || event.end;

                if (!rawStart || !rawEnd) {
                    console.log('[DayCalendar] Event skipped (no time fields):', event);
                    return false;
                }

                const eventDate = new Date(rawStart);
                const matches = (
                    eventDate.getFullYear() === date.getFullYear() &&
                    eventDate.getMonth() === date.getMonth() &&
                    eventDate.getDate() === date.getDate()
                );
                if (!matches) {
                    console.log('[DayCalendar] Event filtered out (different date):', event.title, eventDate.toDateString());
                }
                return matches;
            })
            .map(event => {
                const rawStart = event.start_time || event.begin;
                const rawEnd = event.end_time || event.end;

                const startTime = new Date(rawStart);
                const endTime = new Date(rawEnd);
                
                const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
                // const endMinutes = endTime.getHours() * 60 + endTime.getMinutes();
                const endMinutes = startMinutes + getMinutesDiff(startTime, endTime)
                
                // Calculate y position and height based on time.
                // Use the same pixels-per-hour value as used in drag/resize logic
                // (`slotHeight`) so that events align exactly with the grid and time labels.
                const pixelsPerHour = slotHeight;
                const y = (startMinutes / 60) * pixelsPerHour;
                const height = ((endMinutes - startMinutes) / 60) * pixelsPerHour;
                console.log("convert", rawStart, rawEnd)
                
                console.log('[DayCalendar] Converted event:', event.title, 'time:', startMinutes, '-', endMinutes);
                
                return {
                    // Mongo documents use _id; normalize to id for frontend
                    id: event._id || event.id,
                    backendId: event._id || event.id,
                    date: startTime,
                    startMinutes,
                    endMinutes,
                    y,
                    height,
                    isPopupOpen: false,
                    header: event.title || "",
                    description: event.description || "",
                    location: event.location || "",
                    calendarId: event.calendarId, // Preserve calendarId from the event
                    editable: has_rights_to_modify_event(event.calendarId, internalCalendars, externalCalendars),
                    guests_list: event.guests_list,
                    link: event.link || "",
                    done: event.done || ""
                };
            });
        
        // Preserve local events (ones without backendId) when merging with backend events
        setEvents(prevEvents => {
            const localOnlyEvents = prevEvents.filter(e => !e.backendId);
            console.log('[DayCalendar] Merging', convertedEvents.length, 'backend events with', localOnlyEvents.length, 'local events');
            return [...convertedEvents, ...localOnlyEvents];
        });
    }, [calendarEvents, date]);

    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    const day_of_month = date.getDate()
    const day = get_name_of_week_day(date)

    const todaysHolidays = holidays.filter((holiday) => {
        if (!holiday?.date) return false;
        const holidayDate = new Date(holiday.date);
        return (
            holidayDate.getFullYear() === date.getFullYear() &&
            holidayDate.getMonth() === date.getMonth() &&
            holidayDate.getDate() === date.getDate()
        );
    });

    const MAX_HOLIDAYS_DISPLAY = 2;
    const visibleHolidays = todaysHolidays.slice(0, MAX_HOLIDAYS_DISPLAY);
    const extraHolidaysCount = todaysHolidays.length - visibleHolidays.length;


    const handleCreateEvent = (e) => {
        if (!(editable_calendars_ids.has(currentCalendarId))) {
            setToastText("Can't edit `" 
                         + get_calendar_name_by_id(
                            currentCalendarId, internalCalendars, externalCalendars)
                         + "` calendar")
            setShowToast(true)
            return;
        }
        if (disableEventCreation) {
            return;
        }
        if (e.target === e.eventTarget) {
            e.preventDefault()
            return
        }

        const rect = gridRef.current.getBoundingClientRect();

        const {
            startMinutes,
            endMinutes,
            y,
            height
        } = calculate_slot_parameters(e, rect)

        if (startMinutes < 0) {
            return
        }

        const newEvent = {
            id: crypto.randomUUID(),
            date: date,
            startMinutes: startMinutes,
            endMinutes: endMinutes,
            y: y,
            height: height,
            isPopupOpen: false,
            header: "",
            calendarId: currentCalendarId, // Associate new event with current calendar
            editable: true
        };
        console.log(newEvent)

        setEvents(prev => [...prev, newEvent]);
        setEventInCreation(newEvent)
    }

    const daylong_events = events.filter(e => {
        return (e.startMinutes === 0 && e.endMinutes === 24 * 60)
    })

    const other_events = events.filter(e => {
        return (!(e.startMinutes === 0 && e.endMinutes === 24 * 60))
    })

    const new_offset = daylong_events.length * 28 
                       + todaysHolidays.length * 24 
                       + (todaysHolidays.length !== 0 ? 8 : 0)
    if (new_offset > offset && setOffset) {
        setOffset(new_offset)
        offset = new_offset
    }

    const day_grid = (
        <div className={styles.day_grid_wrapper}>
            <div className={styles.day_grid}>
                <DayLabel
                    day={day}
                    day_of_month={day_of_month}
                    daylong_events={daylong_events}
                    todaysHolidays={todaysHolidays}
                    visibleHolidays={visibleHolidays}
                    extraHolidaysCount={extraHolidaysCount}
                    calendarColorMap={calendarColorMap}
                    calendarNameMap={calendarNameMap}
                    currentCalendarId={currentCalendarId}
                    setEvents={setEvents}
                    setPopupEvent={setPopupEvent}
                    offset={offset}
                />
                {/* <div className={styles.day_label}>
                    <div className={styles.day_label_text}>
                        <div className={styles.day_of_week}>{day}</div>
                        <div className={styles.day_of_month}>{day_of_month}</div>
                        <div className={styles.daylong_events}>
                            {daylong_events.map(event => {
                                const calendarId = event.calendarId || currentCalendarId;
                                const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                                const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                                const isSelected = calendarId === currentCalendarId;
                                return (
                                    <CalendarEvent 
                                    key={event.id}
                                    event={event}
                                    setEvents={setEvents}
                                    setPopupEvent={setPopupEvent}
                                    calendarColor={calendarColor}
                                    calendarName={calendarName}
                                    isSelected={isSelected}
                                    onInvalidAction={() => {
                                        setToastText("You cannot modify this event")
                                        setShowToast(true)
                                    }
                                    }
                                    />
                                );
                            })}
                        </div>
                    </div>
                    {todaysHolidays.length > 0 && (
                        <div className={styles.holidays_row}>
                            {visibleHolidays.map((holiday) => (
                                <div
                                    key={holiday.date + holiday.name}
                                    className={styles.holiday_label}
                                >
                                    {holiday.localName || holiday.name}
                                </div>
                            ))}
                            {extraHolidaysCount > 0 && (
                                <div className={styles.holiday_more}>
                                    +{extraHolidaysCount} more
                                </div>
                            )}
                        </div>
                    )}
                </div> */}
                <div className={first_row ? styles.first_grid_row : styles.day_grid_rows}>
                    <div className={styles.events_container}>
                        {other_events.map(event => {
                            const calendarId = event.calendarId || currentCalendarId;
                            const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                            const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                            const isSelected = calendarId === currentCalendarId;
                            return (
                                <CalendarEvent 
                                  key={event.id}
                                  event={event}
                                  setEvents={setEvents}
                                  setPopupEvent={setPopupEvent}
                                  calendarColor={calendarColor}
                                  calendarName={calendarName}
                                  isSelected={isSelected}
                                  onInvalidAction={() => {
                                    setToastText("You cannot modify this event")
                                    setShowToast(true)
                                  }
                                }
                                />
                            );
                        })}
                    </div>
                    <div className={styles.create_event_area} ref={gridRef} onClick={handleCreateEvent}></div>
                    {hours.map((h) => (
                        <div key={`day_grid_row_${h}`} className={styles.day_grid_row}>
                        </div>
                    ))}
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
                                                    setEvents, setPopupEvent)
                        }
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
                                    { title, description, startMinutes, endMinutes, date, guests_list }
                                )}
                        }
                        onDelete={async () => handleEventEditPopup.onDelete(
                                                    dispatch, currentCalendarId, eventInEdit,
                                                    setEvents, setEventInEdit)
                        }
                    />
                : ""}

                {eventInCreation ?
                    <EventCreationPopup
                        event={eventInCreation}
                        onClose={() => handleEventCreationPopup.onClose(
                                                        eventInCreation, setEvents,
                                                        setEventInCreation)
                        }
                        onHeaderChange={(e) => handleEventCreationPopup.onHeaderChange(
                                                        e, eventInCreation, setEvents, 
                                                        setEventInCreation)
                        }
                        onStartTimeSet={(minutes) => handleEventCreationPopup.onStartTimeSet(
                                                        minutes, setEvents, eventInCreation,
                                                        setEventInCreation)
                        }
                        onEndTimeSet={(minutes) => handleEventCreationPopup.onEndTimeSet(
                                                        minutes, setEvents, eventInCreation,
                                                        setEventInCreation)
                        }
                        onSave={async () => handleEventCreationPopup.onSave(
                                                dispatch, currentCalendarId,  eventInCreation, 
                                            setEvents, setEventInCreation)
                        }
                        onTypeChange={(new_type) => handleEventCreationPopup.onTypeChange(
                                                        new_type, setEvents, eventInCreation,
                                                        setEventInCreation)
                        }
                        onDeadlineSet={(deadline) => handleEventCreationPopup.onDeadlineSet(
                                                        deadline, setEvents, eventInCreation,
                                                        setEventInCreation)
                        }
                        onDescriptionChange={(e) => handleEventCreationPopup.onDescriptionChange(
                                                        e, eventInCreation, setEvents, 
                                                        setEventInCreation)
                        }
                        onGuestsListChange={(guests) => handleEventCreationPopup.onGuestsListChange(
                                                        guests, eventInCreation, setEvents, 
                                                        setEventInCreation)
                        }
                        onMeetLinkChange={(new_link) => handleEventCreationPopup.onMeetLinkChange(
                                                        new_link, eventInCreation, setEvents, 
                                                        setEventInCreation)
                        }
                    />
                : ""}
                <Toast
                    message={toastText}
                    show={showToast}
                    onClose={() => setShowToast(false)}
                />
            </div>
        </div>
    )

    if (only_day_grid) {
        return day_grid
    }

    return (
        <div className={styles.day_calendar_wrapper}>
            <TimeLabels
                offset={offset}
            />
            {day_grid}
        </div>
    )
}