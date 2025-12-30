import styles from "./LabeledCheckbox.module.css"

export default function LabeledCheckbox({isChecked, onDaylongChecked, label}) {
    return (
        <label className={styles.daylong_option}>
            <div className={styles.daylong_checkbox}>
                <input type="checkbox"
                        checked={isChecked}
                        onChange={onDaylongChecked}/>
            </div>
            <span>{label}</span>
        </label>
    )
}