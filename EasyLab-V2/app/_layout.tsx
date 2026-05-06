import { useEffect, useState, useRef } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import "../global.css";
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ServiceProvider } from '../context/ServiceContext';
import { useColorScheme } from 'nativewind';
import {
    ThemeProvider,
    DarkTheme,
    DefaultTheme
} from '@react-navigation/native';
import { View, Animated, StyleSheet } from 'react-native';
import SimpleLoading from '../components/SimpleLoading';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { NotificationProvider } from '../context/NotificationContext';

function NavigationGuard({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        // No redirigimos mientras carga o si estamos en la pantalla de inicio (splash)
        if (isLoading || (segments[0] as string) === 'index' || !segments[0]) return;

        const inAuthGroup = segments[0] === '(auth)';
        const currentRoute = segments[segments.length - 1];
        const publicRoutes = ['login', 'register-1', 'register-2', 'register-3', 'register-success', 'recover-1', 'recover-2', 'recover-3', 'recover-success'];
        const isPublicRoute = inAuthGroup || publicRoutes.includes(currentRoute as string);

        if (!isAuthenticated && !isPublicRoute) {
            router.replace('/login');
        } else if (isAuthenticated && isPublicRoute) {
            router.replace('/home');
        }
    }, [isAuthenticated, isLoading, segments]);

    return <>{children}</>;
}

export default function RootLayout() {
    const { setColorScheme } = useColorScheme();

    useEffect(() => {
        // Force light mode on mount
        setColorScheme('light');
    }, []);

    return (
        <SafeAreaProvider>
            <AuthProvider>
                <NotificationProvider>
                    <ServiceProvider>
                        <ThemeProvider value={DefaultTheme}>
                            <NavigationGuard>
                                <Stack screenOptions={{ headerShown: false }}>
                                    {/* index es la pantalla inicial por defecto */}
                                    <Stack.Screen name="index" options={{ headerShown: false }} />
                                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                                    <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                                    <Stack.Screen name="new-order-1" options={{ presentation: 'modal' }} />
                                    <Stack.Screen name="new-order-2" options={{ presentation: 'modal' }} />
                                    <Stack.Screen name="order-success" options={{ gestureEnabled: false }} />
                                </Stack>
                            </NavigationGuard>
                        </ThemeProvider>
                    </ServiceProvider>
                </NotificationProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}
