import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import {createListenerMiddleware} from "@reduxjs/toolkit";
import {getUsers} from "../apiSevises/users.js";
import {getProfile} from "../apiSevises/users.js";


const initialState = {
    allUsers: null,
    showAvaPopup: false,
    newUser: false,
}

// Create listener middleware for avatar upload
export const avatarListenerMiddleware = createListenerMiddleware();

avatarListenerMiddleware.startListening({
    predicate: (action) => action.type === "avatar/uploadSuccess",
    effect: async (action, listenerApi) => {
        const state = listenerApi.getState();
        const userId = state.auth.user?._id;
        if (userId) {
            // Refresh profile after avatar upload
            listenerApi.dispatch(getProfile(userId, "profile/getSuccess"));
        }
    },
});

export const fetchUsers = createAsyncThunk(
    "users/fetch",
    async (_, {dispatch}) => {
        const data = await getUsers();
        dispatch(updateUsers(_processUsers(data.users)));
    }
);

const usersSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        updateUsers: (state, action) => {
            state.allUsers = action.payload;
        },
        updateShowAvaPopup: (state, action) => {
            state.showAvaPopup = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase("login/updateSuccess", (state) => {
                state.newUser = !state.newUser;
            })
            .addCase("profile/getSuccess", (state) => {
                state.newUser = !state.newUser;
            })

    },

});

function _processUsers(users){
    const res = {}
    users.forEach((user) => {
        res[user.id] = user;

    })
    return res;
}



export const {updateUsers, updateShowAvaPopup} = usersSlice.actions;
export default usersSlice.reducer;