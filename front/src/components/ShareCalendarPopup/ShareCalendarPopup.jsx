import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import styles from "./ShareCalendarPopup.module.css";
import CloseIcon from '../../svgs/Close.svg?react';
import { refreshToken } from "../../apiSevises/authorization.js";
import { updateToken, logout, showLoginModal } from "../../store/authSlice.js";
import { shareCalendar } from "../../apiSevises/calendar.js";
import { fetchUserCalendars } from "../../store/calendarSlice.js";

export default function ShareCalendarPopup({ calendarId, onClose }) {
    const dispatch = useDispatch();
    const token = useSelector((state) => state.auth.token);
    const [searchQuery, setSearchQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [sharingUserId, setSharingUserId] = useState(null);
    const [sharePermission, setSharePermission] = useState(true); // true = editor, false = reader
    const [successMessage, setSuccessMessage] = useState(null);
    const searchTimeoutRef = useRef(null);

    useEffect(() => {
        // Debounce search - wait 300ms after user stops typing
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (searchQuery.trim().length < 1) {
            setUsers([]);
            setError(null);
            return;
        }

        setLoading(true);
        setError(null);

        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const response = await fetch(`/api/users?mail=${encodeURIComponent(searchQuery)}`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                    },
                });

                if (response.status === 403) {
                    // Token expired, try to refresh
                    try {
                        const refreshData = await refreshToken();
                        dispatch(updateToken({ token: refreshData.token }));
                        // Retry with new token
                        const retryResponse = await fetch(`/api/users?mail=${encodeURIComponent(searchQuery)}`, {
                            method: "GET",
                            headers: {
                                "Authorization": `Bearer ${refreshData.token}`,
                            },
                        });
                        if (retryResponse.ok) {
                            const data = await retryResponse.json();
                            setUsers(data.users || []);
                        } else {
                            setError("Failed to search users");
                            setUsers([]);
                        }
                    } catch (refreshError) {
                        console.error("Failed to refresh token:", refreshError);
                        dispatch(logout());
                        dispatch(showLoginModal(true));
                        setError("Authentication required. Please log in again.");
                        setUsers([]);
                    }
                } else if (response.ok) {
                    const data = await response.json();
                    setUsers(data.users || []);
                } else {
                    const errorData = await response.json().catch(() => ({ message: "Failed to search users" }));
                    setError(errorData.message || "Failed to search users");
                    setUsers([]);
                }
            } catch (err) {
                console.error("Error searching users:", err);
                setError("An error occurred while searching");
                setUsers([]);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, [searchQuery, token, dispatch]);

    const handleUserSelect = (user) => {
        // Show permission selector
        setSharingUserId(user._id);
        setSharePermission(true); // Default to editor
    };

    const performShare = async (userId, isEditor) => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            let currentToken = token;
            
            // Prepare editors object: { "user_id": true|false }
            const editors = {
                [userId]: isEditor
            };

            let response = await shareCalendar(calendarId, editors, currentToken);

            // Handle token refresh if needed
            if (response.status === 403) {
                try {
                    const refreshData = await refreshToken();
                    dispatch(updateToken({ token: refreshData.token }));
                    currentToken = refreshData.token;
                    response = await shareCalendar(calendarId, editors, currentToken);
                } catch (refreshError) {
                    console.error("Failed to refresh token:", refreshError);
                    dispatch(logout());
                    dispatch(showLoginModal(true));
                    setError("Authentication required. Please log in again.");
                    setLoading(false);
                    setSharingUserId(null);
                    return;
                }
            }

            if (response.success) {
                setSuccessMessage(`Calendar shared with ${users.find(u => u._id === userId)?.full_name || users.find(u => u._id === userId)?.email || 'user'} as ${isEditor ? 'editor' : 'reader'}`);
                
                // Refresh calendar list
                try {
                    await dispatch(fetchUserCalendars()).unwrap();
                } catch (fetchError) {
                    console.error("Failed to refresh calendars:", fetchError);
                }

                // Reset state after a delay
                setTimeout(() => {
                    setSharingUserId(null);
                    setSuccessMessage(null);
                    // Optionally close popup after successful share
                    // onClose();
                }, 2000);
            } else {
                setError(response.message || "Failed to share calendar");
                setSharingUserId(null);
            }
        } catch (err) {
            console.error("Error sharing calendar:", err);
            setError("An error occurred while sharing the calendar");
            setSharingUserId(null);
        } finally {
            setLoading(false);
        }
    };

    const handlePermissionChange = (isEditor) => {
        setSharePermission(isEditor);
        if (sharingUserId) {
            performShare(sharingUserId, isEditor);
        }
    };

    const cancelSharing = () => {
        setSharingUserId(null);
        setError(null);
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h2 className={styles.title}>Share calendar</h2>
                    <button onClick={onClose} className={styles.closeButton} title="Close">
                        <CloseIcon/>
                    </button>
                </div>
                
                <div className={styles.content}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Find people</label>
                        <div className={styles.searchContainer}>
                            <svg className={styles.searchIcon} viewBox="0 0 24 24">
                                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
                            </svg>
                            <input 
                                type="text"
                                className={styles.input}
                                placeholder="Enter email address"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                            />
                            {loading && (
                                <div className={styles.loadingSpinner}></div>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className={styles.errorMessage}>
                            {error}
                        </div>
                    )}

                    {successMessage && (
                        <div className={styles.successMessage}>
                            {successMessage}
                        </div>
                    )}

                    {searchQuery.trim().length >= 1 && !loading && users.length === 0 && !error && (
                        <div className={styles.emptyMessage}>
                            No users found
                        </div>
                    )}

                    {users.length > 0 && (
                        <div className={styles.usersList}>
                            {users.map((user) => {
                                const isSelected = sharingUserId === user._id;
                                return (
                                    <div key={user._id}>
                                        <div 
                                            className={`${styles.userItem} ${isSelected ? styles.userItemSelected : ''}`}
                                            onClick={(e) => {
                                                if (!isSelected) {
                                                    handleUserSelect(user);
                                                }
                                            }}
                                        >
                                            <div className={styles.userAvatar}>
                                                {user.avatar ? (
                                                    <img 
                                                        src={`/api/upload/${user.avatar}`} 
                                                        alt={user.full_name || user.email}
                                                        className={styles.avatarImage}
                                                    />
                                                ) : (
                                                    <div className={styles.avatarPlaceholder}>
                                                        {(user.full_name || user.email || "U").charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                            </div>
                                            <div className={styles.userInfo}>
                                                <div className={styles.userName}>
                                                    {user.full_name || "No name"}
                                                </div>
                                                <div className={styles.userEmail}>
                                                    {user.email}
                                                </div>
                                            </div>
                                            {isSelected && (
                                                <div className={styles.permissionSelector}>
                                                    <button
                                                        className={`${styles.permissionButton} ${sharePermission ? styles.permissionButtonActive : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handlePermissionChange(true);
                                                        }}
                                                        disabled={loading}
                                                    >
                                                        Editor
                                                    </button>
                                                    <button
                                                        className={`${styles.permissionButton} ${!sharePermission ? styles.permissionButtonActive : ''}`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handlePermissionChange(false);
                                                        }}
                                                        disabled={loading}
                                                    >
                                                        Reader
                                                    </button>
                                                    <button
                                                        className={styles.cancelButtonSmall}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            cancelSharing();
                                                        }}
                                                        disabled={loading}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                
                <div className={styles.footer}>
                    <button className={styles.cancelButton} onClick={onClose}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}

