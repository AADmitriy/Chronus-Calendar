import styles from "./EventsListPopup.module.css"
import CloseIcon from '@/assets/Close.svg?react';
import { get_name_of_week_day } from "@/utils/time_functions";
import MonthDayEvent from "@/features/CalendarLayout/MonthCalendar/MonthDayEvent";

export default function EventsListPopup({
    events, position, onCloseList, setEvents, 
    dragEventHandlers, setPopupEvent, setListPopupEvents, calendarColorMap = {}, calendarNameMap = {}, currentCalendarId = null}) {

    const date = events[0].date
    const week_day_name = get_name_of_week_day(date).slice(0, 3)
    const sorted_events = events.sort((a, b) => (a.startMinutes - b.startMinutes) * 10000 + (b.endMinutes - a.endMinutes));

    return (
        <div className={styles.events_list_wrapper}
             style={{top: position.y, left: Math.min(Math.max(position.x - 112, 0), window.innerWidth - 224)}}>
            <button className={styles.popup_close} onClick={onCloseList}><CloseIcon/></button>
            <div className={styles.events_list_date}>
                <div className={styles.week_day_name}>{week_day_name}</div>
                <div className={styles.events_date}>{date.getDate()}</div>
            </div>
            <div className={styles.events_container}
                 style={{ height: `${events.length * 26}px` }}>
                {sorted_events.map((event, ind) => {
                    const calendarId = event.calendarId;
                    const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                    const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                    const isSelected = calendarId === currentCalendarId;
                    return (
                        <MonthDayEvent
                            key={event.id}
                            event={event}
                            setEvents={setEvents}
                            setListPopupEvents={setListPopupEvents}
                            dragEventHandlers={dragEventHandlers}
                            setPopupEvent={setPopupEvent}
                            top_offset={ind * 26}
                            calendarColor={calendarColor}
                            calendarName={calendarName}
                            isSelected={isSelected}
                        />
                    );
                })}
            </div>
        </div>
    )
}