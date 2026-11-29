import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';
export const AuthContext = createContext({});
// Hook to access authentication state and actions
export const useAuth = () => useContext(AuthContext);
// Provides authentication state and actions across the app
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    // Restores user session from SecureStore when the app starts (max ~2.5s so splash stays 2-3s)
    const loadStoredUser = async () => {
        const minSplashDelay = new Promise((resolve) => setTimeout(resolve, 2200));
        try {
            const token = await SecureStore.getItemAsync('authToken');
            if (token) {
                const [res] = await Promise.all([
                    apiClient.get('/auth/me', { timeout: 2500 }),
                    minSplashDelay,
                ]);
                setUser(res.data.user);
            }
            else {
                await minSplashDelay;
            }
        }
        catch (error) {
            await SecureStore.deleteItemAsync('authToken');
            setUser(null);
            await minSplashDelay;
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadStoredUser();
    }, []);
    // Logs in an existing user and stores the JWT securely
    const login = async (email, password) => {
        const res = await apiClient.post('/auth/login', { email, password });
        await SecureStore.setItemAsync('authToken', res.data.token);
        setUser(res.data.user);
        return res.data.user;
    };
    // Registers a new user (Step 1) and stores the JWT securely
    const register = async (name, email, phone, password) => {
        const res = await apiClient.post('/auth/register', { name, email, phone, password });
        await SecureStore.setItemAsync('authToken', res.data.token);
        setUser(res.data.user);
        return res.data.user;
    };
    // Refreshes the logged-in user's profile and counts from the server
    const refreshUser = async () => {
        try {
            const res = await apiClient.get('/auth/me');
            setUser(res.data.user);
        }
        catch (_) { }
    };
    // Updates profile fields (birthday, profilePic) on the server and local state
    const updateProfile = async (updates) => {
        const res = await apiClient.put('/auth/profile', updates);
        setUser(res.data.user);
        return res.data.user;
    };
    // Marks Step 2 onboarding as finished on the server and in local state
    const completeOnboarding = async () => {
        const res = await apiClient.put('/auth/onboarding-complete');
        setUser(res.data.user);
    };
    // Clears the stored JWT and logs out the user
    const logout = async () => {
        await SecureStore.deleteItemAsync('authToken');
        setUser(null);
    };
    return (<AuthContext.Provider value={{
            user,
            loading,
            login,
            register,
            refreshUser,
            updateProfile,
            completeOnboarding,
            logout,
        }}>
      {children}
    </AuthContext.Provider>);
};
