import styles from './DateSelector.module.css'
import MiniCalendar from '../MiniCalendar/MiniCalendar'

import { beautify_date } from '../../utils/time_functions'

export default function DateSelector({
    selectedDate, onButtonClick, onDateSelected, 
    optionsOpen, setOptionsOpen}) {

    const handleButtonClick = () => {
        setOptionsOpen(o => !o)
        onButtonClick()
    }

    const handleDateSelected = (date) => {
        onDateSelected(date)
        setOptionsOpen(false)
    }


    return (
        <div className={`${styles.date_selector} ${optionsOpen ? styles.date_selector_focus : ""}`}>
            <button onClick={handleButtonClick}>
                {beautify_date(selectedDate)}
            </button>

            {optionsOpen && (
                <div className={styles.date_options}>
                    <MiniCalendar 
                      currentDate={selectedDate}
                      onDateSelect={(date) => handleDateSelected(date)}
                    />
                    {/* {get_end_time_choices(startTime).map(date => (
                        <div key={date}
                             onClick={() => { handleDateSelected(date) }}>
                            {formatMinutesTo12Clock(minutes, true)}
                        </div>
                    ))} */}
                </div>
            )}
        </div>
    )
}