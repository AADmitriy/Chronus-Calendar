import styles from "./GuestDataPreview.module.css"
import CloseIcon from "../../svgs/Close.svg?react";


export default function GuestDataPreview({user, onRemove}) {
    return (
        <div className={`${styles.userItem}`}>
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
            <div className={styles.user_buttons}>
                <button onClick={onRemove}>
                    <CloseIcon/>
                </button>
            </div>
        </div>
    )
}