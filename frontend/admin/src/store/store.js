import { configureStore } from "@reduxjs/toolkit";
import authReducer from './slice/authSlice.js';

// redux-persist
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage"; // dùng localStorage

// Cấu hình persist
const authPersistConfig = {
    key: "auth",
    storage,
};

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);

export const store = configureStore({
    reducer: {
        auth: persistedAuthReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
    devTools: import.meta.env.VITE_ENV !== 'production',
});

// Tạo persistor
export const persistor = persistStore(store);
