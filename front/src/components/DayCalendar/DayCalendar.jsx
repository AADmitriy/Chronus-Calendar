import styles from "./DayCalendar.module.css"
import { useRef, useState } from "react";
import TimeLabels from "../TimeLabels/TimeLabels";
import CalendarEvent from "../CalendarEvent/CalendarEvent";
import EventPopup from "../EventPopup/EventPopup";
import EventCreationPopup from "../EventCreationPopup/EventCreationPopup";
import { get_name_of_week_day } from "../../utils/time_functions"
import { calculate_slot_parameters } from "../../utils/slot_position_functions"

  

export default function DayCalendar({
    first_row = false,
    only_day_grid = false,
    date = new Date(),
    holidays = [],
    disableEventCreation = false
}) {
    const [events, setEvents] = useState([])
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInCreation, setEventInCreation] = useState(null)
    const gridRef = useRef(null);

    const startHour = 1
    const endHour = 24

    const hours = []
    for (let h = startHour; h < endHour; h++) {
        hours.push(h)
    }

    const day_of_month = date.getDate()
    const day = get_name_of_week_day(date)

    const todaysHolidays = holidays.filter((holiday) => {
        if (!holiday?.date) return false;
        const holidayDate = new Date(holiday.date);
        return (
            holidayDate.getFullYear() === date.getFullYear() &&
            holidayDate.getMonth() === date.getMonth() &&
            holidayDate.getDate() === date.getDate()
        );
    });

    const MAX_HOLIDAYS_DISPLAY = 2;
    const visibleHolidays = todaysHolidays.slice(0, MAX_HOLIDAYS_DISPLAY);
    const extraHolidaysCount = todaysHolidays.length - visibleHolidays.length;


    const handleCreateEvent = (e) => {
        if (disableEventCreation) {
            return;
        }
        if (e.target === e.eventTarget) {
            e.preventDefault()
            return
        }

        const rect = gridRef.current.getBoundingClientRect();

        const {
            startMinutes,
            endMinutes,
            y,
            height
        } = calculate_slot_parameters(e, rect)

        if (startMinutes < 0) {
            return
        }

        const newEvent = {
            id: crypto.randomUUID(),
            date: date,
            startMinutes: startMinutes,
            endMinutes: endMinutes,
            y: y,
            height: height,
            isPopupOpen: false,
            header: ""
        };
        console.log(newEvent)

        setEvents(prev => [...prev, newEvent]);
        setEventInCreation(newEvent)
    }

    const day_grid = (
        <div className={styles.day_grid_wrapper}>
            <div className={styles.day_grid}>
                <div className={styles.day_label}>
                    <div className={styles.day_label_text}>
                        <div className={styles.day_of_week}>{day}</div>
                        <div className={styles.day_of_month}>{day_of_month}</div>
                    </div>
                    {todaysHolidays.length > 0 && (
                        <div className={styles.holidays_row}>
                            {visibleHolidays.map((holiday) => (
                                <div
                                    key={holiday.date + holiday.name}
                                    className={styles.holiday_label}
                                >
                                    {holiday.localName || holiday.name}
                                </div>
                            ))}
                            {extraHolidaysCount > 0 && (
                                <div className={styles.holiday_more}>
                                    +{extraHolidaysCount} more
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <div className={first_row ? styles.first_grid_row : styles.day_grid_rows}>
                    <div className={styles.events_container}>
                        {events.map(event => (
                            <CalendarEvent 
                              event={event}
                              setEvents={setEvents}
                              setPopupEvent={setPopupEvent}
                            />
                        ))}
                    </div>
                    <div className={styles.create_event_area} ref={gridRef} onClick={handleCreateEvent}></div>
                    {hours.map((h) => (
                        <div key={`day_grid_row_${h}`} className={styles.day_grid_row}>
                        </div>
                    ))}
                </div>
                {popupEvent ? 
                <EventPopup 
                  event={popupEvent}
                  onClose={() => {
                    setEvents(events =>
                        events.map(ev =>
                        ev.id === popupEvent.id
                          ? {
                              ...ev,
                              isPopupOpen: false
                            }
                          : ev
                      )
                    );
                    setPopupEvent(null);
                  }}
                  onDelete={() => {
                    setEvents(events.filter(event => event.id !== popupEvent.id));
                    setPopupEvent(null);
                }}/> 
                : ""}
                {eventInCreation ?
                <EventCreationPopup
                  event={eventInCreation}
                  onClose={() => {
                    setEvents(events.filter(event => event.id !== eventInCreation.id));
                    setEventInCreation(null);
                  }}
                  onHeaderChange={(e) => {
                    setEvents(events =>
                        events.map(ev =>
                        ev.id === eventInCreation.id
                          ? {
                              ...ev,
                              header: e.target.value
                            }
                          : ev
                      )
                    );
                  }}
                  onSave={() => {
                    setEventInCreation(null);
                  }}/>
                : ""}
            </div>
        </div>
    )

    if (only_day_grid) {
        return day_grid
    }

    return (
        <div className={styles.day_calendar_wrapper}>
            <TimeLabels/>
            {day_grid}
        </div>
    )
}