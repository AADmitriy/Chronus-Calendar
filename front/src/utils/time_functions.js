export function formatTimeFromMinutes(minutes) {
    const hour = Math.floor(minutes / 60);
    const min = minutes % 60;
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