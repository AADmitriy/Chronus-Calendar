import {
    removeEvent
} from "@/store/calendarSlice";
import { useDispatch } from "react-redux";


export default function useEventPopup({setEvents, setPopupEvent, setEventInEdit, setListPopupEvents=null}) {
    const dispatch = useDispatch()


    const onClose = (popupEvent) => {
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
    }
    
    const onEdit = (popupEvent) => {
        setEventInEdit(popupEvent);
        setPopupEvent(null);
    }
    
    const onDelete = async (currentCalendarId, popupEvent, listPopupEvents=null, showModal=null) => {
        // Delete from backend if it has a backendId
        if (popupEvent.backendId && currentCalendarId) {
            try {
                await dispatch(removeEvent({ 
                    calendarId: popupEvent.calendarId || currentCalendarId, 
                    eventId: popupEvent.backendId 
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
        if (listPopupEvents && setListPopupEvents && listPopupEvents.length) {
            setListPopupEvents(events => events.filter(event => event.id !== popupEvent.id))
        }
        setEvents(prevEvents => prevEvents.filter(event => event.id !== popupEvent.id));
        setPopupEvent(null);
    }
    
    return {
        onClose,
        onEdit,
        onDelete
    }
}