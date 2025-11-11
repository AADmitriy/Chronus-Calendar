import styles from "../../styles/DayCalendar.module.css"
import { useRef, useState } from "react";
import TimeLabels from "../TimeLabels/TimeLabels";
import CalendarEvent from "../CalendarEvent/CalendarEvent";

function formatTimeFromMinutes(minutes) {
    const hour = Math.floor(minutes / 60);
    const min = minutes % 60;
    return `${hour}:${min.toString().padStart(2, "0")}`;
}
  

export default function DayCalendar({first_row = false, only_day_grid=false, date = new Date()}) {
    const [events, setEvents] = useState([])
    const gridRef = useRef(null);

    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

    const day_of_month = date.getDate()
    const day = weekday[date.getDay()];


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
            startMinutes: snappedMinutes,
            endMinutes: endMinutes,
            y: gridPadding + (snappedMinutes / 60) * slotHeight,
            height: slotHeight / 2 - slotPadding, // 30 min duration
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
                            />
                        // <div className={styles.event}
                        //     key={event.id}
                        //     style={{ top: event.y, height: event.height }}>
                        //     {event.label}
                        //     <div className={styles.resizeHandle}
                        //         onMouseDown={(e) => startResize(e, event.id)}
                        //     />
                        // </div>
                        ))}
                    </div>
                    <div className={styles.create_event_area} ref={gridRef} onClick={handleCreateEvent}></div>
                    {hours.map((h) => (
                        <div key={`day_grid_row_${h}`} className={styles.day_grid_row}>
                        </div>
                    ))}
                </div>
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