import { 
    fetchCalendarEvents, 
    createNewEvent, 
} from "../store/calendarSlice";

import { convert_event_to_backend_format } from "./backend_connect_functions";


export function onClose(eventInCreation, setEvents, setEventInCreation) {
    setEvents(events => events.filter(event => event.id !== eventInCreation.id));
    setEventInCreation(null);
  }

export function onHeaderChange(
    e, eventInCreation, setEvents, setEventInCreation) {
    const newHeader = e.target.value;
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
          ? {
              ...ev,
              header: newHeader
            }
          : ev
      )
    );
    // Also update eventInCreation so it has the latest header when saving
    setEventInCreation(prev => ({
      ...prev,
      header: newHeader
    }));
}

export function onStartTimeSet(minutes, setEvents, eventInCreation, setEventInCreation){
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
        ? {
            ...ev,
            startMinutes: minutes
            }
        : ev
      )
    );
    setEventInCreation(prev => ({
        ...prev,
        startMinutes: minutes
    }));
}

export function onEndTimeSet(minutes, setEvents, eventInCreation, setEventInCreation) {
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
        ? {
            ...ev,
            endMinutes: minutes
            }
        : ev
      )
    );
    setEventInCreation(prev => ({
        ...prev,
        endMinutes: minutes
    }));
}

export async function onSave(
    dispatch, currentCalendarId, eventInCreation, setEvents, setEventInCreation, showModal=null) {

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

export function onTypeChange(new_type, setEvents, eventInCreation, setEventInCreation) {
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
        ? {
            ...ev,
            type: new_type
            }
        : ev
        )
    );
    setEventInCreation(prev => ({
        ...prev,
        type: new_type
    }));
}

export function onDeadlineSet(deadline, setEvents, eventInCreation, setEventInCreation) {
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
        ? {
            ...ev,
            deadline: deadline
            }
        : ev
        )
    );
    setEventInCreation(prev => ({
        ...prev,
        deadline: deadline
    }));
}

export function onDescriptionChange(
    e, eventInCreation, setEvents, setEventInCreation) {
    const newDescription = e.target.value;
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
          ? {
              ...ev,
              description: newDescription
            }
          : ev
      )
    );

    setEventInCreation(prev => ({
      ...prev,
      description: newDescription
    }));
}

export function onGuestsListChange(
    new_guests_list, eventInCreation, setEvents, setEventInCreation) {
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
            ? {
                ...ev,
                guests_list: new_guests_list
            }
            : ev
        )
    );

    setEventInCreation(prev => ({
        ...prev,
        guests_list: new_guests_list
    }));
}

export function onMeetLinkChange(
    new_link, eventInCreation, setEvents, setEventInCreation) {
    setEvents(events =>
        events.map(ev =>
        ev.id === eventInCreation.id
            ? {
                ...ev,
                link: new_link
            }
            : ev
        )
    );

    setEventInCreation(prev => ({
        ...prev,
        link: new_link
    }));
}


const handleEventCreationPopup = {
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

export default handleEventCreationPopup;