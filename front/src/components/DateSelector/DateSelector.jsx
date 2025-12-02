import styles from './DateSelector.module.css'
import MiniCalendar from '../MiniCalendar/MiniCalendar'

import {
    beautify_date,
    beautify_date_short
} from '../../utils/time_functions'

export default function DateSelector({
    selectedDate, onButtonClick, onDateSelected, 
    optionsOpen, setOptionsOpen, short_form=false}) {

    const handleButtonClick = () => {
        setOptionsOpen(o => !o)
        onButtonClick()
    }

    const handleDateSelected = (date) => {
        onDateSelected(date)
        setOptionsOpen(false)
    }


    return (
        <div className={`${styles.date_selector} 
                         ${optionsOpen ? styles.date_selector_focus : ""}
                         ${short_form ? styles.short_form : ""}`}>
            <button onClick={handleButtonClick}>
                {short_form ?  beautify_date_short(selectedDate) : beautify_date(selectedDate)}
            </button>

            {optionsOpen && (
                <div className={styles.date_options}>
                    <MiniCalendar 
                      currentDate={selectedDate}
                      onDateSelect={(date) => handleDateSelected(date)}
                    />
                </div>
            )}
        </div>
    )
}