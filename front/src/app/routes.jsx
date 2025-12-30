import { Route, Routes } from "react-router-dom";
import LandingPage from "@/pages/LandingPage";
import Home from "@/pages/Home";
import ProfilePage from "@/pages/ProfilePage";
import RegistrationPage from "@/pages/RegistrationPage";
import CalendarPage from '@/pages/CalendarPage';
import PasswordRecoveryPage from '@/pages/PasswordRecoveryPage';
import EventCreatePage from '@/pages/EventCreatePage';


export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/home" element={<Home />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/registration" element={<RegistrationPage />} />
            <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/event_create" element={<EventCreatePage/>} />
        </Routes>
    )
}