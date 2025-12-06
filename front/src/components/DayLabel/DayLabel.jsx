import styles from "./DayLabel.module.css"
import CalendarEvent from "../CalendarEvent/CalendarEvent";


export default function DayLabel({
    date, day, day_of_month,
    daylong_events, todaysHolidays, 
    visibleHolidays, extraHolidaysCount,
    holidaysTooltip, holidayNames,
    calendarColorMap, calendarNameMap, currentCalendarId,
    setEvents, setPopupEvent,
    offset=0}) {
    return (
        <div className={styles.day_label}
             style={{height: (offset !== 0 ? 48 + offset : "auto")}}>
            <div className={styles.day_label_text}>
                <div className={styles.day_of_week}>{day}</div>
                <div className={styles.day_of_month}>{day_of_month}</div>
            </div>
            <div className={styles.daylong_events}
                 style={{height: 28 * daylong_events.length}}>
                {daylong_events.map((event, idx) => {
                    const calendarId = event.calendarId || currentCalendarId;
                    const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                    const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                    const isSelected = calendarId === currentCalendarId;
                    event.y = 28 * idx;
                    return (
                        <CalendarEvent 
                        key={event.id}
                        event={event}
                        setEvents={setEvents}
                        setPopupEvent={setPopupEvent}
                        calendarColor={calendarColor}
                        calendarName={calendarName}
                        isSelected={isSelected}
                        daylong={true}
                        onInvalidAction={() => {
                            // setToastText("You cannot modify this event")
                            // setShowToast(true)
                        }
                        }
                        />
                    );
                })}
            </div>
            {/* <div 
                className={styles.holidays_row} 
                data-holidays={holidaysTooltip || ''}
                data-has-holidays={todaysHolidays.length > 0}
            >
                    {todaysHolidays.length > 0 && holidayNames.map((_, index) => (
                        <span
                            key={`holiday-dot-${date.toISOString()}-${index}`}
                            className={styles.holiday_dot}
                        />
                    ))}
            </div> */}
            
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
    )
}