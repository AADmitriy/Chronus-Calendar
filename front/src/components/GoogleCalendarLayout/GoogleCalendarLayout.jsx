import { useState } from 'react';
import styles from './GoogleCalendarLayout.module.css';
import GoogleCalendarTopBar from '../GoogleCalendarTopBar/GoogleCalendarTopBar';
import GoogleCalendarSidebar from '../GoogleCalendarSidebar/GoogleCalendarSidebar';
import DayCalendar from '../DayCalendar/DayCalendar';
import WeekCalendar from '../WeekCalendar/WeekCalendar';

export default function GoogleCalendarLayout() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState('Day');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const handlePreviousDay = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() - 1);
        setCurrentDate(newDate);
    };

    const handleNextDay = () => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + 1);
        setCurrentDate(newDate);
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    const handleDateSelect = (date) => {
        setCurrentDate(date);
        setView('Day'); // Switch to day view when selecting a date from mini calendar
    };

    const renderCalendarView = () => {
        switch (view) {
            case 'Week':
                return <WeekCalendar currentDate={currentDate} />;
            case 'Day':
            default:
                return <DayCalendar date={currentDate} />;
        }
    };

    return (
        <div className={styles.layout}>
            <GoogleCalendarTopBar
                currentDate={currentDate}
                view={view}
                setView={setView}
                onPreviousDay={handlePreviousDay}
                onNextDay={handleNextDay}
                onToday={handleToday}
                onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
            />
            <div className={styles.mainContainer}>
                <GoogleCalendarSidebar
                    collapsed={sidebarCollapsed}
                    currentDate={currentDate}
                    onDateSelect={handleDateSelect}
                />
                <div className={styles.calendarContent}>
                    {renderCalendarView()}
                </div>
            </div>
        </div>
    );
}


