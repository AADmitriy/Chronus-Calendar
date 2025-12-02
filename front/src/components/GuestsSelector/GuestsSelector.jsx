import styles from "./GuestsSelector.module.css"

import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from "react-redux";

import { refreshToken } from "../../apiSevises/authorization.js";
import { updateToken, logout, showLoginModal } from "../../store/authSlice.js";


export default function GuestsSelector({onGuestSelected, selectedGuests=[]}) {
    const dispatch = useDispatch();
    const token = useSelector((state) => state.auth.token);
    const [searchQuery, setSearchQuery] = useState("")
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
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

                            const ids2 = new Set(selectedGuests.map(u => u._id));
                            const result = data.users.filter((u) => !ids2.has(u._id));
                            setUsers(result || []);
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

                    const ids2 = new Set(selectedGuests.map(u => u._id));
                    const result = data.users.filter((u) => !ids2.has(u._id));
                    setUsers(result || []);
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


    return (
        <div className={styles.guests_selector_wrapper}>
            <div className={styles.guests_list_input_wrapper}>
                <input placeholder="Add guests"
                       value={searchQuery}
                       onChange={(e) => setSearchQuery(e.target.value)}/>
                {(users.length !== 0 && !loading && !error) ?
                <div className={styles.search_results}>
                    {users.map((user) => {
                        return (
                        <div className={`${styles.userItem}`}
                             onClick={(e) => {
                                    setSearchQuery("");
                                    setUsers([])
                                    onGuestSelected(user);
                             }}>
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
                    </div>
                    )})
                    }
                        
                </div>
                : ""}
                {(users.length === 0 && !loading && !error && searchQuery !== "") ?
                <div className={styles.search_results}>
                    <div className={styles.no_results_label}>
                        No results
                    </div>
                </div>
                : ""}
            </div>
        </div>
    )
}