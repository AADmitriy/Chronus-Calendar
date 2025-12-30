import { getMinutesDiff } from "./time_functions";
import { calculate_height_and_y } from "./slot_position_functions";



export default function convertEventToFrontendFormat(
    {event, editable_calendars_ids=[], calculate_pos=false, log=false, componentName=""}) {
    const rawStart = event.start_time || event.begin;
    const rawEnd = event.end_time || event.end;

    const startTime = new Date(rawStart);
    const endTime = new Date(rawEnd);
    
    const startMinutes = startTime.getHours() * 60 + startTime.getMinutes();
    const endMinutes = startMinutes + getMinutesDiff(startTime, endTime)

    const currentDay = new Date(startTime);
    currentDay.setHours(0, 0, 0, 0);
    
    if (log) {
        console.log(`[${componentName}] Converted event:`, event.title, 'time:', startMinutes, '-', endMinutes);
    }

    const eventMainFields = {
        // Mongo documents use _id; normalize to id for frontend
        id: `${event._id || event.id}-${currentDay.getTime()}`,
        type: event.type || "arrangement",
        backendId: event._id || event.id,
        originalId: event._id || event.id,
        date: new Date(currentDay),
        startMinutes,
        endMinutes,
        deadline: (event.type === "task" && event.deadline ? new Date(event.deadline) : null),
        isPopupOpen: false,
        header: event.title || "",
        description: event.description || "",
        location: event.location || "",
        calendarId: event.calendarId,
        editable: editable_calendars_ids.has(event.calendarId),
        guests_list: event.guests_list,
        link: event.link || "",
        done: event.done || ""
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
