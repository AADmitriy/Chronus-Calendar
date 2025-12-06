import { createSlice } from "@reduxjs/toolkit";

// Get initial snow state from localStorage or default to true (always snowing)
const getInitialSnow = () => {
    if (typeof window !== 'undefined') {
        const savedSnow = localStorage.getItem('snowEnabled');
        // If user has explicitly set it, use that value, otherwise default to true
        if (savedSnow !== null) {
            return savedSnow === 'true';
        }
        return true; // Default to enabled
    }
    return true; // Default to enabled
};

const initialState = {
    enabled: getInitialSnow(),
};

const snowSlice = createSlice({
    name: "snow",
    initialState,
    reducers: {
        toggleSnow: (state) => {
            state.enabled = !state.enabled;
            // Save to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('snowEnabled', state.enabled.toString());
            }
        },
        setSnow: (state, action) => {
            state.enabled = action.payload;
            // Save to localStorage
            if (typeof window !== 'undefined') {
                localStorage.setItem('snowEnabled', action.payload.toString());
            }
        },
    },
});

export const { toggleSnow, setSnow } = snowSlice.actions;
export default snowSlice.reducer;

