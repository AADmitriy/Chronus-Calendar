import { useState } from 'react';
import styles from './GoogleCalendarTopBar.module.css';

export default function GoogleCalendarTopBar({
    currentDate,
    view,
    setView,
    onPreviousDay,
    onNextDay,
    onToday,
    onToggleSidebar
}) {
    const [showViewDropdown, setShowViewDropdown] = useState(false);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const currentMonthYear = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

    const views = ['Day', 'Week', 'Month', 'Year', 'Schedule', '4 days'];

    return (
        <header className={styles.topBar}>
            <div className={styles.leftSection}>
                <button className={styles.iconButton} onClick={onToggleSidebar} title="Main menu">
                    <svg className={styles.icon} viewBox="0 0 24 24">
                        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" fill="currentColor"/>
                    </svg>
                </button>

                <div className={styles.logoSection}>
                    <div className={styles.logoIcon}>
                        <svg viewBox="0 0 24 24" className={styles.calendarLogo}>
                            <rect x="3" y="3" width="18" height="18" rx="2" fill="#1a73e8"/>
                            <rect x="3" y="3" width="18" height="6" fill="#ea4335"/>
                            <text x="12" y="18" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">31</text>
                        </svg>
                    </div>
                    <span className={styles.logoText}>Calendar</span>
                </div>

                <button className={styles.todayButton} onClick={onToday}>
                    Today
                </button>

                <div className={styles.navigation}>
                    <button className={styles.navButton} onClick={onPreviousDay} title="Previous">
                        <svg className={styles.icon} viewBox="0 0 24 24">
                            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" fill="currentColor"/>
                        </svg>
                    </button>
                    <button className={styles.navButton} onClick={onNextDay} title="Next">
                        <svg className={styles.icon} viewBox="0 0 24 24">
                            <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>

                <h1 className={styles.dateDisplay}>{currentMonthYear}</h1>
            </div>

            <div className={styles.rightSection}>
                <button className={styles.iconButton} title="Search">
                    <svg className={styles.icon} viewBox="0 0 24 24">
                        <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
                    </svg>
                </button>

                <button className={styles.iconButton} title="Support">
                    <svg className={styles.icon} viewBox="0 0 24 24">
                        <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" fill="currentColor"/>
                    </svg>
                </button>

                <button className={styles.iconButton} title="Settings">
                    <svg className={styles.icon} viewBox="0 0 24 24">
                        <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" fill="currentColor"/>
                    </svg>
                </button>

                <div className={styles.viewSelector}>
                    <button 
                        className={styles.viewButton}
                        onClick={() => setShowViewDropdown(!showViewDropdown)}
                    >
                        {view}
                        <svg className={styles.dropdownIcon} viewBox="0 0 24 24">
                            <path d="M7 10l5 5 5-5z" fill="currentColor"/>
                        </svg>
                    </button>
                    {showViewDropdown && (
                        <div className={styles.viewDropdown}>
                            {views.map((v) => (
                                <div
                                    key={v}
                                    className={`${styles.viewOption} ${v === view ? styles.viewOptionActive : ''}`}
                                    onClick={() => {
                                        setView(v);
                                        setShowViewDropdown(false);
                                    }}
                                >
                                    {v}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button className={styles.iconButton} title="Google apps">
                    <svg className={styles.icon} viewBox="0 0 24 24">
                        <path d="M6 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6-8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6-8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                    </svg>
                </button>

                <button className={styles.profileButton} title="Google Account">
                    <div className={styles.profileIcon}>A</div>
                </button>
            </div>
        </header>
    );
}


