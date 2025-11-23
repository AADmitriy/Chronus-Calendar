import {login} from "../../apiSevises/authorization.js";
import {useState} from "react";
import {useDispatch} from "react-redux";
import {loginSuccess} from "../../store/authSlice.js";
import {createPortal} from "react-dom";
import {useNavigate} from "react-router-dom";
import styles from "./AuthorizationPopup.module.css";

export default function AuthorizationPopup({onClose}) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const data = await login(username, password);
            console.log('[AuthorizationPopup] Login response:', data);
            if (data.success) {
                console.log('[AuthorizationPopup] Login successful, token:', data.token ? 'present' : 'missing');
                dispatch(loginSuccess(data));
                // Verify token was stored
                setTimeout(() => {
                    const storedToken = sessionStorage.getItem("accessToken");
                    console.log('[AuthorizationPopup] Token stored in sessionStorage:', storedToken ? 'YES' : 'NO');
                    if (storedToken) {
                        console.log('[AuthorizationPopup] Token value:', storedToken.substring(0, 20) + '...');
                    }
                }, 100);
                onClose();
            } else {
                setError(data?.message || "Invalid login or password");
                // Fix: loginSuccess expects an object, not two nulls
                dispatch(loginSuccess({ user: null, token: null }));
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return createPortal(
        <div className={styles.overlay}>
            <div className={styles.popupContainer} onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className={styles.closeButton}>x</button>
                <h2>Authorization</h2>
                <form onSubmit={handleLogin} className={styles.form}>
                    <label>
                        Login:
                        <input
                            className={styles.input}
                            type="text"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                        />
                    </label>
                    <label>
                        Password:
                        <input
                            className={styles.input}
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />
                    </label>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <button type="submit" className={styles.submitButton}>
                            Welcome on the dark side)
                        </button>
                        <button type="button" className={styles.runAwayButton} disabled>
                            Run away
                        </button>
                    </div>
                    {error && <p className={styles.error}>{error}</p>}
                    <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                        <a 
                            href="/password-recovery" 
                            onClick={(e) => {
                                e.preventDefault();
                                onClose();
                                navigate("/password-recovery");
                            }}
                            style={{ 
                                color: '#4a9eff', 
                                textDecoration: 'none',
                                fontSize: '0.9rem',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                            onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                        >
                            Forgot Password?
                        </a>
                    </div>
                </form>

            </div>
        </div>,
        document.getElementById("modal")
    );
}
