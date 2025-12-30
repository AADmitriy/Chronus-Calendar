
export default function isBackendEventInTimeRange(event, begin, end, componentName="") {
    // Backend may store times as start_time/end_time or begin/end
    const rawStart = event.start_time || event.begin;
    const rawEnd = event.end_time || event.end;

    if (!rawStart || !rawEnd) {
        console.log(`[${componentName}] Event skipped (no time fields):`, event);
        return false;
    }

    const eventStart = new Date(rawStart);
    const eventEnd = new Date(rawEnd);
    const matches = (
        begin <= eventStart && end >= eventEnd
    )
    
    if (!matches) {
        console.log(`[${componentName}] Event filtered out (different date):`, event.title, eventStart.toDateString());
    }

    return matches;
}