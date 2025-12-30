import { useState } from 'react';
import styles from './MiniCalendar.module.css';

export default function MiniCalendar({ currentDate, onDateSelect }) {
    const [viewDate, setViewDate] = useState(new Date(currentDate));

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const previousMonth = () => {
        const newDate = new Date(viewDate);
        newDate.setMonth(newDate.getMonth() - 1);
        setViewDate(newDate);
    };

    const nextMonth = () => {
        const newDate = new Date(viewDate);
        newDate.setMonth(newDate.getMonth() + 1);
        setViewDate(newDate);
    };

    const handleDateClick = (day) => {
        const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        onDateSelect(newDate);
    };

    const daysInMonth = getDaysInMonth(viewDate);
    const firstDay = getFirstDayOfMonth(viewDate);
    const today = new Date();
    const isCurrentMonth = viewDate.getMonth() === today.getMonth() && 
                          viewDate.getFullYear() === today.getFullYear();
    const currentDay = today.getDate();
    
    const selectedDay = currentDate.getMonth() === viewDate.getMonth() && 
                       currentDate.getFullYear() === viewDate.getFullYear() 
                       ? currentDate.getDate() 
                       : null;

    const days = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} className={styles.emptyDay}></div>);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = isCurrentMonth && day === currentDay;
        const isSelected = day === selectedDay;
        days.push(
            <div
                key={day}
                className={`${styles.day} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''}`}
                onClick={() => handleDateClick(day)}
            >
                {day}
            </div>
        );
    }

    return (
        <div className={styles.miniCalendar}>
            <div className={styles.header}>
                <span className={styles.monthYear}>
                    {monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}
                </span>
                <div className={styles.navigation}>
                    <button className={styles.navButton} onClick={previousMonth}>
                        <svg viewBox="0 0 24 24" className={styles.navIcon}>
                            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor"/>
                        </svg>
                    </button>
                    <button className={styles.navButton} onClick={nextMonth}>
                        <svg viewBox="0 0 24 24" className={styles.navIcon}>
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div className={styles.weekDays}>
                {dayNames.map((day, index) => (
                    <div key={index} className={styles.weekDay}>
                        {day}
                    </div>
                ))}
            </div>
            <div className={styles.daysGrid}>
                {days}
            </div>
        </div>
    );
}


