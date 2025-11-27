import styles from "./DaylongCheckbox.module.css"

export default function DaylongCheckbox({isChecked, onDaylongChecked}) {
    return (
        <label className={styles.daylong_option}>
            <div className={styles.daylong_checkbox}>
                <input type="checkbox"
                        checked={isChecked}
                        onChange={onDaylongChecked}/>
            </div>
            <span>Daylong</span>
        </label>
    )
}