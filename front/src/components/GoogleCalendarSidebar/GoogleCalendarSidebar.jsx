import { useState } from 'react';
import styles from './GoogleCalendarSidebar.module.css';
import MiniCalendar from '../MiniCalendar/MiniCalendar';

export default function GoogleCalendarSidebar({ collapsed, currentDate, onDateSelect }) {
    const [myCalendarsExpanded, setMyCalendarsExpanded] = useState(true);
    const [otherCalendarsExpanded, setOtherCalendarsExpanded] = useState(false);

    const [myCalendars, setMyCalendars] = useState([
        { id: 1, name: 'Lich skeleton', color: '#1a73e8', checked: true },
        { id: 2, name: 'Birthdays', color: '#0b8043', checked: true },
        { id: 3, name: 'Tasks', color: '#d50000', checked: true }
    ]);

    const [otherCalendars, setOtherCalendars] = useState([
        { id: 4, name: '$11', color: '#f4511e', checked: false },
        { id: 5, name: '$12', color: '#e67c73', checked: false },
        { id: 6, name: 'Holidays in Ukraine', color: '#039be5', checked: true }
    ]);

    const handleMyCalendarToggle = (id) => {
        setMyCalendars(calendars =>
            calendars.map(cal =>
                cal.id === id ? { ...cal, checked: !cal.checked } : cal
            )
        );
    };

    const handleOtherCalendarToggle = (id) => {
        setOtherCalendars(calendars =>
            calendars.map(cal =>
                cal.id === id ? { ...cal, checked: !cal.checked } : cal
            )
        );
    };

    if (collapsed) {
        return null;
    }

    return (
        <aside className={styles.sidebar}>
            <div className={styles.createButtonContainer}>
                <button className={styles.createButton}>
                    <svg className={styles.plusIcon} viewBox="0 0 36 36">
                        <path fill="#34A853" d="M16 16v14h4V20z"></path>
                        <path fill="#4285F4" d="M30 16H20l-4 4h14z"></path>
                        <path fill="#FBBC04" d="M6 16v4h10l4-4z"></path>
                        <path fill="#EA4335" d="M20 16V6h-4v14z"></path>
                        <path fill="none" d="M0 0h36v36H0z"></path>
                    </svg>
                    <span>Create</span>
                    <svg className={styles.dropdownChevron} viewBox="0 0 24 24">
                        <path d="M7 10l5 5 5-5z" fill="currentColor"/>
                    </svg>
                </button>
            </div>

            <div className={styles.miniCalendarContainer}>
                <MiniCalendar currentDate={currentDate} onDateSelect={onDateSelect} />
            </div>

            <div className={styles.searchContainer}>
                <div className={styles.searchField}>
                    <svg className={styles.searchIcon} viewBox="0 0 24 24">
                        <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
                    </svg>
                    <input 
                        type="text" 
                        placeholder="Search for people" 
                        className={styles.searchInput}
                    />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <span className={styles.sectionTitle}>Reservation pages</span>
                    <button className={styles.addButton}>
                        <svg viewBox="0 0 24 24" className={styles.addIcon}>
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>
            </div>

            <div className={styles.section}>
                <div 
                    className={styles.sectionHeader}
                    onClick={() => setMyCalendarsExpanded(!myCalendarsExpanded)}
                    style={{ cursor: 'pointer' }}
                >
                    <div className={styles.sectionTitleWithArrow}>
                        <svg 
                            className={`${styles.expandArrow} ${myCalendarsExpanded ? styles.expandArrowOpen : ''}`} 
                            viewBox="0 0 24 24"
                        >
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
                        </svg>
                        <span className={styles.sectionTitle}>My calendars</span>
                    </div>
                </div>
                {myCalendarsExpanded && (
                    <div className={styles.calendarList}>
                        {myCalendars.map(calendar => (
                            <div key={calendar.id} className={styles.calendarItem}>
                                <input
                                    type="checkbox"
                                    checked={calendar.checked}
                                    onChange={() => handleMyCalendarToggle(calendar.id)}
                                    className={styles.calendarCheckbox}
                                    style={{ accentColor: calendar.color }}
                                />
                                <span className={styles.calendarName}>{calendar.name}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className={styles.section}>
                <div 
                    className={styles.sectionHeader}
                    onClick={() => setOtherCalendarsExpanded(!otherCalendarsExpanded)}
                    style={{ cursor: 'pointer' }}
                >
                    <div className={styles.sectionTitleWithArrow}>
                        <svg 
                            className={`${styles.expandArrow} ${otherCalendarsExpanded ? styles.expandArrowOpen : ''}`} 
                            viewBox="0 0 24 24"
                        >
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
                        </svg>
                        <span className={styles.sectionTitle}>Other calendars</span>
                    </div>
                    <button className={styles.addButton}>
                        <svg viewBox="0 0 24 24" className={styles.addIcon}>
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>
                {otherCalendarsExpanded && (
                    <div className={styles.calendarList}>
                        {otherCalendars.map(calendar => (
                            <div key={calendar.id} className={styles.calendarItem}>
                                <input
                                    type="checkbox"
                                    checked={calendar.checked}
                                    onChange={() => handleOtherCalendarToggle(calendar.id)}
                                    className={styles.calendarCheckbox}
                                    style={{ accentColor: calendar.color }}
                                />
                                <span className={styles.calendarName}>{calendar.name}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}


