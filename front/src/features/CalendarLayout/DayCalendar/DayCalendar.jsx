import styles from "./DayCalendar.module.css"
import CalendarEvent from "./CalendarEvent";
import DayLabel from "./DayLabel"
import useCalendars from "../hooks/useCalendars";
import useVisibleCalendarEvents from "../hooks/useVisibleCalendarEvents";

import { useRef, useState, useEffect, useMemo } from "react";

import { useGlobalModal } from '@/components/GlobalModal/useGlobalModal';
import TimeLabels from "@/components/common/TimeLabels";
import Toast from "@/components/ui/Toast"

import EventCreationPopup from "@/features/Event/EventCreationPopup";
import EventEditPopup from "@/features/Event/EventEditPopup";
import EventPopup from "@/features/Event/EventPopup";
import useEventCreationPopup from "@/features/Event/hooks/useEventCreationPopup";
import useEventEditPopup from "@/features/Event/hooks/useEventEditPopup";
import useEventPopup from "@/features/Event/hooks/useEventPopup";

import { get_name_of_week_day } from "@/utils/time_functions"
import { calculate_slot_parameters } from "@/utils/slot_position_functions"

import isBackendEventInTimeRange from "@/utils/isBackendEventInTimeRange";
import convertEventToFrontendFormat from "@/utils/convertEventToFrontendFormat";




export default function DayCalendar({
    first_row = false,
    only_day_grid = false,
    date = new Date(),
    holidays = [],
    disableEventCreation = false,
    offset=0, setOffset=null
}) {
    const { showModal } = useGlobalModal();

    
    const [events, setEvents] = useState([])
    const [popupEvent, setPopupEvent] = useState(null)
    const [eventInCreation, setEventInCreation] = useState(null)
    const [eventInEdit, setEventInEdit] = useState(null)
    const [showToast, setShowToast] = useState(false)
    const [toastText, setToastText] = useState("You cannot modify this event")
    const gridRef = useRef(null);

    const eventCreationPopup = useEventCreationPopup({setEvents, setEventInCreation})
    const eventEditPopup = useEventEditPopup({setEvents, setEventInEdit})
    const eventPopup = useEventPopup({setEvents, setPopupEvent, setEventInEdit})

    const {
        currentCalendarId, 
        calendarColorMap, 
        calendarNameMap, 
        editable_calendars_ids
    } = useCalendars("DayCalendar")

    const {
        visibleCalendars,  
        allEvents
    } = useVisibleCalendarEvents("DayCalendar")

    
    // Get events from all visible calendars (memoized to prevent infinite re-renders)
    // Include calendarId with each event so we can look up the calendar color
    const calendarEvents = useMemo(() => {
        return Object.keys(visibleCalendars)
            .filter(calId => visibleCalendars[calId] !== false) // Only visible calendars
            .flatMap(calId => {
                const events = allEvents[calId] || [];
                return events.map(event => ({ ...event, calendarId: calId }));
            });
    }, [visibleCalendars, allEvents]);


    // Convert backend events to frontend format when they arrive
    useEffect(() => {
        if (!calendarEvents) return;
        
        console.log('[DayCalendar] Converting backend events:', calendarEvents.length, 'events for date:', date.toDateString());
        
        const convertedEvents = calendarEvents
            .filter(event => {
                const rangeStart = new Date(date);
                rangeStart.setHours(0, 0, 0, 0);

                const rangeEnd = new Date(date)
                rangeEnd.setDate(date.getDate() + 1)
                rangeEnd.setHours(0, 0, 0, 0);

                return isBackendEventInTimeRange(event, rangeStart, rangeEnd, "DayCalendar")
            })
            .map(event => {
                return convertEventToFrontendFormat({
                    event,
                    editable_calendars_ids,
                    calculate_pos: true,
                    log: true,
                    componentName: "DayCalendar"

                })
            });
        
        // Preserve local events (ones without backendId) when merging with backend events
        setEvents(prevEvents => {
            const localOnlyEvents = prevEvents.filter(e => !e.backendId);
            console.log('[DayCalendar] Merging', convertedEvents.length, 'backend events with', localOnlyEvents.length, 'local events');
            return [...convertedEvents, ...localOnlyEvents];
        });
    }, [calendarEvents, date]);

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
    const holidayNames = todaysHolidays.map(
        (holiday) => holiday.localName || holiday.name
    );
    const holidaysTooltip = holidayNames.join(", ");

    const handleCreateEvent = (e) => {
        if (!(editable_calendars_ids.has(currentCalendarId))) {
            setToastText("Can't edit `" 
                         + calendarNameMap[currentCalendarId] || "Not loaded"
                         + "` calendar")
            setShowToast(true)
            return;
        }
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
            header: "",
            calendarId: currentCalendarId, // Associate new event with current calendar
            editable: true
        };
        console.log(newEvent)

        setEvents(prev => [...prev, newEvent]);
        setEventInCreation(newEvent)
    }

    const daylong_events = events.filter(e => {
        return (e.startMinutes === 0 && e.endMinutes === 24 * 60)
    })

    const other_events = events.filter(e => {
        return (!(e.startMinutes === 0 && e.endMinutes === 24 * 60))
    })

    const new_offset = daylong_events.length * 28 
                       + todaysHolidays.length * 24 
                       + (todaysHolidays.length !== 0 ? 8 : 0)
    if (new_offset > offset && setOffset) {
        setOffset(new_offset)
        offset = new_offset
    }

    const day_grid = (
        <div className={styles.day_grid_wrapper}>
            <div className={styles.day_grid}>
                <DayLabel
                    date={date}
                    day={day}
                    day_of_month={day_of_month}
                    daylong_events={daylong_events}
                    todaysHolidays={todaysHolidays}
                    visibleHolidays={todaysHolidays}
                    extraHolidaysCount={0}
                    holidaysTooltip={holidaysTooltip}
                    holidayNames={holidayNames}
                    calendarColorMap={calendarColorMap}
                    calendarNameMap={calendarNameMap}
                    currentCalendarId={currentCalendarId}
                    setEvents={setEvents}
                    setPopupEvent={setPopupEvent}
                    offset={(offset !== 0 ? offset : new_offset)}
                />
                <div className={first_row ? styles.first_grid_row : styles.day_grid_rows}>
                    <div className={styles.events_container}>
                        {other_events.map(event => {
                            const calendarId = event.calendarId || currentCalendarId;
                            const calendarColor = calendarColorMap[calendarId] || '#1a73e8';
                            const calendarName = calendarNameMap[calendarId] || 'Unknown Calendar';
                            const isSelected = calendarId === currentCalendarId;
                            return (
                                <CalendarEvent 
                                  key={event.id}
                                  event={event}
                                  setEvents={setEvents}
                                  setPopupEvent={setPopupEvent}
                                  calendarColor={calendarColor}
                                  calendarName={calendarName}
                                  isSelected={isSelected}
                                  onInvalidAction={() => {
                                    setToastText("You cannot modify this event")
                                    setShowToast(true)
                                  }
                                }
                                />
                            );
                        })}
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
                        onClose={() => eventPopup.onClose(popupEvent)}
                        onEdit={() => eventPopup.onEdit(popupEvent)}
                        onDelete={
                            async () => eventPopup.onDelete(currentCalendarId, popupEvent, null, showModal)
                        }
                    />
                : ""}

                {eventInEdit ?
                    <EventEditPopup
                        event={eventInEdit}
                        onClose={() => eventEditPopup.onClose()}
                        onSave={
                            async (edited_data) => {
                                eventEditPopup.onSave(
                                    currentCalendarId, eventInEdit, edited_data, null, showModal
                                )
                            }
                        }
                        onDelete={async () => eventEditPopup.onDelete(currentCalendarId, eventInEdit, showModal)}
                    />
                : ""}

                {eventInCreation ?
                    <EventCreationPopup
                        event={eventInCreation}
                        onClose={() => eventCreationPopup.onClose(eventInCreation)}
                        onHeaderChange={(e) => eventCreationPopup.onHeaderChange(e, eventInCreation)}
                        onStartTimeSet={(minutes) => eventCreationPopup.onStartTimeSet(minutes, eventInCreation)}
                        onEndTimeSet={(minutes) => eventCreationPopup.onEndTimeSet(minutes, eventInCreation)}
                        onSave={
                            async () => eventCreationPopup.onSave(currentCalendarId,  eventInCreation, showModal)
                        }
                        onTypeChange={(new_type) => eventCreationPopup.onTypeChange(new_type, eventInCreation)}
                        onDeadlineSet={(deadline) => eventCreationPopup.onDeadlineSet(deadline, eventInCreation)}
                        onDescriptionChange={(e) => eventCreationPopup.onDescriptionChange(e, eventInCreation)}
                        onGuestsListChange={(guests) => eventCreationPopup.onGuestsListChange(guests, eventInCreation)}
                        onMeetLinkChange={(new_link) => eventCreationPopup.onMeetLinkChange(new_link, eventInCreation)
                        }
                    />
                : ""}
                <Toast
                    message={toastText}
                    show={showToast}
                    onClose={() => setShowToast(false)}
                />
            </div>
        </div>
    )

    if (only_day_grid) {
        return day_grid
    }

    return (
        <div className={styles.day_calendar_wrapper}>
            <TimeLabels
                offset={(offset !== 0 ? offset : new_offset)}
            />
            {day_grid}
        </div>
    )
}