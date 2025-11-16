import { useState, useEffect } from 'react';
import styles from './GoogleCalendarLayout.module.css';
import GoogleCalendarTopBar from '../GoogleCalendarTopBar/GoogleCalendarTopBar';
import GoogleCalendarSidebar from '../GoogleCalendarSidebar/GoogleCalendarSidebar';
import DayCalendar from '../DayCalendar/DayCalendar';
import WeekCalendar from '../WeekCalendar/WeekCalendar';

export default function GoogleCalendarLayout() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState('Day');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [holidays, setHolidays] = useState([]);
    const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);

    useEffect(() => {
        const fetchHolidays = async () => {
            const year = currentDate.getFullYear();
            const country = 'US'; // TODO: make dynamic if needed
            const storageKey = `holidays-${year}-${country}`;

            try {
                const cached = window.localStorage.getItem(storageKey);

                if (cached) {
                    setHolidays(JSON.parse(cached));
                    return;
                }

                const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch holidays');
                }

                const data = await response.json();
                window.localStorage.setItem(storageKey, JSON.stringify(data));
                setHolidays(data);
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error('Failed to load holidays:', error);
            }
        };

        fetchHolidays();
    }, [currentDate]);

    const changeCurrentDateByDays = (days) => {
        const newDate = new Date(currentDate);
        newDate.setDate(newDate.getDate() + days);
        setCurrentDate(newDate);
    };

    const handlePrevious = () => {
        const step = view === 'Week' ? -7 : -1;
        changeCurrentDateByDays(step);
    };

    const handleNext = () => {
        const step = view === 'Week' ? 7 : 1;
        changeCurrentDateByDays(step);
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    const handleDateSelect = (date) => {
        setCurrentDate(date);
        // When in week view, stay in week view and show the week that contains the selected date.
        // For other views, default to day view of the selected date.
        if (view !== 'Week') {
            setView('Day');
        }
    };

    const renderCalendarView = () => {
        switch (view) {
            case 'Week':
                return <WeekCalendar currentDate={currentDate} holidays={holidays} />;
            case 'Day':
            default:
                return <DayCalendar date={currentDate} holidays={holidays} />;
        }
    };

    return (
        <div className={styles.layout}>
            <GoogleCalendarTopBar
                currentDate={currentDate}
                view={view}
                setView={setView}
                isViewDropdownOpen={isViewDropdownOpen}
                setIsViewDropdownOpen={setIsViewDropdownOpen}
                onPreviousDay={handlePrevious}
                onNextDay={handleNext}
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
                    {view === 'Week'
                        ? <WeekCalendar
                            currentDate={currentDate}
                            holidays={holidays}
                            disableEventCreation={isViewDropdownOpen}
                          />
                        : <DayCalendar
                            date={currentDate}
                            holidays={holidays}
                            disableEventCreation={isViewDropdownOpen}
                          />
                    }
                </div>
            </div>
        </div>
    );
}


