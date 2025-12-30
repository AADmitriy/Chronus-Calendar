import './App.css'

import useCheck from "./checkAuthorization.js";

import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import SnowEffect from "@/components/common/SnowEffect";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { GlobalModalProvider } from "@/components/GlobalModal/GlobalModalContext.jsx";


import AppRoutes from "./routes.jsx"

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
                <link rel="icon" href="/favicon_no_bg.svg" />
            </header>
            <main className="main-content-wrapper">
                <AppRoutes />
            </main>
            <Footer/>
        </div>
    );
}

function App(){
    return (
        <GlobalModalProvider>
            <AppContent />
        </GlobalModalProvider>
    );
}

export default App
