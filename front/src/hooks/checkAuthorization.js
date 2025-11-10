import {createAsyncThunk} from "@reduxjs/toolkit";
import {logout, showLoginModal, updateToken} from "../store/authSlice.js";
import {useDispatch, useSelector} from "react-redux";
import {useEffect} from "react";
import {refreshToken} from "../apiSevises/authorization.js";


const fetchRefresh = createAsyncThunk(
    "refresh/fetch",
    async (_, { dispatch }) => {
        const res = await refreshToken();
        dispatch(updateToken({ token: res.token }));
    }
);


    export default function useCheck() {
        const dispatch = useDispatch();
        const user = useSelector((state) => state.auth.user);
        const token = useSelector((state) => state.auth.token);

        useEffect(() => {
            if (!user) {
                return;
            }
            
            // If we have a token, we probably just logged in - skip immediate refresh
            // Only refresh if we don't have a token (e.g., page reload with user in localStorage)
            if (!token) {
                dispatch(fetchRefresh())
                    .unwrap()
                    .then(() => {
                        // console.log("Token refreshed");
                    })
                    .catch((error) => {
                        console.error("Failed to refresh token:", error);
                        dispatch(logout());
                        dispatch(showLoginModal(true))
                    });
            }
        }, [user, token, dispatch]);

}