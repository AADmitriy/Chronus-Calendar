import styles from "./CalendarEvent.module.css"
import { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { formatTimeFromMinutes, formatTimeRangeMinutes } from "../../utils/time_functions"
import { calculate_resize, calculate_drag, calculate_header_height } from "../../utils/slot_position_functions";
import { fetchCalendarEvents, updateExistingEvent } from "../../store/calendarSlice";
import { update_event } from "../../utils/backend_connect_functions"

export default function CalendarEvent({
    event, setEvents, setPopupEvent, calendarColor = '#1a73e8',
    calendarName = 'Unknown Calendar', isSelected = false,
    onInvalidAction=null, daylong=false}) {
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

    // ================================ Resize block ================================
    let resizingEventId = null;
    let startY = 0;
    let startHeight = event.height;

    function startResize(e, id) {
        if (!event.editable && onInvalidAction) {
            onInvalidAction()
            return
        }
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


        event.endMinutes = endMinutes
    }

    function stopResize() {
        resizingEventId = null;
        document.removeEventListener("mousemove", resize);
        document.removeEventListener("mouseup", stopResize);
        
        // Update backend if this is a persisted event
        if (event.backendId && currentCalendarId) {
            update_event(event, dispatch, currentCalendarId)
        }
    }



    // ================================ Drag block ================================
    const dragStateRef = useRef({
        isDragging: false,
        dragEventId: null,
        dragStartY: 0,
        dragOriginalTop: event.y,
        mouseDownY: 0,
        mouseDownX: 0,
        hasMoved: false
    });

    function handleMouseDownForDrag(e) {
        if (e.target.classList.contains(styles.resizeHandle)) return;
        
        e.stopPropagation();
        
        const dragState = dragStateRef.current;
        dragState.mouseDownY = e.clientY;
        dragState.mouseDownX = e.clientX;
        dragState.dragOriginalTop = event.y;
        dragState.hasMoved = false;
        dragState.isDragging = false;
        dragState.dragEventId = event.id;
        
        // Set up listeners to detect if this is a drag or click
        document.addEventListener("mousemove", handleMouseMoveForDrag);
        document.addEventListener("mouseup", handleMouseUpForDrag);
    }
    
    function handleMouseMoveForDrag(e) {
        const dragState = dragStateRef.current;
        if (!dragState.dragEventId) return;
        
        const deltaY = Math.abs(e.clientY - dragState.mouseDownY);
        const deltaX = Math.abs(e.clientX - dragState.mouseDownX);
        const totalDelta = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        // Only start dragging if mouse moved more than 5 pixels
        if (totalDelta > 5 && !dragState.isDragging) {
            if (!event.editable && onInvalidAction) {
                onInvalidAction()
                return
            }
            dragState.isDragging = true;
            dragState.hasMoved = true;
            dragState.dragStartY = dragState.mouseDownY;
            
            // Now start the actual drag operation
            document.removeEventListener("mousemove", handleMouseMoveForDrag);
            document.addEventListener("mousemove", drag);
            
            // Update position immediately with current mouse position
            drag(e);
        }
    }
    
    function handleMouseUpForDrag(e) {
        const dragState = dragStateRef.current;
        
        // Clean up listeners
        document.removeEventListener("mousemove", handleMouseMoveForDrag);
        document.removeEventListener("mouseup", handleMouseUpForDrag);
        document.removeEventListener("mousemove", drag);
        
        if (dragState.isDragging) {
            // Was a drag, stop it
            if (!event.editable && onInvalidAction) {
                onInvalidAction()
                return
            }
            stopDrag();
        } else if (!dragState.hasMoved) {
            // Was a click, open popup
            openPopup(e);
        }
        
        // Reset drag state
        dragState.isDragging = false;
        dragState.dragEventId = null;
        dragState.hasMoved = false;
    }
      
    function drag(e) {
        const dragState = dragStateRef.current;
        if (event.isPopupOpen) {
            stopDrag()
            return;
        }
        if (!dragState.dragEventId) return;
      
        const {
            startMinutes,
            endMinutes,
            y
        } = calculate_drag(dragState.dragStartY, e.clientY, dragState.dragOriginalTop, event)

        if (endMinutes > 24 * 60) {
            return;
        }

      
        change_event(event, {
            "startMinutes": startMinutes,
            "endMinutes": endMinutes,
            "y": y
        })

        event.startMinutes = startMinutes
        event.endMinutes = endMinutes
    }
      
    function stopDrag() {
        const dragState = dragStateRef.current;
        dragState.dragEventId = null;
        document.removeEventListener("mousemove", drag);
        
        // Update backend if this is a persisted event
        if (event.backendId && currentCalendarId) {
            update_event(event, dispatch, currentCalendarId)
        }
    }
    

    const is_event_small = (event.endMinutes - event.startMinutes) <= 30;

    const event_header = (event.header === "" ? "(No header)" : event.header)
                         + (is_event_small ? "," : "")
    const event_time_range = formatTimeRangeMinutes(event.startMinutes, event.endMinutes);
    const max_header_height = calculate_header_height(event.startMinutes, event.endMinutes)
    const event_height = (daylong ? 24 : event.height)
    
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
            style={{ top: event.y, height: event_height, 
                     background: backgroundColor, ...glowStyle }}
            title={`Calendar: ${calendarName}`}
            onMouseDown={(e) => {
                if (!daylong) {
                    handleMouseDownForDrag(e)
                }
            }}
            onClick={(e) => {
                if (daylong) {
                    openPopup(e)
                }
            }}>
            <div className={is_event_small ? "" : styles.event_header_wrapper}
                 style={{"max-height": max_header_height}}>
                <span className={styles.event_header}>{event_header}</span>
            </div>
            {daylong ? "" :
            <span className={styles.event_time_range}>{event_time_range}</span>
            }
            {daylong ? "" :
            <div className={styles.resizeHandle}
                onMouseDown={(e) => startResize(e, event.id)}
            />
            }
        </div>
    )
}