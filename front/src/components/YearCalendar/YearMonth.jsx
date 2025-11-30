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

export default function YearMonth({ monthDate, monthName, events = {}, calendarColorMap = {}, onDateClick }) {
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
                        const eventColors = dayEvents
                            .slice(0, 3) // Show max 3 event indicators
                            .map(event => calendarColorMap[event.calendarId] || '#1a73e8');

                        return (
                            <div
                                key={day.key}
                                className={`${styles.year_day} ${
                                    !day.inCurrentMonth ? styles.other_month : ''
                                } ${day.isToday ? styles.today : ''}`}
                                onClick={() => day.inCurrentMonth && onDateClick && onDateClick(day.date)}
                            >
                                <span className={styles.day_number}>
                                    {day.date.getDate()}
                                </span>
                                {hasEvents && (
                                    <div className={styles.event_indicators}>
                                        {eventColors.map((color, idx) => (
                                            <div
                                                key={idx}
                                                className={styles.event_indicator}
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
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






