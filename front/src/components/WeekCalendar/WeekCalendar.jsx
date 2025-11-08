import styles from "../../styles/WeekCalendar.module.css"
import { useRef, useState } from "react";
import DayCalendar from "../DayCalendar/DayCalendar";
import TimeLabels from "../TimeLabels/TimeLabels";


function getWeekDates() {
    const today = new Date();
    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const currentDate = new Date(firstDayOfWeek);
        currentDate.setDate(firstDayOfWeek.getDate() + i);
        weekDates.push(currentDate);
    }
    return weekDates;
}

export default function WeekCalendar() {
    const weekDates = getWeekDates()
    console.log(weekDates)
    return (
        <div className={styles.week_calendar}>
            <TimeLabels/>
            <DayCalendar first_row={true} only_day_grid={true} date={weekDates[0]}/>
            {weekDates.slice(1).map((date) => (
                <DayCalendar only_day_grid={true} date={date}/>
            ))}
        </div>
    )
}