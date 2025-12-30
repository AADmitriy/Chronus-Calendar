import { 
    fetchCalendarEvents, 
    createNewEvent, 
} from "@/store/calendarSlice";

import { convert_event_to_backend_format } from "@/utils/backend_connect_functions";
import { useDispatch } from "react-redux";



export default function useEventCreationPopup({setEvents, setEventInCreation}) {
    const dispatch = useDispatch()

    // Helper functions
    function update_event_state(event_id, key, value) {
        setEvents(events =>
            events.map(ev =>
            ev.id === event_id
              ? {
                  ...ev,
                  [key]: value
                }
              : ev
          )
        );

        setEventInCreation(prev => ({
          ...prev,
          [key]: value
        }));
    }
    ///////////////////


    const onClose = (eventInCreation) => {
        setEvents(events => events.filter(event => event.id !== eventInCreation.id));
        setEventInCreation(null);
      }
    
    const onHeaderChange = (e, eventInCreation) => {
        const newHeader = e.target.value;
        update_event_state(eventInCreation.id, "header", newHeader)
    }
    
    const onStartTimeSet = (minutes, eventInCreation) => {
        update_event_state(eventInCreation.id, "startMinutes", minutes)
    }
    
    const onEndTimeSet = (minutes, eventInCreation) => {
        update_event_state(eventInCreation.id, "endMinutes", minutes)
    }
    
    const onSave = async (currentCalendarId, eventInCreation, showModal=null) => {
    
        console.log('[DayCalendar] onSave called! currentCalendarId:', currentCalendarId, 
                    'eventInCreation:', eventInCreation);
        
        // Save to backend
        if (currentCalendarId && eventInCreation) {
            try {
                console.log('[DayCalendar] Saving event to calendar:', currentCalendarId);
                
                const eventData = convert_event_to_backend_format(eventInCreation)
                
                console.log('[DayCalendar] Event data to save:', eventData);
                
                // Wait for backend save to complete
                const result = await dispatch(createNewEvent({ 
                    calendarId: currentCalendarId, 
                    eventData 
                })).unwrap();
                
                console.log('[DayCalendar] Event saved successfully:', result);
                
                // Remove the temporary local event after successful save
                setEvents(events => events.filter(e => e.id !== eventInCreation.id));
                setEventInCreation(null);
                
                // Refetch events to ensure we have the latest data from backend
                console.log('[DayCalendar] Refetching events after save...');
                dispatch(fetchCalendarEvents(currentCalendarId));
            } catch (error) {
                // eslint-disable-next-line no-console
                console.error("[DayCalendar] Failed to save event:", error);
                if (showModal) {
                    showModal('Error', 'Failed to save event. Please try again.', 'error');
                } else {
                    alert("Failed to save event. Please try again.");
                }
            }
        } 
        else {
            console.log('[DayCalendar] Cannot save: no calendar selected or no event in creation');
            setEventInCreation(null);
        }
    }
    
    const onTypeChange = (new_type, eventInCreation) => {
        update_event_state(eventInCreation.id, "type", new_type)
    }
    
    const onDeadlineSet = (deadline, eventInCreation) => {
        update_event_state(eventInCreation.id, "deadline", deadline)
    }
    
    const onDescriptionChange = (e, eventInCreation) => {
        const newDescription = e.target.value;
        update_event_state(eventInCreation.id, "description", newDescription)
    }
    
    const onGuestsListChange = (new_guests_list, eventInCreation) => {
        update_event_state(eventInCreation.id, "guests_list", new_guests_list)
    }
    
    const onMeetLinkChange = (new_link, eventInCreation) => {
        update_event_state(eventInCreation.id, "link", new_link)
    }
    
    
    return {
        onClose,
        onHeaderChange,
        onStartTimeSet,
        onEndTimeSet,
        onSave,
        onTypeChange,
        onDeadlineSet,
        onDescriptionChange,
        onGuestsListChange,
        onMeetLinkChange
    }
}