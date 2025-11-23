import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import GoogleCalendarLayout from "../../components/GoogleCalendarLayout/GoogleCalendarLayout"

export default function DayCalendarPage() {
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const viewParam = searchParams.get('view');

    useEffect(() => {
        if (!user) {
            navigate("/");
        }
    }, [user, navigate]);

    if (!user) {
        return null;
    }

    // Get initial view from URL parameter, default to 'Day'
    const initialView = viewParam && ['Day', 'Week', 'Month', 'Year'].includes(viewParam) ? viewParam : 'Day';

    return (
        <GoogleCalendarLayout initialView={initialView} />
    )
}