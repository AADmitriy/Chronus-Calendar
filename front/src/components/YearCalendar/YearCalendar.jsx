import styles from "./YearCalendar.module.css";
import { useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserCalendars, fetchCalendarEvents } from "../../store/calendarSlice";
import YearMonth from "./YearMonth";

function getYearMonths(year) {
    const months = [];
    for (let month = 0; month < 12; month++) {
        months.push(new Date(year, month, 1));
    }
    return months;
}

export default function YearCalendar({ currentDate = new Date(), onDateSelect }) {
    const dispatch = useDispatch();
    const year = currentDate.getFullYear();
    const months = getYearMonths(year);
    
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    const allEvents = useSelector((state) => state.calendar.events);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const token = useSelector((state) => state.auth.token);

    // Fetch user's calendars on mount
    useEffect(() => {
        dispatch(fetchUserCalendars());
    }, [dispatch]);

    // Track previous token to detect token refresh
    const prevTokenRef = useRef(token);
    
    // Fetch events for all visible calendars for the entire year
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

    // Get events from all visible calendars for the entire year
    // Expand multi-day events to show on all days they span
    const yearEvents = useMemo(() => {
        const events = [];
        const yearStart = new Date(year, 0, 1);
        const yearEnd = new Date(year, 11, 31, 23, 59, 59);
        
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
                    
                    // Check if event overlaps with this year
                    if (endDate < yearStart || startDate > yearEnd) return;
                    
                    // Clamp dates to year boundaries
                    const eventStart = startDate < yearStart ? yearStart : startDate;
                    const eventEnd = endDate > yearEnd ? yearEnd : endDate;
                    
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
    }, [visibleCalendars, allEvents, year]);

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

    // Group events by month and day
    const eventsByMonth = useMemo(() => {
        const grouped = {};
        months.forEach((monthDate, index) => {
            grouped[index] = {};
            const month = monthDate.getMonth();
            const monthYear = monthDate.getFullYear();
            
            yearEvents.forEach(event => {
                const eventDate = event.date;
                if (eventDate.getFullYear() === monthYear && eventDate.getMonth() === month) {
                    const day = eventDate.getDate();
                    if (!grouped[index][day]) {
                        grouped[index][day] = [];
                    }
                    grouped[index][day].push(event);
                }
            });
        });
        return grouped;
    }, [yearEvents, months]);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const handleDateClick = (date) => {
        if (onDateSelect) {
            onDateSelect(date);
        }
    };

    return (
        <div className={styles.year_calendar_wrapper}>
            <div className={styles.year_calendar_grid}>
                {months.map((monthDate, index) => (
                    <YearMonth
                        key={index}
                        monthDate={monthDate}
                        monthName={monthNames[index]}
                        events={eventsByMonth[index] || {}}
                        calendarColorMap={calendarColorMap}
                        calendarNameMap={calendarNameMap}
                        currentCalendarId={currentCalendarId}
                        onDateClick={handleDateClick}
                    />
                ))}
            </div>
        </div>
    );
}
