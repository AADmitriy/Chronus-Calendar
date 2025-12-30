import styles from "./YearMonth.module.css";

function isSameDate(date1, date2) {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
    );
}

function getMonthMatrix(currentDate) {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const startOfCalendar = new Date(firstDayOfMonth);
    startOfCalendar.setDate(startOfCalendar.getDate() - firstDayOfMonth.getDay());

    const days = [];
    let current = new Date(startOfCalendar);

    // Show 6 weeks (42 days) to ensure full month display
    for (let i = 0; i < 42; i++) {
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

export default function YearMonth({ monthDate, monthName, events = {}, calendarColorMap = {}, calendarNameMap = {}, currentCalendarId = null, onDateClick }) {
    const monthDays = getMonthMatrix(monthDate);
    const weekDayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    return (
        <div className={styles.year_month_container}>
            <div className={styles.month_header}>
                {monthName}
            </div>
            <div className={styles.month_calendar}>
                <div className={styles.week_day_names}>
                    {weekDayNames.map((day, index) => (
                        <div key={index} className={styles.week_day_name}>{day}</div>
                    ))}
                </div>
                <div className={styles.month_days_grid}>
                    {monthDays.map((day, index) => {
                        const dayEvents = events[day.date.getDate()] || [];
                        const hasEvents = dayEvents.length > 0;
                        const eventIndicators = dayEvents
                            .slice(0, 3) // Show max 3 event indicators
                            .map(event => ({
                                color: calendarColorMap[event.calendarId] || '#1a73e8',
                                name: calendarNameMap[event.calendarId] || 'Unknown Calendar',
                                calendarId: event.calendarId,
                                isSelected: event.calendarId === currentCalendarId
                            }));
                        
                        // Create tooltip text with all calendar names
                        const calendarNames = dayEvents
                            .map(event => calendarNameMap[event.calendarId] || 'Unknown Calendar')
                            .filter((name, idx, arr) => arr.indexOf(name) === idx) // Remove duplicates
                            .join(', ');

                        return (
                            <div
                                key={day.key}
                                className={`${styles.year_day} ${
                                    !day.inCurrentMonth ? styles.other_month : ''
                                } ${day.isToday ? styles.today : ''}`}
                                onClick={() => day.inCurrentMonth && onDateClick && onDateClick(day.date)}
                                title={hasEvents ? `Calendars: ${calendarNames}` : ''}
                            >
                                <span className={styles.day_number}>
                                    {day.date.getDate()}
                                </span>
                                {hasEvents && (
                                    <div className={styles.event_indicators}>
                                        {eventIndicators.map((indicator, idx) => {
                                            const glowStyle = indicator.isSelected ? {
                                                boxShadow: `0 0 4px 1px ${indicator.color}, 0 0 8px 2px ${indicator.color}60`
                                            } : {};
                                            return (
                                                <div
                                                    key={idx}
                                                    className={`${styles.event_indicator} ${indicator.isSelected ? styles.selected : ''}`}
                                                    style={{ backgroundColor: indicator.color, ...glowStyle }}
                                                    title={`Calendar: ${indicator.name}`}
                                                />
                                            );
                                        })}
                                        {dayEvents.length > 3 && (
                                            <span className={styles.more_events}>+{dayEvents.length - 3}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}






