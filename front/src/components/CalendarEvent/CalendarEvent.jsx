import styles from "./CalendarEvent.module.css"
import { useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { formatTimeFromMinutes, formatTimeRangeMinutes } from "../../utils/time_functions"
import { calculate_resize, calculate_drag, calculate_header_height } from "../../utils/slot_position_functions";
import { fetchCalendarEvents, updateExistingEvent } from "../../store/calendarSlice";
// import { update_event } from "../../utils/backend_connect_functions"

export default function CalendarEvent({event, setEvents, setPopupEvent, calendarColor = '#1a73e8', calendarName = 'Unknown Calendar', isSelected = false}) {
    const dispatch = useDispatch();
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const change_event = (event_to_change, key_values) => {
        setEvents(events =>
            events.map(event =>
            event.id === event_to_change.id
              ? {
                  ...event,
                  ...key_values
                }
              : event
          )
        );
    }

    // ========================== Prevent accidental opening of popup ==========================
    const isDraggingRef = useRef(false);
    const startYRef = useRef(0);

    const openPopup = (e) => {
        e.stopPropagation();
        change_event(event, {"isPopupOpen": true})
    
        event.isPopupOpen = true;
        // Store click position for popup positioning
        event.popupPosition = {
            x: e.clientX,
            y: e.clientY
        };
        setPopupEvent(event);
    }

    const handleMouseDown = (e) => {
        startYRef.current = e.clientY;
        isDraggingRef.current = false;
    };

    const handleMouseMove = (e) => {
        const delta = Math.abs(e.clientY - startYRef.current);

        if (delta > 5) {
            // drag has started
            isDraggingRef.current = true;
        }
    };

    const handleMouseUp = (e) => {
        console.log(isDraggingRef.current)
        if (!isDraggingRef.current) {
            openPopup(e);
        }
    };



    // ================================ Resize block ================================
    let resizingEventId = null;
    let startY = 0;
    let startHeight = event.height;

    function startResize(e, id) {
        e.stopPropagation();

        resizingEventId = id;
        startY = e.clientY;

        document.addEventListener("mousemove", resize);
        document.addEventListener("mouseup", stopResize);
    }

    function resize(e) {
        if (!resizingEventId) return;

        const {
            endMinutes,
            height
        } = calculate_resize(e, startY, event.startMinutes, startHeight)


        if (endMinutes > 24 * 60 ) {
            return
        }

        change_event(event, {
            "endMinutes": endMinutes,
            "height": height
        })
    }

    function stopResize() {
        resizingEventId = null;
        document.removeEventListener("mousemove", resize);
        document.removeEventListener("mouseup", stopResize);
        
        // Update backend if this is a persisted event
        if (event.backendId && currentCalendarId) {
            updateEventInBackend(event);
        }
    }



    // ================================ Drag block ================================
    let dragEventId = null;
    let dragStartY = 0;
    let dragOriginalTop = event.y;

    function startDrag(e, id) {
        if (e.target.classList.contains(styles.resizeHandle)) return;
      
        dragEventId = id;
        dragStartY = e.clientY;
      
        document.addEventListener("mousemove", drag);
        document.addEventListener("mouseup", stopDrag);
    }
      
    function drag(e) {
        if (event.isPopupOpen) {
            stopDrag()
        }
        if (!dragEventId) return;
      
        const {
            startMinutes,
            endMinutes,
            y
        } = calculate_drag(dragStartY, e.clientY, dragOriginalTop, event)

        if (endMinutes > 24 * 60) {
            return;
        }
      
        change_event(event, {
            "startMinutes": startMinutes,
            "endMinutes": endMinutes,
            "y": y
        })
    }
      
    function stopDrag() {
        dragEventId = null;
        document.removeEventListener("mousemove", drag);
        document.removeEventListener("mouseup", stopDrag);
        
        // Update backend if this is a persisted event
        if (event.backendId && currentCalendarId) {
            updateEventInBackend(event);
            // update_event(event, dispatch, currentCalendarId)
        }
    }
    
    // Helper function to update event in backend after drag/resize
    const updateEventInBackend = async (eventToUpdate) => {
        try {
            // Convert frontend event back to backend format
            const startDate = new Date(eventToUpdate.date);
            const endDate = new Date(eventToUpdate.date);
            
            const startHours = Math.floor(eventToUpdate.startMinutes / 60);
            const startMins = eventToUpdate.startMinutes % 60;
            startDate.setHours(startHours, startMins, 0, 0);
            
            const endHours = Math.floor(eventToUpdate.endMinutes / 60);
            const endMins = eventToUpdate.endMinutes % 60;
            endDate.setHours(endHours, endMins, 0, 0);
            
            const updates = {
                start_time: startDate.toISOString(),
                end_time: endDate.toISOString(),
                begin: startDate.toISOString(),
                end: endDate.toISOString()
            };
            
            console.log('[CalendarEvent] Updating event in backend:', eventToUpdate.backendId, updates);
            
            await dispatch(updateExistingEvent({
                calendarId: currentCalendarId,
                eventId: eventToUpdate.backendId,
                updates
            })).unwrap();

            setEvents((prev) => {
                const withoutOld = prev.filter(e => e.id !== event.id);
                // const moved = { ...event, date: newDate };
                return [...withoutOld];
            });

            // Refetch to ensure sync
            dispatch(fetchCalendarEvents(eventToUpdate.calendarId || currentCalendarId));
        } catch (error) {
            console.error('[CalendarEvent] Failed to update event:', error);
        }
    };

    const is_event_small = (event.endMinutes - event.startMinutes) <= 30;

    const event_header = (event.header === "" ? "(No header)" : event.header)
                         + (is_event_small ? "," : "")
    const event_time_range = formatTimeRangeMinutes(event.startMinutes, event.endMinutes);
    const max_header_height = calculate_header_height(event.startMinutes, event.endMinutes)
    
    // Convert hex color to rgba with 0.6 opacity for background
    const hexToRgba = (hex, alpha = 0.6) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    
    const backgroundColor = hexToRgba(calendarColor, 0.6);

    // Add glow effect when this calendar is selected
    const glowStyle = isSelected ? {
        boxShadow: `0 0 8px 2px ${calendarColor}, 0 0 16px 4px ${calendarColor}40`
    } : {};

    return (
        <div className={`${styles.event} ${is_event_small ? styles.small_event : ""} ${isSelected ? styles.selected : ""}`}
            key={event.id}
            style={{ top: event.y, height: event.height, background: backgroundColor, ...glowStyle }}
            title={`Calendar: ${calendarName}`}
            onMouseDown={(e) => {
                handleMouseDown(e)
                startDrag(e, event.id)
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}>
            <div className={is_event_small ? "" : styles.event_header_wrapper}
                 style={{"max-height": max_header_height}}>
                <span className={styles.event_header}>{event_header}</span>
            </div>
            <span className={styles.event_time_range}>{event_time_range}</span>
            <div className={styles.resizeHandle}
                onMouseDown={(e) => startResize(e, event.id)}
            />
        </div>
    )
}