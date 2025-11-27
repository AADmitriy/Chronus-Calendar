import { useState } from "react";
import styles from "./SlideMenu.module.css";
import Button from "../Button/Button.jsx";
import AuthorizedButton from "../Button/AuthorizedButton.jsx";

export default function SlideMenu({ navigate }) {
    const [open, setOpen] = useState(false);

    return (
        <div className={styles.container}>
            {/* Menu button - only visible on mobile */}
            <button 
                className={`${styles.menuButton} md:hidden`} 
                onClick={() => setOpen(!open)}
            >
                Menu
            </button>

            {/* Desktop menu - visible on wide screens */}
            <div className={`hidden md:flex md:flex-row md:gap-3 md:items-center ${styles.desktopMenu}`}>
                <Button onChange={() => navigate("/")}>🏠 Home</Button>
                <Button onChange={() => navigate("/search")}>Search</Button>
                <AuthorizedButton onChange={() => navigate("/calendar")}>Calendar</AuthorizedButton>
                <AuthorizedButton onChange={() => navigate("/profile")}>Profile</AuthorizedButton>
            </div>

            {/* Mobile slide panel - only visible on mobile */}
            <div className={`md:hidden ${styles.slidePanel} ${open ? styles.open : ""}`}>
                <Button onChange={() => navigate("/")}>🏠 Home</Button>
                <Button onChange={() => navigate("/search")}>Search</Button>
                <AuthorizedButton onChange={() => navigate("/calendar")}>Calendar</AuthorizedButton>
                <AuthorizedButton onChange={() => navigate("/profile")}>Profile</AuthorizedButton>
            </div>
        </div>
    );
}