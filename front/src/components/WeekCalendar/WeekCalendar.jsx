import styles from "./WeekCalendar.module.css"
import DayCalendar from "../DayCalendar/DayCalendar";
import TimeLabels from "../TimeLabels/TimeLabels";
import { useState, useEffect } from "react"


function getWeekDates(currentDate = new Date()) {
    const date = new Date(currentDate);
    const firstDayOfWeek = new Date(date.setDate(date.getDate() - date.getDay()));

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const dayDate = new Date(firstDayOfWeek);
        dayDate.setDate(firstDayOfWeek.getDate() + i);
        weekDates.push(dayDate);
    }
    return weekDates;
}

export default function WeekCalendar({ currentDate, holidays = [], disableEventCreation = false }) {
    const [offset, setOffset] = useState(0)
    // const [date, setDate] = useState(currentDate)
    const weekDates = getWeekDates(currentDate);

    useEffect(() => {
        setOffset(0)
    }, [currentDate])
    
    return (
        <div className={styles.week_calendar}>
            <TimeLabels
                offset={offset}
            />
            <DayCalendar
                first_row={true}
                only_day_grid={true}
                date={weekDates[0]}
                holidays={holidays}
                disableEventCreation={disableEventCreation}
                offset={offset}
                setOffset={setOffset}
            />
            {weekDates.slice(1).map((date, index) => (
                <DayCalendar
                    key={`day-${index}`}
                    only_day_grid={true}
                    date={date}
                    holidays={holidays}
                    disableEventCreation={disableEventCreation}
                    offset={offset}
                    setOffset={setOffset}
                />
            ))}
        </div>
    )
}