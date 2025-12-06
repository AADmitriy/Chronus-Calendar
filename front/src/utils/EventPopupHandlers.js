import {
    removeEvent
} from "../store/calendarSlice";


export function onClose(popupEvent, setEvents, setPopupEvent) {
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

export function onEdit(popupEvent, setEventInEdit, setPopupEvent) {
    setEventInEdit(popupEvent);
    setPopupEvent(null);
}

export async function onDelete(
    dispatch, currentCalendarId, popupEvent,
    setEvents, setPopupEvent,
    listPopupEvents=null, setListPopupEvents=null, showModal=null) {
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

const handleEventPopup = {
    onClose,
    onEdit,
    onDelete
}

export default handleEventPopup;