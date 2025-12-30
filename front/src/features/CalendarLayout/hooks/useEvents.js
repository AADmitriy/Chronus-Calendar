import { useEffect } from "react";



export default function useEvents(startDate, endDate, visibleCalendars, token, componentName, allEvents) {
    const prevTokenRef = useRef(token);
    
    // Fetch events for all visible calendars
    // Also refetch when token changes (e.g., after token refresh)
    useEffect(() => {
        const visibleCalendarIds = Object.keys(visibleCalendars).filter(
            calId => visibleCalendars[calId] !== false
        );
        
        console.log(`[${componentName}] Visible calendars:`, visibleCalendarIds);
        
        const tokenWasRefreshed = prevTokenRef.current && token && prevTokenRef.current !== token;
        
        visibleCalendarIds.forEach(calId => {
            if (!allEvents[calId] || tokenWasRefreshed) {
                console.log(`[${componentName}] Fetching events for calendar:`, calId, tokenWasRefreshed ? '(token refreshed)' : '');
                dispatch(fetchCalendarEvents(calId));
            }
        });
        
        // Update previous token reference
        prevTokenRef.current = token;
    }, [visibleCalendars, dispatch, allEvents, token]);
}