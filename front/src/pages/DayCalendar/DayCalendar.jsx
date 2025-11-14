import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import GoogleCalendarLayout from "../../components/GoogleCalendarLayout/GoogleCalendarLayout"

export default function DayCalendarPage() {
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
    }, [user, navigate]);

    if (!user) {
        return null;
    }

    return (
        <GoogleCalendarLayout />
    )
}