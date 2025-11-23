import { useState, useEffect } from 'react';
import styles from './GoogleCalendarLayout.module.css';
import GoogleCalendarTopBar from '../GoogleCalendarTopBar/GoogleCalendarTopBar';
import GoogleCalendarSidebar from '../GoogleCalendarSidebar/GoogleCalendarSidebar';
import DayCalendar from '../DayCalendar/DayCalendar';
import WeekCalendar from '../WeekCalendar/WeekCalendar';
import MonthCalendar from '../MonthCalendar/MonthCalendar';
import YearCalendar from '../YearCalendar/YearCalendar';

export default function GoogleCalendarLayout({ initialView = 'Day' }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState(initialView);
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

    const changeCurrentDateByMonths = (months) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + months);
        setCurrentDate(newDate);
    };

    const changeCurrentDateByYears = (years) => {
        const newDate = new Date(currentDate);
        newDate.setFullYear(newDate.getFullYear() + years);
        setCurrentDate(newDate);
    };

    const handlePrevious = () => {
        if (view === 'Year') {
            changeCurrentDateByYears(-1);
        } else if (view === 'Month') {
            changeCurrentDateByMonths(-1);
        } else if (view === 'Week') {
            changeCurrentDateByDays(-7);
        } else {
            changeCurrentDateByDays(-1);
        }
    };

    const handleNext = () => {
        if (view === 'Year') {
            changeCurrentDateByYears(1);
        } else if (view === 'Month') {
            changeCurrentDateByMonths(1);
        } else if (view === 'Week') {
            changeCurrentDateByDays(7);
        } else {
            changeCurrentDateByDays(1);
        }
    };

    const handleToday = () => {
        setCurrentDate(new Date());
    };

    const handleDateSelect = (date) => {
        setCurrentDate(date);
        // When clicking a date in year view, switch to month view
        // When in week or month view, stay in that view and show the week/month that contains the selected date.
        // For other views, default to day view of the selected date.
        if (view === 'Year') {
            setView('Month');
        } else if (view !== 'Week' && view !== 'Month') {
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
                    {view === 'Year'
                        ? <YearCalendar
                            currentDate={currentDate}
                            onDateSelect={handleDateSelect}
                          />
                        : view === 'Week'
                        ? <WeekCalendar
                            currentDate={currentDate}
                            holidays={holidays}
                            disableEventCreation={isViewDropdownOpen}
                          />
                        : view === 'Month'
                        ? <MonthCalendar
                            currentDate={currentDate}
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


