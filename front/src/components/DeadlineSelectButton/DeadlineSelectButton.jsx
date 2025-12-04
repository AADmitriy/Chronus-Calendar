import styles from "./DeadlineSelectButton.module.css"
import CloseIcon from "../../svgs/Close.svg?react"
import { useState } from "react"
import DateSelector from "../DateSelector/DateSelector"

export default function DeadlineSelectButton({onDeadlineChange, currentDate=new Date()}) {
    const tomorrow_date = new Date()
    tomorrow_date.setDate(currentDate.getDate() + 1);

    const [deadlineShown, setDeadlineShown] = useState(false)
    const [deadline, setDeadline] = useState(tomorrow_date)
    const [deadlineSelectOpen, setDeadlineSelectOpen] = useState(false)
    

    function handleRemoveDeadline() {
        setDeadline(null)
        setDeadlineShown(false)
        onDeadlineChange(null)
    }

    function handleCreateDeadline() {
        setDeadline(tomorrow_date)
        setDeadlineShown(true)
        onDeadlineChange(tomorrow_date)
    }

    function handleDeadlineChange(new_deadline) {
        setDeadline(new_deadline)
        onDeadlineChange(new_deadline)
    }
    return (
        <div className={styles.deadline_wrapper}>
            {deadlineShown ?
            <div className={styles.deadline_input}>
                <div className={styles.deadline_header}>
                    Deadline
                </div>
                <DateSelector
                    selectedDate={deadline}
                    onButtonClick={() => {}}
                    onDateSelected={handleDeadlineChange}
                    optionsOpen={deadlineSelectOpen}
                    setOptionsOpen={setDeadlineSelectOpen}
                    short_form={true}
                />
                <div className={styles.deadline_input_close}>
                <button onClick={handleRemoveDeadline}><CloseIcon/></button>
                </div>
            </div>
            :
            <div className={styles.show_deadline_wrapper}>
                <button onClick={handleCreateDeadline}>Add deadline</button>
            </div>
            }
        </div>
    )
}