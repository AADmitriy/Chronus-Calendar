import {useRef, useState, useEffect} from "react";
import {createPortal} from "react-dom";
import {useDispatch, useSelector} from "react-redux";
import {uploadAvatar} from "../../apiSevises/users.js";
import {updateShowAvaPopup} from "../../store/userSlice.js";
import styles from "./FilePicker.module.css";

export default function ProfilePhoto({currentPhoto, onUpload, onClose}) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [previousAvatar, setPreviousAvatar] = useState(null);
    const inputRef = useRef(null);
    const dispatch = useDispatch();
    const currentAvatar = useSelector(state => state.auth.user?.avatar);

    // Track avatar changes to detect successful upload
    useEffect(() => {
        if (isUploading && previousAvatar !== null && currentAvatar !== previousAvatar) {
            // Avatar has changed, upload was successful
            setIsUploading(false);
            setSelectedFile(null);
            setPreviousAvatar(null);
            dispatch(updateShowAvaPopup(false));
            if (onUpload) onUpload();
        }
    }, [currentAvatar, previousAvatar, isUploading, dispatch, onUpload]);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleButtonClick = () => {
        inputRef.current.click();
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        setIsUploading(true);
        // Store current avatar to detect when it changes
        setPreviousAvatar(currentAvatar);
        const formData = new FormData();
        formData.append("file", selectedFile);

        dispatch(uploadAvatar(
            formData,
            "avatar/uploadSuccess",
            "avatar/uploadError"
        ));
    };

    return createPortal(
        <div className={styles.popupOverlay} onClick={onClose}>
            <div className={styles.popupContent} onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className={styles.closeButton} aria-label="Close">
                    <span className={styles.closeIcon}></span>
                </button>
                
                <h3 className={styles.popupTitle}>Change Profile Picture</h3>
                
                <img
                    src={selectedFile ? URL.createObjectURL(selectedFile) : currentPhoto}
                    alt="Avatar Preview"
                    className={styles.avatarPreview}
                />
                
                <div className={styles.popupActions}>
                    <button onClick={handleButtonClick} className={styles.actionButton}>
                        Choose Photo
                    </button>
                    {selectedFile && (
                        <button 
                            onClick={handleUpload} 
                            className={`${styles.actionButton} ${styles.uploadButton}`}
                            disabled={isUploading}
                        >
                            {isUploading ? "Uploading..." : "Upload"}
                        </button>
                    )}
                </div>
                
                {selectedFile && (
                    <div className={styles.fileInfo}>
                        Selected file: 
                        <span className={styles.fileName}>{selectedFile.name}</span>
                    </div>
                )}
                
                <input
                    type="file"
                    accept="image/*"
                    ref={inputRef}
                    style={{display: "none"}}
                    onChange={handleFileChange}
                />
            </div>
        </div>,
        document.getElementById("modal")
    );
}

