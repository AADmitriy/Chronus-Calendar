import styles from './GoogleCalendarTopBar.module.css';

export default function GoogleCalendarTopBar({
    currentDate,
    view,
    setView,
    isViewDropdownOpen,
    setIsViewDropdownOpen,
    onPreviousDay,
    onNextDay,
    onToday,
    onToggleSidebar
}) {
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const getDateDisplay = () => {
        if (view === 'Year') {
            return currentDate.getFullYear().toString();
        }
        return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    };

    const currentMonthYear = getDateDisplay();

    const views = ['Day', 'Week', 'Month', 'Year'];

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
                <div className={styles.viewSelector}>
                    <button 
                        className={styles.viewButton}
                        onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
                    >
                        {view}
                        <svg className={styles.dropdownIcon} viewBox="0 0 24 24">
                            <path d="M7 10l5 5 5-5z" fill="currentColor"/>
                        </svg>
                    </button>
                    {isViewDropdownOpen && (
                        <div className={styles.viewDropdown}>
                            {views.map((v) => (
                                <div
                                    key={v}
                                    className={`${styles.viewOption} ${v === view ? styles.viewOptionActive : ''}`}
                                    onClick={() => {
                                        setView(v);
                                        setIsViewDropdownOpen(false);
                                    }}
                                >
                                    {v}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}


