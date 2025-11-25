// Height (in px) of one hour slot in the calendar grid.
// This should stay in sync with the CSS variable `--time-slot_height`
// defined in `index.css`.
export const slotHeight = 48;
const slotPadding = 8;
const snapMinutes = 30;
// const gridPadding = 0;

export function calculate_slot_parameters(clickEvent, rect) {
    

    const clickY = clickEvent.clientY - rect.top;
    // const totalMinutes = (clickY / slotHeight) * 60 - (gridPadding / slotHeight) * 60;
    const totalMinutes = (clickY / slotHeight) * 60;

    const snappedMinutes = Math.floor(totalMinutes / 30) * 30;
    const endMinutes = snappedMinutes + 30

    return {
        startMinutes: snappedMinutes,
        endMinutes: endMinutes,
        y: (snappedMinutes / 60) * slotHeight, // + gridPadding
        height: slotHeight / 2, // - slotPadding, // 30 min duration,
    }
}

export function calculate_resize(dragEvent, startY, startMinutes, startHeight) {
    const deltaY = dragEvent.clientY - startY;
    const minutes = Math.max(
        (startHeight + deltaY) / slotHeight * 60,
        snapMinutes
    );
    const snappedMinutes = Math.round(minutes / snapMinutes) * snapMinutes;

    const endMinutes = startMinutes + snappedMinutes
    const height = (snappedMinutes / 60) * slotHeight // - slotPadding

    return {
        endMinutes: endMinutes,
        height: height
    }
}

export function calculate_drag(dragStartY, eventClientY, dragOriginalTop, event) {
    const deltaY = eventClientY - dragStartY;
    let newY = dragOriginalTop + deltaY;
    
    let minutes = (newY / slotHeight) * 60;
    
    let snappedMinutes = Math.max(
        Math.round(minutes / snapMinutes) * snapMinutes,
        0
    );
    const endMinutes = event.endMinutes + (snappedMinutes - event.startMinutes)

    return {
        "startMinutes": snappedMinutes,
        "endMinutes": endMinutes,
        "y": (snappedMinutes / 60) * slotHeight
    }
}

export function calculate_header_height(startMinutes, endMinutes) {
    const minutesDiff = endMinutes - startMinutes
    const minutesDiffSnapped = minutesDiff - minutesDiff % 30
    const max_header_height = (
        (minutesDiff) <= 60 
        ? 15 
        : minutesDiffSnapped / 30 * 30
    )

    return max_header_height
}

export function calculate_height_and_y(startMinutes, endMinutes) {
    const pixelsPerHour = slotHeight;
    const y = (startMinutes / 60) * pixelsPerHour;
    const height = ((endMinutes - startMinutes) / 60) * pixelsPerHour;

    return {y, height}
}