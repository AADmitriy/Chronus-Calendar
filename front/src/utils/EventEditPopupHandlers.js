import {
    fetchCalendarEvents,
    updateExistingEvent,
    removeEvent
} from "../store/calendarSlice";
import { calculate_height_and_y } from "./slot_position_functions";


export function onClose(setEventInEdit) {
    setEventInEdit(null);
}

export async function onSave(
    dispatch, currentCalendarId, eventInEdit, setEvents, setEventInEdit,
    { title, description, startMinutes, endMinutes, date }) {
    if (eventInEdit.backendId && currentCalendarId) {
        try {
            console.log('[DayCalendar] Updating event:', eventInEdit.backendId);
            
            // Use the new date if provided, otherwise use the original event date
            const eventDate = date || eventInEdit.date;
            
            // Convert minutes to ISO date strings for backend
            const startDate = new Date(eventDate);
            const endDate = new Date(eventDate);
            
            const startHours = Math.floor((startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes) / 60);
            const startMins = (startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes) % 60;
            startDate.setHours(startHours, startMins, 0, 0);
            
            const endHours = Math.floor((endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes) / 60);
            const endMins = (endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes) % 60;
            endDate.setHours(endHours, endMins, 0, 0);
            
            const updates = {
                title: title || "Untitled Event",
                description: description || "",
                start_time: startDate.toISOString(),
                end_time: endDate.toISOString(),
            };
            
            await dispatch(updateExistingEvent({
                calendarId: currentCalendarId,
                eventId: eventInEdit.backendId,
                updates
            })).unwrap();
            
            // Update local event
            const updatedStartMinutes = startMinutes !== undefined ? startMinutes : eventInEdit.startMinutes;
            const updatedEndMinutes = endMinutes !== undefined ? endMinutes : eventInEdit.endMinutes;
            const updatedDate = date || eventInEdit.date;
            
            // Check if the date changed - if so, remove the event from current view
            const dateChanged = date && (
                date.getFullYear() !== eventInEdit.date.getFullYear() ||
                date.getMonth() !== eventInEdit.date.getMonth() ||
                date.getDate() !== eventInEdit.date.getDate()
            );
            
            if (dateChanged) {
                // Remove event from current day's view since it moved to a different date
                setEvents(events => events.filter(ev => ev.id !== eventInEdit.id));
            } else {
                // Recalculate y position and height based on new times
                // const pixelsPerHour = slotHeight;
                // const y = (updatedStartMinutes / 60) * pixelsPerHour;
                // const height = ((updatedEndMinutes - updatedStartMinutes) / 60) * pixelsPerHour;

                const {y, height} = calculate_height_and_y(updatedStartMinutes, updatedEndMinutes)
                
                setEvents(events =>
                    events.map(ev =>
                    ev.id === eventInEdit.id
                      ? {
                          ...ev,
                          header: title,
                          description: description,
                          startMinutes: updatedStartMinutes,
                          endMinutes: updatedEndMinutes,
                          date: updatedDate,
                          y: y,
                          height: height
                        }
                      : ev
                  )
                );
            }
            
            setEventInEdit(null);
            
            // Refetch to ensure sync
            dispatch(fetchCalendarEvents(currentCalendarId));
        } catch (error) {
            console.error('[DayCalendar] Failed to update event:', error);
            alert("Failed to update event. Please try again.");
        }
    } else {
        setEventInEdit(null);
    }
}


export async function onDelete(
    dispatch, currentCalendarId, eventInEdit,
    setEvents, setEventInEdit) {
    // Delete from backend if it has a backendId
    if (eventInEdit.backendId && currentCalendarId) {
        try {
            await dispatch(removeEvent({ 
                calendarId: currentCalendarId, 
                eventId: eventInEdit.backendId 
            })).unwrap();
        } catch (error) {
            console.error('[DayCalendar] Failed to delete event:', error);
            alert("Failed to delete event. Please try again.");
            return;
        }
    }
    // Remove from local state immediately
    setEvents(prevEvents => prevEvents.filter(event => event.id !== eventInEdit.id));
    setEventInEdit(null);
}

const handleEventEditPopup = {
    onClose,
    onSave,
    onDelete
}

export default handleEventEditPopup;