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

export function formatMinutesTo12Clock(minutes, with_label) {
    const isAM = isMinutesAM(minutes)
    let minutes_12clock = minutes % (13 * 60)

    if (minutes >= 13 * 60) {
        minutes_12clock += 60
    }
    else if (isAM && minutes < 60) {
        minutes_12clock += 12 * 60
    }

    return formatTimeFromMinutes(minutes_12clock) + (with_label ? (isAM ? "AM" : "PM" ) : "")
}

export function formatTimeRangeMinutes(startMinutes, endMinutes) {
    const isStartAM = isMinutesAM(startMinutes)
    const isEndAM = isMinutesAM(endMinutes)

    if (isStartAM === isEndAM) {
        return formatMinutesTo12Clock(startMinutes, false) + " - "
               + formatMinutesTo12Clock(endMinutes, true)
    }
    return formatMinutesTo12Clock(startMinutes, true) + " - "
            + formatMinutesTo12Clock(endMinutes, true)
}

export function beautify_date(date) {
    const day_of_month = date.getDate()
    const day_of_week = get_name_of_week_day(date)
    const monthName = get_name_of_month(date);

    return `${day_of_week}, ${day_of_month} ${monthName}`
}

export function beautify_date_short(date) {
    const day_of_month = date.getDate()
    const monthName = get_name_of_month(date);
    const year = date.getFullYear()

    return `${day_of_month} ${monthName.slice(0, 3)} ${year}`
}

export function getMinutesDiff(date1, date2) {
    const ms1 = date1.getTime();
    const ms2 = date2.getTime();
    const diffMs = Math.abs(ms2 - ms1);
    const diffMinutes = diffMs / 60000;
    return diffMinutes;
}