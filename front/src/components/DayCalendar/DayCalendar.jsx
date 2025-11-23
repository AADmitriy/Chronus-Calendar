import styles from "./DayCalendar.module.css"
import { useRef, useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import TimeLabels from "../TimeLabels/TimeLabels";
import CalendarEvent from "../CalendarEvent/CalendarEvent";
import EventPopup from "../EventPopup/EventPopup";
import EventCreationPopup from "../EventCreationPopup/EventCreationPopup";
import EventEditPopup from "../EventEditPopup/EventEditPopup";
import { get_name_of_week_day } from "../../utils/time_functions"
import { calculate_slot_parameters, slotHeight } from "../../utils/slot_position_functions"
import { 
    fetchUserCalendars, 
    fetchCalendarEvents, 
    createNewEvent, 
    removeEvent,
    updateExistingEvent
} from "../../store/calendarSlice";

  

export default function DayCalendar({
    first_row = false,
    only_day_grid = false,
    date = new Date(),
    holidays = [],
    disableEventCreation = false
}) {
    const dispatch = useDispatch();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    const allEvents = useSelector((state) => state.calendar.events);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const token = useSelector((state) => state.auth.token);
    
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
    
    const [events, setEvents] = useState([])
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInCreation, setEventInCreation] = useState(null)
    const [eventInEdit, setEventInEdit] = useState(null)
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
                const endMinutes = endTime.getHours() * 60 + endTime.getMinutes();
                
                // Calculate y position and height based on time.
                // Use the same pixels-per-hour value as used in drag/resize logic
                // (`slotHeight`) so that events align exactly with the grid and time labels.
                const pixelsPerHour = slotHeight;
                const y = (startMinutes / 60) * pixelsPerHour;
                const height = ((endMinutes - startMinutes) / 60) * pixelsPerHour;
                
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
                    calendarId: event.calendarId // Preserve calendarId from the event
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
            calendarId: currentCalendarId // Associate new event with current calendar
        };
        console.log(newEvent)

        setEvents(prev => [...prev, newEvent]);
        setEventInCreation(newEvent)
    }

    const day_grid = (
        <div className={styles.day_grid_wrapper}>
            <div className={styles.day_grid}>
                <div className={styles.day_label}>
                    <div className={styles.day_label_text}>
                        <div className={styles.day_of_week}>{day}</div>
                        <div className={styles.day_of_month}>{day_of_month}</div>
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
                </div>
                <div className={first_row ? styles.first_grid_row : styles.day_grid_rows}>
                    <div className={styles.events_container}>
                        {events.map(event => {
                            const calendarId = event.calendarId || currentCalendarId;
                            const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                            return (
                                <CalendarEvent 
                                  key={event.id}
                                  event={event}
                                  setEvents={setEvents}
                                  setPopupEvent={setPopupEvent}
                                  calendarColor={calendarColor}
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
                  onClose={() => {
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
                  }}
                  onEdit={() => {
                    setEventInEdit(popupEvent);
                    setPopupEvent(null);
                  }}
                  onDelete={async () => {
                    // Delete from backend if it has a backendId
                    if (popupEvent.backendId && currentCalendarId) {
                        try {
                            await dispatch(removeEvent({ 
                                calendarId: currentCalendarId, 
                                eventId: popupEvent.backendId 
                            })).unwrap();
                        } catch (error) {
                            console.error('[DayCalendar] Failed to delete event:', error);
                            alert("Failed to delete event. Please try again.");
                            return;
                        }
                    }
                    // Remove from local state immediately
                    setEvents(prevEvents => prevEvents.filter(event => event.id !== popupEvent.id));
                    setPopupEvent(null);
                }}/> 
                : ""}
                {eventInEdit ?
                <EventEditPopup
                  event={eventInEdit}
                  onClose={() => {
                    setEventInEdit(null);
                  }}
                  onSave={async ({ title, description, startMinutes, endMinutes, date }) => {
                    if (eventInEdit.backendId && currentCalendarId) {
                        try {
                            console.log('[DayCalendar] Updating event:', eventInEdit.backendId);
                            
                            // Use the new date if provided, otherwise use the original event date
                            const eventDate = date || eventInEdit.date;
                            
                            // Convert minutes to ISO date strings for backend
                            const startDate = new Date(eventDate);
                            const endDate = new Date(eventDate);
                            
                            const startHours = Math.floor((startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes) / 60);
                            const startMins = (startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes) % 60;
                            startDate.setHours(startHours, startMins, 0, 0);
                            
                            const endHours = Math.floor((endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes) / 60);
                            const endMins = (endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes) % 60;
                            endDate.setHours(endHours, endMins, 0, 0);
                            
                            const updates = {
                                title: title || "Untitled Event",
                                description: description || "",
                                start_time: startDate.toISOString(),
                                end_time: endDate.toISOString(),
                            };
                            
                            await dispatch(updateExistingEvent({
                                calendarId: currentCalendarId,
                                eventId: eventInEdit.backendId,
                                updates
                            })).unwrap();
                            
                            // Update local event
                            const updatedStartMinutes = startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes;
                            const updatedEndMinutes = endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes;
                            const updatedDate = date || eventInEdit.date;
                            
                            // Check if the date changed - if so, remove the event from current view
                            const dateChanged = date && (
                                date.getFullYear() !== eventInEdit.date.getFullYear() ||
                                date.getMonth() !== eventInEdit.date.getMonth() ||
                                date.getDate() !== eventInEdit.date.getDate()
                            );
                            
                            if (dateChanged) {
                                // Remove event from current day's view since it moved to a different date
                                setEvents(events => events.filter(ev => ev.id !== eventInEdit.id));
                            } else {
                                // Recalculate y position and height based on new times
                                const pixelsPerHour = slotHeight;
                                const y = (updatedStartMinutes / 60) * pixelsPerHour;
                                const height = ((updatedEndMinutes - updatedStartMinutes) / 60) * pixelsPerHour;
                                
                                setEvents(events =>
                                    events.map(ev =>
                                    ev.id === eventInEdit.id
                                      ? {
                                          ...ev,
                                          header: title,
                                          description: description,
                                          startMinutes: updatedStartMinutes,
                                          endMinutes: updatedEndMinutes,
                                          date: updatedDate,
                                          y: y,
                                          height: height
                                        }
                                      : ev
                                  )
                                );
                            }
                            
                            setEventInEdit(null);
                            
                            // Refetch to ensure sync
                            dispatch(fetchCalendarEvents(currentCalendarId));
                        } catch (error) {
                            console.error('[DayCalendar] Failed to update event:', error);
                            alert("Failed to update event. Please try again.");
                        }
                    } else {
                        setEventInEdit(null);
                    }
                  }}
                  onDelete={async () => {
                    // Delete from backend if it has a backendId
                    if (eventInEdit.backendId && currentCalendarId) {
                        try {
                            await dispatch(removeEvent({ 
                                calendarId: currentCalendarId, 
                                eventId: eventInEdit.backendId 
                            })).unwrap();
                        } catch (error) {
                            console.error('[DayCalendar] Failed to delete event:', error);
                            alert("Failed to delete event. Please try again.");
                            return;
                        }
                    }
                    // Remove from local state immediately
                    setEvents(prevEvents => prevEvents.filter(event => event.id !== eventInEdit.id));
                    setEventInEdit(null);
                  }}/>
                : ""}
                {eventInCreation ?
                <EventCreationPopup
                  event={eventInCreation}
                  onClose={() => {
                    setEvents(events.filter(event => event.id !== eventInCreation.id));
                    setEventInCreation(null);
                  }}
                  onHeaderChange={(e) => {
                    const newHeader = e.target.value;
                    setEvents(events =>
                        events.map(ev =>
                        ev.id === eventInCreation.id
                          ? {
                              ...ev,
                              header: newHeader
                            }
                          : ev
                      )
                    );
                    // Also update eventInCreation so it has the latest header when saving
                    setEventInCreation(prev => ({
                      ...prev,
                      header: newHeader
                    }));
                  }}
                  onStartTimeSet={(minutes) => {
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
                  }}
                  onEndTimeSet={(minutes) => {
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
                  }}
                  onSave={async () => {
                    console.log('[DayCalendar] onSave called! currentCalendarId:', currentCalendarId, 'eventInCreation:', eventInCreation);
                    
                    // Save to backend
                    if (currentCalendarId && eventInCreation) {
                        try {
                            console.log('[DayCalendar] Saving event to calendar:', currentCalendarId);
                            
                            // Convert frontend event to backend format
                            const startDate = new Date(eventInCreation.date);
                            const endDate = new Date(eventInCreation.date);
                            
                            const startHours = Math.floor(eventInCreation.startMinutes / 60);
                            const startMins = eventInCreation.startMinutes % 60;
                            startDate.setHours(startHours, startMins, 0, 0);
                            
                            const endHours = Math.floor(eventInCreation.endMinutes / 60);
                            const endMins = eventInCreation.endMinutes % 60;
                            endDate.setHours(endHours, endMins, 0, 0);
                            
                            // Backend examples use arbitrary fields like `begin` / `end`.
                            // We'll follow that convention and also send title/description.
                            const eventData = {
                                begin: startDate.toISOString(),
                                end: endDate.toISOString(),
                                title: eventInCreation.header || "Untitled Event",
                                description: eventInCreation.description || "",
                                location: eventInCreation.location || ""
                            };
                            
                            console.log('[DayCalendar] Event data to save:', eventData);
                            
                            // Wait for backend save to complete
                            const result = await dispatch(createNewEvent({ 
                                calendarId: currentCalendarId, 
                                eventData 
                            })).unwrap();
                            
                            console.log('[DayCalendar] Event saved successfully:', result);
                            
                            // Remove the temporary local event after successful save
                            setEvents(events => events.filter(e => e.id !== eventInCreation.id));
                            setEventInCreation(null);
                            
                            // Refetch events to ensure we have the latest data from backend
                            console.log('[DayCalendar] Refetching events after save...');
                            dispatch(fetchCalendarEvents(currentCalendarId));
                        } catch (error) {
                            // eslint-disable-next-line no-console
                            console.error("[DayCalendar] Failed to save event:", error);
                            alert("Failed to save event. Please try again.");
                        }
                    } else {
                        console.log('[DayCalendar] Cannot save: no calendar selected or no event in creation');
                        setEventInCreation(null);
                    }
                  }}/>
                : ""}
            </div>
        </div>
    )

    if (only_day_grid) {
        return day_grid
    }

    return (
        <div className={styles.day_calendar_wrapper}>
            <TimeLabels/>
            {day_grid}
        </div>
    )
}