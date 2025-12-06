import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import styles from "./CalendarEditPopup.module.css";
import CloseIcon from '../../svgs/Close.svg?react';
import DeleteIcon from '../../svgs/Delete.svg?react';
import { getCalendarUsers, unshareCalendar } from "../../apiSevises/calendar";
import { refreshToken } from "../../apiSevises/authorization";
import { updateToken, logout, showLoginModal } from "../../store/authSlice";
import { fetchUserCalendars } from "../../store/calendarSlice";
import { useGlobalModal } from '../GlobalModal/useGlobalModal';

export default function CalendarEditPopup({ calendar, onClose, onSave }) {
    const dispatch = useDispatch();
    const { showModal } = useGlobalModal();
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [color, setColor] = useState("#1a73e8");
    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [usersToDelete, setUsersToDelete] = useState(new Set()); // Track users marked for deletion
    
    // Initialize form with calendar data
    useEffect(() => {
        if (calendar) {
            setName(calendar.name || "");
            setDescription(calendar.description || "");
            setColor(calendar.color || "#1a73e8");
            setUsersToDelete(new Set()); // Reset deletion marks when calendar changes
        }
    }, [calendar]);
    
    const fetchCalendarUsers = async () => {
        if (!calendar?.id) return;
        
        setLoadingUsers(true);
        try {
            let response = await getCalendarUsers(calendar.id, token);
            
            // Handle token refresh if needed
            if (response.status === 403) {
                try {
                    const refreshRes = await refreshToken();
                    dispatch(updateToken({ token: refreshRes.token }));
                    response = await getCalendarUsers(calendar.id, refreshRes.token);
                } catch (error) {
                    console.error("Failed to refresh token:", error);
                    dispatch(logout());
                    dispatch(showLoginModal(true));
                    return;
                }
            }
            
            if (response.success && response.users) {
                // Sort users: owner first, then editors, then readers
                const sortedUsers = [...response.users].sort((a, b) => {
                    const roleOrder = { owner: 0, editor: 1, reader: 2 };
                    return roleOrder[a.role] - roleOrder[b.role];
                });
                setUsers(sortedUsers);
            }
        } catch (error) {
            console.error("Failed to fetch calendar users:", error);
        } finally {
            setLoadingUsers(false);
        }
    };

    // Fetch calendar users when calendar changes
    useEffect(() => {
        fetchCalendarUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [calendar?.id, token]);

    // Auto-refresh users list periodically (every 30 seconds)
    useEffect(() => {
        if (!calendar?.id) return;

        const intervalId = setInterval(() => {
            fetchCalendarUsers();
        }, 30000); // Refresh every 30 seconds

        return () => clearInterval(intervalId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [calendar?.id, token]);
    
    const handleSave = async () => {
        if (!name.trim()) {
            showModal('Validation Error', 'Please enter a calendar name', 'error');
            return;
        }

        // First, save calendar changes (name, description, color)
        await onSave({ name, description, color });

        // Then, if there are users to delete, remove them
        if (usersToDelete.size > 0 && calendar?.id) {
            try {
                // Prepare editors object for unshare API: { "user_id": true }
                const editors = {};
                usersToDelete.forEach(userId => {
                    editors[userId] = true;
                });
                
                let response = await unshareCalendar(calendar.id, editors, token);
                
                // Handle token refresh if needed
                if (response.status === 403) {
                    try {
                        const refreshRes = await refreshToken();
                        dispatch(updateToken({ token: refreshRes.token }));
                        response = await unshareCalendar(calendar.id, editors, refreshRes.token);
                    } catch (error) {
                        console.error("Failed to refresh token:", error);
                        dispatch(logout());
                        dispatch(showLoginModal(true));
                        return;
                    }
                }
                
                if (response.success) {
                    // Check if current user deleted themselves
                    const currentUserId = user?._id || user?.id;
                    const userDeletedSelf = currentUserId && usersToDelete.has(currentUserId);
                    
                    // Clear deletion marks
                    setUsersToDelete(new Set());
                    
                    // Refresh calendar list to update sidebar (in case current user deleted themselves)
                    await dispatch(fetchUserCalendars()).unwrap();
                    
                    // If user deleted themselves, close the popup since they no longer have access
                    if (userDeletedSelf) {
                        onClose();
                        return; // Exit early since user no longer has access
                    }
                } else {
                    showModal('Error', 'Failed to remove some users: ' + (response.message || 'Unknown error'), 'error');
                }
            } catch (error) {
                console.error("Failed to remove users:", error);
                showModal('Error', 'Failed to remove users: ' + (error?.message || 'Unknown error'), 'error');
            }
        }
        
        // Always refresh users list after save to get latest data
        await fetchCalendarUsers();
    };

    const handleMarkForDeletion = (userId) => {
        setUsersToDelete(prev => new Set(prev).add(userId));
    };

    const handleUndoDeletion = (userId) => {
        setUsersToDelete(prev => {
            const newSet = new Set(prev);
            newSet.delete(userId);
            return newSet;
        });
    };
    
    const colorOptions = [
        "#1a73e8", // Blue
        "#0b8043", // Green
        "#d50000", // Red
        "#f4511e", // Orange
        "#e67c73", // Pink
        "#7986cb", // Purple
        "#039be5", // Light Blue
        "#8e24aa", // Dark Purple
        "#33b679", // Teal
    ];
    
    if (!calendar) {
        return null;
    }
    
    return (
        <div className={styles.overlay}>
            <div className={styles.popup}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Edit calendar</h2>
                    <button onClick={onClose} className={styles.closeButton} title="Close">
                        <CloseIcon/>
                    </button>
                </div>
                
                <div className={styles.content}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Calendar name *</label>
                        <input 
                            type="text"
                            className={styles.input}
                            placeholder="e.g. Work, Personal, Family"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            autoFocus
                        />
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Description (optional)</label>
                        <textarea
                            className={styles.textarea}
                            placeholder="Add a description for your calendar..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Color</label>
                        <div className={styles.colorPicker}>
                            {colorOptions.map((colorOption) => (
                                <button
                                    key={colorOption}
                                    className={`${styles.colorOption} ${color === colorOption ? styles.colorOptionActive : ''}`}
                                    style={{ backgroundColor: colorOption }}
                                    onClick={() => setColor(colorOption)}
                                    title={colorOption}
                                />
                            ))}
                        </div>
                    </div>
                    
                    <div className={styles.inputGroup}>
                        <div className={styles.labelContainer}>
                            <label className={styles.label}>People with access</label>
                            {usersToDelete.size > 0 && (
                                <span className={styles.pendingDeletions}>
                                    {usersToDelete.size} marked for removal
                                </span>
                            )}
                        </div>
                        <div className={styles.usersList}>
                            {loadingUsers ? (
                                <div className={styles.loading}>Loading users...</div>
                            ) : users.length > 0 ? (
                                <div className={styles.usersContainer}>
                                    {users.map((user) => {
                                        const userId = user._id || user.id;
                                        const isOwner = user.role === 'owner';
                                        const isMarkedForDeletion = usersToDelete.has(userId);
                                        return (
                                            <div 
                                                key={userId} 
                                                className={`${styles.userItem} ${isMarkedForDeletion ? styles.userItemMarkedForDeletion : ''}`}
                                            >
                                                <div className={styles.userInfo}>
                                                    <span className={styles.userName}>
                                                        {user.full_name || user.email || 'Unknown User'}
                                                    </span>
                                                    <span className={styles.userEmail}>{user.email}</span>
                                                </div>
                                                <div className={styles.userActions}>
                                                    <span className={`${styles.userRole} ${styles[`role${user.role}`]}`}>
                                                        {user.role === 'owner' ? 'Owner' : user.role === 'editor' ? 'Editor' : 'Reader'}
                                                    </span>
                                                    {!isOwner && (
                                                        isMarkedForDeletion ? (
                                                            <button
                                                                className={styles.undoButton}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleUndoDeletion(userId);
                                                                }}
                                                                title="Undo removal"
                                                            >
                                                                Undo
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className={styles.deleteButton}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleMarkForDeletion(userId);
                                                                }}
                                                                title="Mark for removal"
                                                            >
                                                                <DeleteIcon />
                                                            </button>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className={styles.emptyUsers}>No users found</div>
                            )}
                        </div>
                    </div>
                </div>
                
                <div className={styles.footer}>
                    <button className={styles.cancelButton} onClick={onClose}>
                        Cancel
                    </button>
                    <button className={styles.saveButton} onClick={handleSave}>
                        Save changes
                    </button>
                </div>
            </div>
        </div>
    );
}

