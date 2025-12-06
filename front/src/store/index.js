import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import categoriesReducer from "./categSlice";
import postsReducer, {categListenerMiddleware} from "./postsSlice.js";
import usersReducer, {avatarListenerMiddleware} from "./userSlice";
import likesReducer from './likeSlice';
import commentReducer from "./commentSlice";
import calendarReducer from "./calendarSlice";
import themeReducer from "./themeSlice";
import snowReducer from "./snowSlice";
import {authMiddleware} from "./middleware/authCheck.js";



export const store = configureStore({
    reducer: {
        auth: authReducer,
        categories: categoriesReducer,
        posts: postsReducer,
        users: usersReducer,
        likes: likesReducer,
        comments: commentReducer,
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
            .prepend(categListenerMiddleware.middleware)
            .prepend(avatarListenerMiddleware.middleware)
            .concat(authMiddleware),
});