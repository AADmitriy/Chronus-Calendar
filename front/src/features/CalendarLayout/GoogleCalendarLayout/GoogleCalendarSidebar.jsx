import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styles from './GoogleCalendarSidebar.module.css';
import MiniCalendar from '@/components/ui/MiniCalendar';
import CalendarCreationPopup from '@/features/Calendar/CalendarCreationPopup';
import CalendarEditPopup from '@/features/Calendar/CalendarEditPopup';
import ShareCalendarPopup from '@/features/Calendar/ShareCalendarPopup';
import { 
    setCurrentCalendar, toggleCalendarVisibility, createNewCalendar, 
    fetchUserCalendars, removeCalendar, leaveSharedCalendar, 
    updateExistingCalendar 
} from '@/store/calendarSlice';
import { useNavigate } from 'react-router-dom';
import { setCookie, CALENDAR_COOKIE_KEYS } from '@/utils/cookieUtils';
import { useGlobalModal } from '@/components/GlobalModal/useGlobalModal';

export default function GoogleCalendarSidebar({ collapsed, currentDate, onDateSelect, currentView = 'Day' }) {
    const navigate = useNavigate()
    const dispatch = useDispatch();
    const { showModal, showConfirm } = useGlobalModal();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const mainCalendarId = useSelector((state) => state.calendar.mainCalendarId);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);
    const visibleCalendars = useSelector((state) => state.calendar.visibleCalendars);
    const user = useSelector((state) => state.auth.user);
    
    const [myCalendarsExpanded, setMyCalendarsExpanded] = useState(true);
    const [otherCalendarsExpanded, setOtherCalendarsExpanded] = useState(true);
    const [showCreatePopup, setShowCreatePopup] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [shareCalendarId, setShareCalendarId] = useState(null);
    const [editCalendarId, setEditCalendarId] = useState(null);
    const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });
    // const [showCreateEventChoices, setShowCreateEventChoices] = useState(false)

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
        // Save calendarId and current view to cookies
        setCookie(CALENDAR_COOKIE_KEYS.CURRENT_CALENDAR_ID, calendarId);
        setCookie(CALENDAR_COOKIE_KEYS.CURRENT_VIEW, currentView);
    };

    const handleMenuClick = (e, calendarId) => {
        e.stopPropagation();
        
        if (openMenuId === calendarId) {
            setOpenMenuId(null);
            return;
        }
        
        // Calculate position to the right of the sidebar using fixed positioning
        const button = e.currentTarget;
        const buttonRect = button.getBoundingClientRect();
        const sidebar = button.closest(`.${styles.sidebar}`);
        
        if (sidebar) {
            const sidebarRect = sidebar.getBoundingClientRect();
            // Position dropdown to the right of the sidebar, aligned with the button vertically
            // Using fixed positioning relative to viewport
            setMenuPosition({
                top: buttonRect.top,
                left: sidebarRect.right + 8 // 8px gap from sidebar right edge
            });
        }
        
        setOpenMenuId(calendarId);
    };

    const handleShareClick = (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(null);
        setShareCalendarId(calendarId);
    };

    const handleEditClick = (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(null);
        setEditCalendarId(calendarId);
    };

    const handleDeleteClick = async (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(null);
        
        // Prevent deletion of main calendar
        if (calendarId === mainCalendarId) {
            showModal('Error', 'Main calendar cannot be deleted!', 'error');
            return;
        }

        // Confirm deletion
        showConfirm(
            'Delete Calendar',
            'Are you sure you want to delete this calendar? This action cannot be undone.',
            async () => {
                try {
                    await dispatch(removeCalendar(calendarId)).unwrap();
                    // Refetch calendars to update the list
                    await dispatch(fetchUserCalendars()).unwrap();
                    showModal('Success', 'Calendar deleted successfully!', 'success');
                } catch (error) {
                    console.error('[GoogleCalendarSidebar] Failed to delete calendar:', error);
                    const errorMessage = typeof error === 'string' ? error : (error?.message || error || 'Unknown error');
                    showModal('Error', 'Failed to delete calendar: ' + errorMessage, 'error');
                }
            }
        );
    };

    const handleLeaveClick = async (e, calendarId) => {
        e.stopPropagation();
        setOpenMenuId(null);

        // Confirm leaving
        showConfirm(
            'Leave Calendar',
            'Are you sure you want to leave this calendar? You will no longer have access to it.',
            async () => {
                try {
                    console.log('[GoogleCalendarSidebar] Attempting to leave calendar:', calendarId);
                    const result = await dispatch(leaveSharedCalendar(calendarId)).unwrap();
                    console.log('[GoogleCalendarSidebar] Leave calendar result:', result);
                    
                    // Refetch calendars to update the list
                    await dispatch(fetchUserCalendars()).unwrap();
                    showModal('Success', 'Left calendar successfully!', 'success');
                } catch (error) {
                    console.error('[GoogleCalendarSidebar] Failed to leave calendar:', error);
                    const errorMessage = typeof error === 'string' ? error : (error?.message || error || 'Unknown error');
                    showModal('Error', 'Failed to leave calendar: ' + errorMessage, 'error');
                }
            }
        );
    };

    // Helper function to check if user is an editor for a calendar
    const isUserEditor = (calendar) => {
        if (!user || !calendar) return false;
        const userId = user._id || user.id;
        if (!userId) return false;
        
        // If user is the owner, they can edit
        if (calendar.owner_id === userId) return true;
        
        // Check if user is in editors object with value true
        if (calendar.editors && calendar.editors[userId] === true) {
            return true;
        }
        
        return false;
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
                {/* <button className={styles.createButton} onClick={() => setShowCreatePopup(true)}> */}
                <button className={styles.createButton} onClick={() => navigate("/event_create")}>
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
                    <button 
                        className={styles.addButton}
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowCreatePopup(true);
                        }}
                    >
                        <svg viewBox="0 0 24 24" className={styles.addIcon}>
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
                        </svg>
                    </button>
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
                            
                            showModal('Success', 'Calendar created successfully!', 'success');
                        } catch (error) {
                            console.error('[GoogleCalendarSidebar] Failed to create calendar:', error);
                            const errorMessage = typeof error === 'string' ? error : (error?.message || error || 'Unknown error');
                            showModal('Error', 'Failed to create calendar: ' + errorMessage, 'error');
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

            {editCalendarId && (() => {
                const calendar = [...internalCalendars, ...externalCalendars].find(c => c.id === editCalendarId);
                if (!calendar) return null;
                
                return (
                    <CalendarEditPopup
                        calendar={calendar}
                        onClose={() => setEditCalendarId(null)}
                        onSave={async (calendarData) => {
                            try {
                                console.log('[GoogleCalendarSidebar] Updating calendar:', editCalendarId, calendarData);
                                
                                await dispatch(updateExistingCalendar({
                                    calendarId: editCalendarId,
                                    updates: calendarData
                                })).unwrap();
                                
                                console.log('[GoogleCalendarSidebar] Calendar updated successfully');
                                
                                // Refetch calendars to update the list
                                await dispatch(fetchUserCalendars()).unwrap();
                                
                                // Note: User deletions are handled inside CalendarEditPopup's handleSave
                                // This callback only handles calendar metadata updates
                                
                                setEditCalendarId(null);
                                
                                showModal('Success', 'Calendar updated successfully!', 'success');
                            } catch (error) {
                                console.error('[GoogleCalendarSidebar] Failed to update calendar:', error);
                                const errorMessage = typeof error === 'string' ? error : (error?.message || error || 'Unknown error');
                                showModal('Error', 'Failed to update calendar: ' + errorMessage, 'error');
                            }
                        }}
                    />
                );
            })()}

            {openMenuId && (() => {
                const calendar = [...internalCalendars, ...externalCalendars].find(c => c.id === openMenuId);
                if (!calendar) return null;
                
                const isExternal = externalCalendars.some(c => c.id === calendar.id);
                const canEdit = isUserEditor(calendar);
                
                return (
                    <div 
                        className={styles.menuDropdown}
                        style={{
                            top: `${menuPosition.top}px`,
                            left: `${menuPosition.left}px`
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {isExternal ? (
                            // Shared calendar menu - Edit (if editor), Share with (if editor), and Leave options
                            <>
                                {canEdit && (
                                    <>
                                        <button
                                            className={styles.menuItem}
                                            onClick={(e) => handleEditClick(e, calendar.id)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            className={styles.menuItem}
                                            onClick={(e) => handleShareClick(e, calendar.id)}
                                        >
                                            Share with
                                        </button>
                                    </>
                                )}
                                <button
                                    className={styles.menuItem}
                                    onClick={(e) => handleLeaveClick(e, calendar.id)}
                                    style={{ color: '#d32f2f' }}
                                >
                                    Leave
                                </button>
                            </>
                        ) : (
                            // Own calendar menu - Edit, Share and Delete options
                            <>
                                <button
                                    className={styles.menuItem}
                                    onClick={(e) => handleEditClick(e, calendar.id)}
                                >
                                    Edit
                                </button>
                                <button
                                    className={styles.menuItem}
                                    onClick={(e) => handleShareClick(e, calendar.id)}
                                >
                                    Share with
                                </button>
                                {calendar.id !== mainCalendarId && (
                                    <button
                                        className={styles.menuItem}
                                        onClick={(e) => handleDeleteClick(e, calendar.id)}
                                        style={{ color: '#d32f2f' }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                );
            })()}
        </aside>
    );
}


