export function formatTimeFromMinutes(minutes) {
    const hour = Math.floor(minutes / 60);
    const min = minutes % 60;
    
    if (min === 0) {
        return `${hour}`;
    }
    return `${hour}:${min.toString().padStart(2, "0")}`;
}

export function get_name_of_week_day(date) {
    const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const day_name = weekday[date.getDay()];

    return day_name
}

export function get_name_of_month(date) {
    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const monthName = months[date.getMonth()];

    return monthName
}

export function formatHourLabel(h) {
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${hour12}${ampm}`;
}

function isMinutesAM(minutes) {
    return minutes < 12 * 60 || minutes >= 24 * 60
}

export function formatTimeRangeMinutes(startMinutes, endMinutes) {
    const isStartAM = isMinutesAM(startMinutes)
    const isEndAM = isMinutesAM(endMinutes)


    let startMinutes_12clock = startMinutes % (13 * 60)
    let endMinutes_12clock = endMinutes % (13 * 60)

    if (startMinutes >= 13 * 60) {
        startMinutes_12clock += 60
    }
    else if (isStartAM && startMinutes < 60) {
        startMinutes_12clock += 12 * 60
    }

    if (endMinutes >= 13 * 60) {
        endMinutes_12clock += 60
    }
    else if (isEndAM && endMinutes < 60) {
        endMinutes_12clock += 12 * 60
    }

    if (isStartAM === isEndAM) {
        return formatTimeFromMinutes(startMinutes_12clock) + " - " 
               + formatTimeFromMinutes(endMinutes_12clock) + (isStartAM ? "AM" : "PM" )
    }
    return formatTimeFromMinutes(startMinutes_12clock) + (isStartAM ? "AM" : "PM" ) + " - " 
            + formatTimeFromMinutes(endMinutes_12clock) + (isEndAM ? "AM" : "PM" )
}

export function beautify_date(date) {
    const day_of_month = date.getDate()
    const day_of_week = get_name_of_week_day(date)
    const monthName = get_name_of_month(date);

    return `${day_of_week}, ${day_of_month} ${monthName}`
}