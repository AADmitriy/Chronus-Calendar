import styles from "../../styles/TimeLabels.module.css"

function formatHourLabel(h) {
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${hour12}${ampm}`;
}


export default function TimeLabels({date=new Date()}) {
    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    const offsetInMinutes = date.getTimezoneOffset();
    const offsetInHours = offsetInMinutes / 60

    return (
        <div className={styles.time_labels_wrapper}>
            <div className={styles.time_column}>
                <div className={styles.timezone}>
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