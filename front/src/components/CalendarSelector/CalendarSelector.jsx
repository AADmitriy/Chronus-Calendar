import styles from "./CalendarSelector.module.css"
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react"

import { setCurrentCalendar } from '../../store/calendarSlice';


export default function CalendarSelector() {
    const dispatch = useDispatch()
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);

    let user = useSelector((state) => state.auth.user) || {
        login: "no_name",
        email: "no_name",
        full_name: "no_name",
        profile_picture: null
    }

    const {
        _id: id,
        login,
        full_name,
        email,
        avatar,
    } = user

    const [showCalendars, setShowCalendars] = useState(false)


    const currentCalendar = [...internalCalendars, ...externalCalendars].filter(
        cal => cal._id === currentCalendarId
    )[0]
    const currentCalendarName = (currentCalendar ? currentCalendar["name"] : "Not loaded")

    const editable_calendars = [...internalCalendars, ...externalCalendars.filter(
       cal => id in cal.editors && cal.editors[id]
    )]

    function handleChangeCurrentCalendar(calendar_id) {
        dispatch(setCurrentCalendar(calendar_id));
        setShowCalendars(false)
    }

    return (
        <div className={styles.calendar_selector_wrapper}>
            <div className={styles.button_wrapper}>
                <button onClick={() => setShowCalendars(prev => !prev)}>
                    {currentCalendarName}
                </button>
            </div>
            {showCalendars ?
            <div className={styles.calendar_options}>
                {editable_calendars.map(cal => (
                    <div className={styles.calendar_option}
                         onClick={() => handleChangeCurrentCalendar(cal._id)}>
                        {cal.name}
                    </div>
                ))}
            </div>
            : ""}
        </div>
    )
}