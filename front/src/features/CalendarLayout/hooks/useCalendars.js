import { fetchUserCalendars } from "@/store/calendarSlice";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";


export default function useCalendars(componentName) {
    const dispatch = useDispatch()
    const currentCalendarId = useSelector((state) => state.calendar.currentCalendarId);
    const internalCalendars = useSelector((state) => state.calendar.internalCalendars);
    const externalCalendars = useSelector((state) => state.calendar.externalCalendars);

    // Fetch user's calendars on mount
    useEffect(() => {
        console.log(`[${componentName}] Component mounted, fetching user calendars...`);
        dispatch(fetchUserCalendars());
    }, [dispatch]);


    // Debug: log currentCalendarId whenever it changes
    useEffect(() => {
        console.log(`[${componentName}]  currentCalendarId changed to:`, currentCalendarId);
    }, [currentCalendarId]);


    // Create a map of calendarId -> color for quick lookup
    const calendarColorMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.color || '#1a73e8'; // Default to blue if no color
        });
        return map;
    }, [internalCalendars, externalCalendars]);
    

    // Create a map of calendarId -> name for quick lookup
    const calendarNameMap = useMemo(() => {
        const map = {};
        [...internalCalendars, ...externalCalendars].forEach(cal => {
            map[cal.id] = cal.name || 'Unknown Calendar'; // Default name if no name
        });
        return map;
    }, [internalCalendars, externalCalendars]);

    let user = useSelector((state) => state.auth.user)

    const user_id = user["_id"]

    const editable_calendars_ids = new Set([...internalCalendars, ...externalCalendars.filter(
        cal => user_id in cal.editors && cal.editors[user_id]
    )].map(cal => cal._id))


    return {currentCalendarId, calendarColorMap, calendarNameMap, editable_calendars_ids}
}