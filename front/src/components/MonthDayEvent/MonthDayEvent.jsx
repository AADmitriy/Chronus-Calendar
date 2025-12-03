import styles from "./MonthDayEvent.module.css"
import { formatMinutesTo12Clock } from "../../utils/time_functions"
import { useRef } from "react"


export default function MonthDayEvent({
    event, setEvents, dragEventHandlers, 
    setPopupEvent, isGhost=false, top_offset=null, setListPopupEvents=null, calendarColor = '#1a73e8', calendarName = 'Unknown Calendar', isSelected = false}) {
    const startPos = useRef({ x: 0, y: 0 });
    const isDragging = useRef(false);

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
        e.stopPropagation();
        startPos.current = { x: e.clientX, y: e.clientY };
        isDragging.current = false;

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);
    };

    const handleMouseMove = (e) => {
        const dx = e.clientX - startPos.current.x;
        const dy = e.clientY - startPos.current.y;

        if (!isDragging.current && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
            isDragging.current = true;
            dragEventHandlers.onDragStart(event);
            change_event(event, {"isGhostOrigin": true})
        }

        if (isDragging.current) {
            dragEventHandlers.onDrag();
        }
    };

    const handleMouseUp = (e) => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);

        if (isDragging.current) {
            dragEventHandlers.onDragEnd();
            change_event(event, {"isGhostOrigin": false})
        }
        else {
            openPopup(e);
        }
    };

    // console.log(event, event.startMinutes, event.endMinutes)

    const isAllDayEvent = event.startMinutes === 0 && event.endMinutes === 24 * 60
    const event_header = (event.header === "" ? "(No header)" : event.header)
    const event_time_range = formatMinutesTo12Clock(event.startMinutes, true);
    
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
        <div className={
            `${styles.month_day_event} ${isGhost ? styles.ghost_event : ""} ${event.isGhostOrigin ? styles.ghost_origin : ""} ${isSelected ? styles.selected : ""}`
            }
             key={event.id}
             style={{ top: (isGhost ? 0 : (top_offset ? top_offset : 0)), background: backgroundColor, ...glowStyle }}
             title={`Calendar: ${calendarName}`}
             onMouseDown={handleMouseDown}>
            {isAllDayEvent ? "" :
            <span className={styles.event_time_range}>{event_time_range}</span>}
            <div className={styles.event_header_wrapper}>
                <span className={styles.event_header}>{event_header}</span>
            </div>
        </div>
    )
}