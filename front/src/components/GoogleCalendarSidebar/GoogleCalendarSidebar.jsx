import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from './GoogleCalendarSidebar.module.css';
import MiniCalendar from '../MiniCalendar/MiniCalendar';
import CalendarCreationPopup from '../CalendarCreationPopup/CalendarCreationPopup';
import ShareCalendarPopup from '../ShareCalendarPopup/ShareCalendarPopup';
import { setCurrentCalendar, toggleCalendarVisibility, createNewCalendar, fetchUserCalendars } from '../../store/calendarSlice';

export default function GoogleCalendarSidebar({ collapsed, currentDate, onDateSelect }) {
    const dispatch = useDispatch();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const mainCalendarId = useSelector((state) => state.calendar.mainCalendarId);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    
    const [myCalendarsExpanded, setMyCalendarsExpanded] = useState(true);
    const [otherCalendarsExpanded, setOtherCalendarsExpanded] = useState(true);
    const [showCreatePopup, setShowCreatePopup] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [shareCalendarId, setShareCalendarId] = useState(null);

    useEffect(() => {
        console.log('[GoogleCalendarSidebar] Calendars loaded:', {
            mainCalendarId,
            internalCalendars,
            externalCalendars,
            currentCalendarId,
        });
    }, [mainCalendarId, internalCalendars, externalCalendars, currentCalendarId]);

    const handleCalendarClick = (calendarId) => {
        // Click on row selects that calendar
        dispatch(setCurrentCalendar(calendarId));
    };

    const handleMenuClick = (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(openMenuId === calendarId ? null : calendarId);
    };

    const handleShareClick = (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(null);
        setShareCalendarId(calendarId);
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = () => {
            setOpenMenuId(null);
        };
        if (openMenuId) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [openMenuId]);

    if (collapsed) {
        return null;
    }

    return (
        <aside className={styles.sidebar}>
            <div className={styles.createButtonContainer}>
                <button className={styles.createButton} onClick={() => setShowCreatePopup(true)}>
                    <svg className={styles.plusIcon} viewBox="0 0 36 36">
                        <path fill="#34A853" d="M16 16v14h4V20z"></path>
                        <path fill="#4285F4" d="M30 16H20l-4 4h14z"></path>
                        <path fill="#FBBC04" d="M6 16v4h10l4-4z"></path>
                        <path fill="#EA4335" d="M20 16V6h-4v14z"></path>
                        <path fill="none" d="M0 0h36v36H0z"></path>
                    </svg>
                    <span>Create</span>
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
                        {internalCalendars.length > 0 ? (
                            internalCalendars.map(calendar => {
                                const isActive = currentCalendarId === calendar.id;
                                const isVisible = visibleCalendars[calendar.id] !== false; // Default to true
                                return (
                                    <div 
                                        key={calendar.id} 
                                        className={`${styles.calendarItem} ${isActive ? styles.calendarItemActive : ''}`}
                                        onClick={() => handleCalendarClick(calendar.id)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isVisible}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                // Toggle visibility of this calendar
                                                dispatch(toggleCalendarVisibility(calendar.id));
                                            }}
                                            className={styles.calendarCheckbox}
                                            style={{ accentColor: calendar.color || '#1a73e8' }}
                                        />
                                        <span className={styles.calendarName}>
                                            {calendar.name || 'Untitled Calendar'}
                                            {calendar.id === mainCalendarId && ' (Main)'}
                                        </span>
                                        <div className={styles.menuContainer}>
                                            <button
                                                className={styles.menuButton}
                                                onClick={(e) => handleMenuClick(e, calendar.id)}
                                                onMouseDown={(e) => e.stopPropagation()}
                                            >
                                                <svg className={styles.menuIcon} viewBox="0 0 24 24">
                                                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                                                </svg>
                                            </button>
                                            {openMenuId === calendar.id && (
                                                <div className={styles.menuDropdown}>
                                                    <button
                                                        className={styles.menuItem}
                                                        onClick={(e) => handleShareClick(e, calendar.id)}
                                                    >
                                                        Share with
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className={styles.emptyMessage}>
                                No calendars yet. Click Create to add one.
                            </div>
                        )}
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
                        <span className={styles.sectionTitle}>Shared with me</span>
                    </div>
                    <button className={styles.addButton}>
                        <svg viewBox="0 0 24 24" className={styles.addIcon}>
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>
                {otherCalendarsExpanded && (
                    <div className={styles.calendarList}>
                        {externalCalendars.length > 0 ? (
                            externalCalendars.map(calendar => {
                                const isActive = currentCalendarId === calendar.id;
                                const isVisible = visibleCalendars[calendar.id] !== false; // Default to true
                                return (
                                    <div 
                                        key={calendar.id} 
                                        className={`${styles.calendarItem} ${isActive ? styles.calendarItemActive : ''}`}
                                        onClick={() => handleCalendarClick(calendar.id)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isVisible}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                // Toggle visibility of this calendar
                                                dispatch(toggleCalendarVisibility(calendar.id));
                                            }}
                                            className={styles.calendarCheckbox}
                                            style={{ accentColor: calendar.color || '#039be5' }}
                                        />
                                        <span className={styles.calendarName}>
                                            {calendar.name || 'Untitled Calendar'}
                                        </span>
                                        <div className={styles.menuContainer}>
                                            <button
                                                className={styles.menuButton}
                                                onClick={(e) => handleMenuClick(e, calendar.id)}
                                                onMouseDown={(e) => e.stopPropagation()}
                                            >
                                                <svg className={styles.menuIcon} viewBox="0 0 24 24">
                                                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" fill="currentColor"/>
                                                </svg>
                                            </button>
                                            {openMenuId === calendar.id && (
                                                <div className={styles.menuDropdown}>
                                                    <button
                                                        className={styles.menuItem}
                                                        onClick={(e) => handleShareClick(e, calendar.id)}
                                                    >
                                                        Share with
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className={styles.emptyMessage}>
                                No shared calendars
                            </div>
                        )}
                    </div>
                )}
            </div>
            
            {showCreatePopup && (
                <CalendarCreationPopup
                    onClose={() => setShowCreatePopup(false)}
                    onSave={async (calendarData) => {
                        try {
                            console.log('[GoogleCalendarSidebar] Creating calendar:', calendarData);
                            
                            await dispatch(createNewCalendar(calendarData)).unwrap();
                            
                            console.log('[GoogleCalendarSidebar] Calendar created successfully');
                            
                            // Refetch calendars to update the list
                            await dispatch(fetchUserCalendars()).unwrap();
                            
                            setShowCreatePopup(false);
                            
                            alert('Calendar created successfully!');
                        } catch (error) {
                            console.error('[GoogleCalendarSidebar] Failed to create calendar:', error);
                            alert('Failed to create calendar: ' + (error || 'Unknown error'));
                        }
                    }}
                />
            )}

            {shareCalendarId && (
                <ShareCalendarPopup
                    calendarId={shareCalendarId}
                    onClose={() => setShareCalendarId(null)}
                />
            )}
        </aside>
    );
}


