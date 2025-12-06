
import './App.css'

import Header from "./components/Header/Header.jsx";
import {BrowserRouter, Route, Routes} from "react-router-dom";
import LandingPage from "./pages/LandingPage/LandingPage.jsx";
import Home from "./pages/Home/Home.jsx";
import ProfilePage from "./pages/ProfilePage/ProfilePage.jsx";
import useCheck from "./hooks/checkAuthorization.js";
import QuestionPage from "./pages/Question/Question.jsx";
import RegistrationPage from "./pages/RegistrationPage/RegistrationPage.jsx";
import AskQuestionPage from "./pages/Question/AskQuestion.jsx";
import Footer from "./components/Futer/Footer.jsx";
import DayCalendarPage from './pages/DayCalendar/DayCalendar';
import WeekCalendarPage from './pages/WeekCalendar/WeekCalendarPage';
import PasswordRecoveryPage from './pages/PasswordRecoveryPage/PasswordRecoveryPage.jsx';
import { useSelector } from "react-redux";
import { useEffect } from "react";
import EventCreatePage from './pages/EventCreatePage/EventCreatePage';
import { GlobalModalProvider } from "./components/GlobalModal/GlobalModalContext.jsx";
import SnowEffect from "./components/SnowEffect/SnowEffect.jsx";

function AppContent(){
    useCheck();
    const theme = useSelector((state) => state.theme.theme);
    const snowEnabled = useSelector((state) => state.snow.enabled);

    // Apply theme class to document root
    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    return (
        <div className="app-container">
            {snowEnabled && <SnowEffect />}
            <Header />
            <div id="modal"></div>
            <header>
                <link rel="icon" href="../public/favicon.svg" />
            </header>
            <main className="main-content-wrapper">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/registration" element={<RegistrationPage />} />
                    <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
                    <Route path="/question" element={<AskQuestionPage />} />
                    <Route path="/question/:id" element={<QuestionPage />} />
                    <Route path="/calendar" element={<DayCalendarPage />} />
                    <Route path="/event_create" element={<EventCreatePage/>} />
                    <Route path="/week_calendar" element={<WeekCalendarPage />} />
                </Routes>
            </main>
            <Footer/>
        </div>
    );
}

function App(){
    return (
        <GlobalModalProvider>
            <BrowserRouter>
                <AppContent />
            </BrowserRouter>
        </GlobalModalProvider>
    );
}

export default App
