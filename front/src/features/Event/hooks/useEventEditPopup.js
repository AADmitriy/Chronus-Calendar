import {
    fetchCalendarEvents,
    updateExistingEvent,
    removeEvent
} from "@/store/calendarSlice";
import { calculate_height_and_y } from "@/utils/slot_position_functions";
import { useDispatch } from "react-redux";



export default function useEventEditPopup({setEvents, setEventInEdit, setListPopupEvents=null}) {
    const dispatch = useDispatch()


    const onClose = () => {
        setEventInEdit(null);
    }
    
    const onSave = async (
        currentCalendarId, eventInEdit,
        { title, description, startMinutes, endMinutes, date, guests_list },
        listPopupEvents=null, showModal=null
        ) => {

        if (!(eventInEdit.backendId && currentCalendarId)) {
            setEventInEdit(null);
            return
        }
        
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
                begin: startDate.toISOString(),
                end: endDate.toISOString(),
                guests_list: guests_list
            };
            
            await dispatch(updateExistingEvent({
                calendarId: eventInEdit.calendarId || currentCalendarId,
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
            } 
            else {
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
            dispatch(fetchCalendarEvents(eventInEdit.calendarId || currentCalendarId));
        } 
        catch (error) {
            console.error('[DayCalendar] Failed to update event:', error);
            if (showModal) {
                showModal('Error', 'Failed to update event. Please try again.', 'error');
            } else {
                alert("Failed to update event. Please try again.");
            }
        }
    }
    
    
    const onDelete = async (currentCalendarId, eventInEdit, showModal=null) => {
        // Delete from backend if it has a backendId
        if (eventInEdit.backendId && currentCalendarId) {
            try {
                await dispatch(removeEvent({ 
                    calendarId: currentCalendarId, 
                    eventId: eventInEdit.backendId 
                })).unwrap();
            } catch (error) {
                console.error('[DayCalendar] Failed to delete event:', error);
                if (showModal) {
                    showModal('Error', 'Failed to delete event. Please try again.', 'error');
                } else {
                    alert("Failed to delete event. Please try again.");
                }
                return;
            }
        }
        // Remove from local state immediately
        setEvents(prevEvents => prevEvents.filter(event => event.id !== eventInEdit.id));
        setEventInEdit(null);
    }
    
    return {
        onClose,
        onSave,
        onDelete
    }
}