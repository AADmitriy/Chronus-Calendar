import styles from "./YearCalendar.module.css";
import { useMemo } from "react";

import YearMonth from "./YearMonth";
import useVisibleCalendarEvents from "../hooks/useVisibleCalendarEvents";
import useCalendars from "../hooks/useCalendars";
import isBackendEventInTimeRange from "@/utils/isBackendEventInTimeRange";
import convertEventToFrontendFormat from "@/utils/convertEventToFrontendFormat";

function getYearMonths(year) {
    const months = [];
    for (let month = 0; month < 12; month++) {
        months.push(new Date(year, month, 1));
    }
    return months;
}

export default function YearCalendar({ currentDate = new Date(), onDateSelect }) {
    const year = currentDate.getFullYear();
    const months = getYearMonths(year);

    const {
        currentCalendarId, 
        calendarColorMap, 
        calendarNameMap, 
        editable_calendars_ids
    } = useCalendars("YearCalendar")

    const {
        visibleCalendars,  
        allEvents
    } = useVisibleCalendarEvents("YearCalendar")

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
                calendarEvents.filter(event => {
                    return isBackendEventInTimeRange(event, yearStart, yearEnd)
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
    }, [visibleCalendars, allEvents, year]);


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
