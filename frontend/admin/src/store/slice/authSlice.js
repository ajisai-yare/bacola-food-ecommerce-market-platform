import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    token: localStorage.getItem("access_token") || null,
    user: null,
    cart: null,
    isAuthenticated: localStorage.getItem("access_token") ? true : false,
    general: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginSuccess: (state, action) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem("access_token");
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
        generalSettingUpdate: (state, action) => {
            state.general = action.payload;
        },
    },
});

export const { loginSuccess, logout, setUser, generalSettingUpdate } = authSlice.actions;
export default authSlice.reducer;
