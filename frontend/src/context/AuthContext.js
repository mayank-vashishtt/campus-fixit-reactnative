import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { API_URL } from '../constants';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [userToken, setUserToken] = useState(null);

    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/auth/login`, {
                email,
                password,
            });

            console.log('Login success data:', response.data);
            const userInfo = response.data;
            setUser(userInfo);
            setUserToken(userInfo.token);
            await SecureStore.setItemAsync('userInfo', JSON.stringify(userInfo));
            await SecureStore.setItemAsync('userToken', userInfo.token);
        } catch (error) {
            console.error('Login error', error.response?.data || error);
            throw error; // Re-throw to handle in UI
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name, email, password, role = 'student', department) => {
        setIsLoading(true);
        try {
            const response = await axios.post(`${API_URL}/auth/register`, {
                name,
                email,
                password,
                role,
                department
            });

            const userInfo = response.data;
            setUser(userInfo);
            setUserToken(userInfo.token);
            await SecureStore.setItemAsync('userInfo', JSON.stringify(userInfo));
            await SecureStore.setItemAsync('userToken', userInfo.token);
        } catch (error) {
            console.log('Register error', error.response?.data || error);
             throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        setUserToken(null);
        setUser(null);
        await SecureStore.deleteItemAsync('userInfo');
        await SecureStore.deleteItemAsync('userToken');
        setIsLoading(false);
    };

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            let userInfo = await SecureStore.getItemAsync('userInfo');
            let token = await SecureStore.getItemAsync('userToken');

            if (userInfo && token) {
                setUserToken(token);
                setUser(JSON.parse(userInfo));
            }
        } catch (e) {
            console.log(`isLoggedIn warning: ${e}`);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        isLoggedIn();
    }, []);

    return (
        <AuthContext.Provider value={{ login, register, logout, isLoading, userToken, user }}>
            {children}
        </AuthContext.Provider>
    );
};
