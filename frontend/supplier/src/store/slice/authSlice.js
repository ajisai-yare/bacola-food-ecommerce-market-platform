import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    token: localStorage.getItem("access_token") || null,
    user: null,
    isAuthenticated: localStorage.getItem("access_token") ? true : false,

    /* ================= CHAT ================= */
    chat: {
        isOpen: false,
        supplier: null,
        conversationId: null,
    },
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
            state.token = null;
            state.user = null;
            state.isAuthenticated = false;
            localStorage.removeItem("access_token");
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
        /* ================= CHAT ================= */
        openChat: (state, action) => {
            state.chat.isOpen = true;
            if (action.payload !== undefined) {
                state.chat.supplier = action.payload;
            }
        },

        closeChat: (state) => {
            state.chat.isOpen = false;
        },

        setConversationId: (state, action) => {
            state.chat.conversationId = action.payload;
        },
        GeneralSettingsUpdate: (state, action) => {
            state.general = action.payload;
        }
    },
});

export const { loginSuccess, logout, setUser, openChat, closeChat, setConversationId, GeneralSettingsUpdate } = authSlice.actions;
export default authSlice.reducer;
