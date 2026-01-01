import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    token: localStorage.getItem("access_token") || null,
    user: null,
    cart: null,
    userUpdatedTrigger: 0,
    cartUpdatedTrigger: 0,
    filterUpdatedTrigger: 0,
    isAuthenticated: localStorage.getItem("access_token") ? true : false,

    chat: {
        isOpen: false,
        supplier: null,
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
            state.cart = action.payload.cart;
            state.isAuthenticated = true;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
            state.cart = null;
            state.isAuthenticated = false;
            localStorage.removeItem("access_token");
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },

        cartUpdated: (state) => {
            state.cartUpdatedTrigger = Date.now();
        },
        filterUpdated: (state) => {
            state.filterUpdatedTrigger = Date.now();
        },
        userUpdated: (state, action) => {
            state.user = {
                ...state.user,
                ...action.payload.user
            };
            state.userUpdatedTrigger = Date.now();
        },

        /* ================= CHAT ================= */
        openSellerChat: (state, action) => {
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
        generalSettingUpdate: (state, action) => {
            state.general = action.payload;
        },
    },
});

export const { loginSuccess, logout, setUser, cartUpdated, userUpdated, filterUpdated, openSellerChat, closeChat, setConversationId, generalSettingUpdate } = authSlice.actions;
export default authSlice.reducer;
