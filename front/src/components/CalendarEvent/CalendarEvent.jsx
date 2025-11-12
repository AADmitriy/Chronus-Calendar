import styles from "../../styles/CalendarEvent.module.css"
import { useRef } from 'react'
import { formatTimeFromMinutes } from "../../utils/time_functions"



export default function CalendarEvent({event, setEvents, setPopupEvent}) {
    const snapMinutes = 30;
    const slotHeight = 48;
    const slotPadding = 8;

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

        const deltaY = e.clientY - startY;

        const minutes = Math.max(
            (startHeight + deltaY) / slotHeight * 60,
            snapMinutes
        );

        const snappedMinutes = Math.round(minutes / snapMinutes) * snapMinutes;
        const endMinutes = event.startMinutes + snappedMinutes


        if (endMinutes > 24 * 60 ) {
            return
        }

        change_event(event, {
            "endMinutes": endMinutes,
            "height": (snappedMinutes / 60) * slotHeight - slotPadding,
        })
    }

    function stopResize() {
        resizingEventId = null;
        document.removeEventListener("mousemove", resize);
        document.removeEventListener("mouseup", stopResize);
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
      
        const deltaY = e.clientY - dragStartY;
        let newY = dragOriginalTop + deltaY;
      
        let minutes = (newY / slotHeight) * 60;
      
        let snappedMinutes = Math.max(
            Math.round(minutes / snapMinutes) * snapMinutes,
            0
        );
        const endMinutes = event.endMinutes + (snappedMinutes - event.startMinutes)

        if (endMinutes > 24 * 60) {
            return;
        }
      
        change_event(event, {
            "startMinutes": snappedMinutes,
            "endMinutes": endMinutes,
            "y": (snappedMinutes / 60) * slotHeight
        })
    }
      
    function stopDrag() {
        dragEventId = null;
        document.removeEventListener("mousemove", drag);
        document.removeEventListener("mouseup", stopDrag);
    }


    return (
        <div className={styles.event}
            key={event.id}
            style={{ top: event.y, height: event.height }}
            onMouseDown={(e) => {
                handleMouseDown(e)
                startDrag(e, event.id)
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}>
            {formatTimeFromMinutes(event.startMinutes) + " - " 
             + formatTimeFromMinutes(event.endMinutes)}
            <div className={styles.resizeHandle}
                onMouseDown={(e) => startResize(e, event.id)}
            />
        </div>
    )
}