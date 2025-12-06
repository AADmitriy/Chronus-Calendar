import { useDispatch, useSelector } from "react-redux";
import { toggleSnow } from "../../store/snowSlice";
import styles from "./SnowToggle.module.css";

export default function SnowToggle() {
    const dispatch = useDispatch();
    const snowEnabled = useSelector((state) => state.snow.enabled);

    const handleToggle = () => {
        dispatch(toggleSnow());
    };

    return (
        <button
            onClick={handleToggle}
            className={styles.snowToggle}
            aria-label="Toggle snow"
            title={snowEnabled ? "Turn off snow" : "Turn on snow"}
        >
            <div className={`${styles.toggleTrack} ${snowEnabled ? styles.enabled : styles.disabled}`}>
                <div className={styles.toggleThumb}>
                    {snowEnabled ? (
                        <span className={styles.emoji}>❄️</span>
                    ) : (
                        <svg className={styles.icon} fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                    )}
                </div>
            </div>
        </button>
    );
}

