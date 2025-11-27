
import './App.css'

import Header from "./components/Header/Header.jsx";
import {BrowserRouter, Route, Routes} from "react-router-dom";
import Home from "./pages/Home/Home.jsx";
import ProfilePage from "./pages/ProfilePage/ProfilePage.jsx";
import useCheck from "./hooks/checkAuthorization.js";
import QuestionPage from "./pages/Question/Question.jsx";
import RegistrationPage from "./pages/RegistrationPage/RegistrationPage.jsx";
import AskQuestionPage from "./pages/Question/AskQuestion.jsx";
import SearchPage from "./pages/Search/SearcPage.jsx";
import Footer from "./components/Futer/Footer.jsx";
import DayCalendarPage from './pages/DayCalendar/DayCalendar';
import WeekCalendarPage from './pages/WeekCalendar/WeekCalendarPage';
import PasswordRecoveryPage from './pages/PasswordRecoveryPage/PasswordRecoveryPage.jsx';
import EventCreatePage from './pages/EventCreatePage/EventCreatePage';



function App(){
    useCheck();
    return (
        <BrowserRouter>
            <div className="app-container">
                <Header />
                <div id="modal"></div>
                <main className="main-content-wrapper">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/registration" element={<RegistrationPage />} />
                        <Route path="/password-recovery" element={<PasswordRecoveryPage />} />
                        <Route path="/question" element={<AskQuestionPage />} />
                        <Route path="/search" element={<SearchPage />} />
                        <Route path="/question/:id" element={<QuestionPage />} />
                        <Route path="/calendar" element={<DayCalendarPage />} />
                        <Route path="/event_create" element={<EventCreatePage/>} />
                        <Route path="/week_calendar" element={<WeekCalendarPage />} />
                    </Routes>
                </main>
                <Footer/>
            </div>
        </BrowserRouter>
    );
}

export default App
