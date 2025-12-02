import styles from "./TimeSelector.module.css"
import { useState } from 'react'

import { formatMinutesTo12Clock } from "../../utils/time_functions"

function get_end_time_choices(startTime) {
    const end_time_choices = []

    for (let i = startTime; i <= 24 * 60 - 30; i+=30) {
        end_time_choices.push(i)
    }
    return end_time_choices
}

export default function TimeSelector({
    buttonTime, onButtonClick, onTimeSelected, startTime, 
    optionsOpen, setOptionsOpen}) {
    // const [optionsOpen, setOptionsOpen] = useState(false)

    const handleButtonClick = () => {
        setOptionsOpen((o) => !o);
        onButtonClick()
    }

    const handleTimeSelected = (minutes) => {
        setOptionsOpen(false)
        onTimeSelected(minutes) 
    }

    return (
        <div className={`${styles.time_selector} ${optionsOpen ? styles.time_selector_focus : ""}`}>
            <button onClick={handleButtonClick}>
                {formatMinutesTo12Clock(buttonTime, true)}
            </button>

            {optionsOpen && (
                <div className={styles.time_options}>
                    {get_end_time_choices(startTime).map(minutes => (
                        <div key={minutes}
                             onClick={() => { handleTimeSelected(minutes) }}>
                            {formatMinutesTo12Clock(minutes, true)}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}