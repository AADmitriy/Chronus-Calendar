import styles from "../../styles/DayCalendar.module.css"
import { useRef, useState } from "react";
import TimeLabels from "../TimeLabels/TimeLabels";
import CalendarEvent from "../CalendarEvent/CalendarEvent";
import EventPopup from "../EventPopup/EventPopup";
import { get_name_of_week_day } from "../../utils/time_functions"

  

export default function DayCalendar({first_row = false, only_day_grid=false, date = new Date()}) {
    const [events, setEvents] = useState([])
    const [popupEvent, setPopupEvent] = useState(null)
    const gridRef = useRef(null);

    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    // const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

    const day_of_month = date.getDate()
    // const day = weekday[date.getDay()];
    const day = get_name_of_week_day(date)


    const handleCreateEvent = (e) => {
        if (e.target === e.eventTarget) {
            e.preventDefault()
            return
        }
        const slotHeight = 48;
        const slotPadding = 8;
        const gridPadding = 0;
        const rect = gridRef.current.getBoundingClientRect();

        const clickY = e.clientY - rect.top;
        const totalMinutes = (clickY / slotHeight) * 60 - (gridPadding / slotHeight) * 60;

        const snappedMinutes = Math.floor(totalMinutes / 30) * 30;

        if (snappedMinutes < 0) {
            return
        }

        const eventInClickArea = events.filter(event => event.startMinutes === snappedMinutes)

        if (eventInClickArea.length) {
            console.log(eventInClickArea)
            setEvents(events.filter(event => event.minutes !== snappedMinutes))
            return
        }

        const endMinutes = snappedMinutes + 30

        const newEvent = {
            id: crypto.randomUUID(),
            date: date,
            startMinutes: snappedMinutes,
            endMinutes: endMinutes,
            y: gridPadding + (snappedMinutes / 60) * slotHeight,
            height: slotHeight / 2 - slotPadding, // 30 min duration,
            isPopupOpen: false
        };
        console.log(newEvent)

        setEvents(prev => [...prev, newEvent]);
    }

    const day_grid = (
        <div className={styles.day_grid_wrapper}>
            <div className={styles.day_grid}>
                <div className={styles.day_label}>
                    <div className={styles.day_label_text}>
                        <div className={styles.day_of_week}>{day}</div>
                        <div className={styles.day_of_month}>{day_of_month}</div>
                    </div>
                </div>
                <div className={first_row ? styles.first_grid_row : styles.day_grid_rows}>
                    <div className={styles.events_container}>
                        {events.map(event => (
                            <CalendarEvent 
                              event={event}
                              setEvents={setEvents}
                              setPopupEvent={setPopupEvent}
                            />
                        ))}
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
                  onDelete={() => {
                    setEvents(events.filter(event => event.id !== popupEvent.id));
                    setPopupEvent(null);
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