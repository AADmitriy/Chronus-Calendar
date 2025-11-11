import styles from "../../styles/CalendarEvent.module.css"


function formatTimeFromMinutes(minutes) {
    const hour = Math.floor(minutes / 60);
    const min = minutes % 60;
    return `${hour}:${min.toString().padStart(2, "0")}`;
}

export default function CalendarEvent({event, setEvents}) {
    const snapMinutes = 30;
    const slotHeight = 48;
    const slotPadding = 8;

    // ================ Resize block
    let resizingEventId = null;
    let startY = 0;
    let startHeight = event.height;

    function startResize(e, id) {
        e.stopPropagation();

        resizingEventId = id;
        startY = e.clientY;
        // const event = events.find(ev => ev.id === id);
        // startHeight = event.height;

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


        if (endMinutes === event.endMinutes || endMinutes > 24 * 60 ) {
            return
        }

        setEvents(events =>
            events.map(event =>
            event.id === resizingEventId
                ? {
                    ...event,
                    endMinutes: endMinutes,
                    height: (snappedMinutes / 60) * slotHeight - slotPadding,
                }
                : event
            )
        );
    }

    function stopResize() {
        resizingEventId = null;
        document.removeEventListener("mousemove", resize);
        document.removeEventListener("mouseup", stopResize);
    }

    // ================= Drag block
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
      
        setEvents(events =>
            events.map(event =>
            event.id === dragEventId
              ? {
                  ...event,
                  startMinutes: snappedMinutes,
                  endMinutes: endMinutes,
                  y: (snappedMinutes / 60) * slotHeight,
                }
              : event
          )
        );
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
            onMouseDown={(e) => startDrag(e, event.id)}>
            {formatTimeFromMinutes(event.startMinutes) + " - " 
             + formatTimeFromMinutes(event.endMinutes)}
            <div className={styles.resizeHandle}
                onMouseDown={(e) => startResize(e, event.id)}
            />
        </div>
    )
}