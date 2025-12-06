import styles from "./TimeLabels.module.css"
import { formatHourLabel } from "../../utils/time_functions"




/**
 * TimeLabels component - displays time labels with dynamic GMT offset.
 * 
 * Timezone handling:
 * - Uses getTimezoneOffset() to dynamically detect user's timezone
 * - NOT hardcoded - automatically shows correct GMT offset (e.g., GMT+2, GMT-5)
 * - Works correctly for users in different regions
 */
export default function TimeLabels({date=new Date(), offset=0}) {
    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    // Dynamically get timezone offset (NOT hardcoded)
    // Returns offset in minutes (negative for GMT+, positive for GMT-)
    const offsetInMinutes = date.getTimezoneOffset();
    const offsetInHours = offsetInMinutes / 60

    return (
        <div className={styles.time_labels_wrapper}>
            <div className={styles.time_column}>
                <div className={styles.timezone}
                     style={{height: 48 + 8 + offset}}>
                    {/* Display GMT offset dynamically based on user's timezone */}
                    <span>GMT {offsetInHours > 0 ? "" : "+"}{offsetInHours * -1}</span>
                </div>
                {hours.map((h) => (
                    <div key={`time_label_${h}`} className={styles.time_label}>
                        <span>{formatHourLabel(h)}</span>
                    </div>
                ))}
            </div>
            <div className={styles.separator}></div> 
        </div>
    )
}