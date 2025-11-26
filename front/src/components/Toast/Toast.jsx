import { useEffect, useState } from "react";
import styles from "./Toast.module.css";

export default function Toast({ message, show, onClose }) {
  const [visible, setVisible] = useState(show);

  useEffect(() => {
    if (show) {
      setVisible(true);

      const timer = setTimeout(() => {
        setVisible(false);
        onClose?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <div className={`${styles.toast} ${visible ? styles.show : ""}`}>
      {message}
    </div>
  );
}
