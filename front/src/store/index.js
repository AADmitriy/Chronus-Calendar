import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import usersReducer, {avatarListenerMiddleware} from "./userSlice";
import calendarReducer from "./calendarSlice";
import themeReducer from "./themeSlice";
import snowReducer from "./snowSlice";
import {authMiddleware} from "./middleware/authCheck.js";



export const store = configureStore({
    reducer: {
        auth: authReducer,
        users: usersReducer,
        calendar: calendarReducer,
        theme: themeReducer,
        snow: snowReducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['api/call'],
                ignoredActionPaths: ['payload.request.options.body'],
            },
        })
            .prepend(avatarListenerMiddleware.middleware)
            .concat(authMiddleware),
});