import { createSlice } from "@reduxjs/toolkit";

// Get initial theme from localStorage or default to 'dark'
const getInitialTheme = () => {
    if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme || 'dark';
    }
    return 'dark';
};

const initialState = {
    theme: getInitialTheme(), // 'dark' or 'light'
};

const themeSlice = createSlice({
    name: "theme",
    initialState,
    reducers: {
        toggleTheme: (state) => {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            // Save to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('theme', state.theme);
            }
        },
        setTheme: (state, action) => {
            state.theme = action.payload;
            // Save to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('theme', action.payload);
            }
        },
    },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer;









