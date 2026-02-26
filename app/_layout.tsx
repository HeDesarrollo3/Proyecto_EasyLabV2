import { Stack, useRouter, useSegments } from 'expo-router';
import "../global.css";
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ServiceProvider } from '../context/ServiceContext';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import {
    ThemeProvider,
    DarkTheme,
    DefaultTheme
} from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';

function NavigationGuard({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(auth)';
        const currentRoute = segments[segments.length - 1];
        const publicRoutes = ['login', 'register-1', 'register-2', 'register-3', 'register-success', 'recover-1', 'recover-2', 'recover-3', 'password-recovery-success'];
        const isPublicRoute = inAuthGroup || publicRoutes.includes(currentRoute as string);
        const isRoot = !segments[0] || segments[0] === 'index';

        if (!isAuthenticated && !isPublicRoute) {
            // Redirect to the login page if not authenticated and not on a public route
            router.replace('/login');
        } else if (isAuthenticated && (isPublicRoute || isRoot)) {
            // Redirect to home if authenticated and trying to access public screens or root
            router.replace('/home');
        }
    }, [isAuthenticated, isLoading, segments]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#3b82f6" />
            </View>
        );
    }

    return <>{children}</>;
}

export default function RootLayout() {
    const { setColorScheme } = useColorScheme();

    useEffect(() => {
        // Force light mode on mount
        setColorScheme('light');
    }, []);

    return (
        <AuthProvider>
            <ServiceProvider>
                <ThemeProvider value={DefaultTheme}>
                    <NavigationGuard>
                        <Stack screenOptions={{ headerShown: false }}>
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                            <Stack.Screen name="new-order-1" options={{ presentation: 'modal' }} />
                            <Stack.Screen name="new-order-2" options={{ presentation: 'modal' }} />
                            <Stack.Screen name="order-success" options={{ gestureEnabled: false }} />
                        </Stack>
                    </NavigationGuard>
                </ThemeProvider>
            </ServiceProvider>
        </AuthProvider>
    );
}
