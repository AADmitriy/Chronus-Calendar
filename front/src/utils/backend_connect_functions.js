import { calculate_height_and_y } from './slot_position_functions'

import {
    fetchCalendarEvents,
    createNewEvent,
    updateExistingEvent
} from "../store/calendarSlice";


export function convert_time_to_backend_format(date, time) {
    const formatedDate = new Date(date);
    const hours = Math.floor(time / 60);
    const mins = time % 60;
    formatedDate.setHours(hours, mins, 0, 0);

    return formatedDate.toISOString()
}

export function convert_event_to_backend_format(event) {
    console.log("[backend]", event)
    // Convert frontend event to backend format
    const startDate = new Date(event.date);
    const endDate = new Date(event.date);
    
    const startHours = Math.floor(event.startMinutes / 60);
    const startMins = event.startMinutes % 60;
    startDate.setHours(startHours, startMins, 0, 0);
    
    const endHours = Math.floor(event.endMinutes / 60);
    const endMins = event.endMinutes % 60;
    endDate.setHours(endHours, endMins, 0, 0);
    
    // Backend examples use arbitrary fields like `begin` / `end`.
    // We'll follow that convention and also send title/description.
    const eventData = {
        type: event.type || "arrangement",
        begin: startDate.toISOString(),
        end: endDate.toISOString(),
        title: event.header || "Untitled Event",
        description: event.description || "",
        location: event.location || "",
        guests_list: ((event.type === "arrangement" || !event.type) ? (event.guests_list || null) : null)
    };

    if (!event.type || event.type === "arrangement") {
        eventData['link'] = event.link || null
    }
    else if (event.type === "task") {
        eventData['done'] = false
        eventData['deadline'] = (event.deadline ? event.deadline.toISOString() : null)
    }

    return eventData
}


export function convert_event_to_frontend_format(event, {calculate_pos=true, log=true}) {
    const rawStart = event.start_time || event.begin;
    const rawEnd = event.end_time || event.end;

    const startTime = new Date(rawStart);
    const endTime = new Date(rawEnd);
    
    const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
    const endMinutes = endTime.getHours() * 60 + endTime.getMinutes();
    
    if (log) {
        console.log('[DayCalendar] Converted event:', event.title, 'time:', startMinutes, '-', endMinutes);
    }

    const eventMainFields = {
        // Mongo documents use _id; normalize to id for frontend
        id: event._id || event.id,
        backendId: event.originalId || event.id ,
        originalId: event.originalId || event.id,
        date: startTime,
        startMinutes,
        endMinutes,
        isPopupOpen: false,
        header: event.title || "",
        description: event.description || "",
        location: event.location || "",
        calendarId: event.calendarId
    }
    
    if (calculate_pos) {
        const { y, height } = calculate_height_and_y(startMinutes, endMinutes)
        
        return {
            ...eventMainFields,
            y,
            height,
        };
    }

    return eventMainFields
}

export async function update_event(event, dispatch, currentCalendarId) {
    console.log('[update_event] called! currentCalendarId:', currentCalendarId, 
                'event to create:', event);
    try {
        console.log('Updating event:', event.backendId);
        
        // Use the new date if provided, otherwise use the original event date
        const eventDate = event.date;
        
        // Convert minutes to ISO date strings for backend
        const startDate = new Date(eventDate);
        const endDate = new Date(eventDate);
        
        const startHours = Math.floor(event.startMinutes / 60);
        const startMins = event.startMinutes % 60;
        startDate.setHours(startHours, startMins, 0, 0);
        
        const endHours = Math.floor(event.endMinutes / 60);
        const endMins = event.endMinutes % 60;
        endDate.setHours(endHours, endMins, 0, 0);
        
        const updates = {
            title: event.header,
            description: event.description,
            start_time: startDate.toISOString(),
            end_time: endDate.toISOString(),
            begin: startDate.toISOString(),
            end: endDate.toISOString()
        };
        
        await dispatch(updateExistingEvent({
            calendarId: event.calendarId || currentCalendarId,
            eventId: event.backendId,
            updates
        })).unwrap();

        
        // Refetch to ensure sync
        dispatch(fetchCalendarEvents(event.calendarId || currentCalendarId));
    } 
    catch (error) {
        console.error('Failed to update event:', error);
        alert("Failed to update event. Please try again.");
    }
}


export async function create_event(event, dispatch, currentCalendarId) {

    console.log('[create_event] called! currentCalendarId:', currentCalendarId, 
                'event to create:', event);
    
    // Save to backend
    if (currentCalendarId && event) {
        try {
            console.log('[create_event] Saving event to calendar:', currentCalendarId);
            console.log('[create_event] Event data to save:', event);
            
            // Wait for backend save to complete
            const result = await dispatch(createNewEvent({ 
                calendarId: currentCalendarId, 
                "eventData": event 
            })).unwrap();
            
            console.log('[create_event] Event saved successfully:', result);
            
            // Refetch events to ensure we have the latest data from backend
            console.log('[create_event] Refetching events after save...');
            dispatch(fetchCalendarEvents(currentCalendarId));
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error("[create_event] Failed to save event:", error);
            alert("Failed to save event. Please try again.");
        }
    }
    else {
        console.log('[create_event] Cannot save: no calendar selected or no event in creation');
    }
}

export function has_rights_to_modify_event(eventCalendarId, internalCalendar, externalCalendars) {
    const internalCalendarsIds = new Set(internalCalendar.map(cal => cal._id))
    const editableExternalCalendarsIds = new Set(externalCalendars.filter(
        cal => (eventCalendarId in cal.editors && cal.editors[eventCalendarId])
    ).map(cal => cal._id))

    return internalCalendarsIds.has(eventCalendarId) || editableExternalCalendarsIds.has(eventCalendarId)
}

export function get_calendar_name_by_id(calendar_id, internalCalendars, externalCalendars) {
    const currentCalendar = [...internalCalendars, ...externalCalendars].filter(
        cal => cal._id === calendar_id
    )[0]

    return (currentCalendar ? currentCalendar["name"] : "Not loaded")
}