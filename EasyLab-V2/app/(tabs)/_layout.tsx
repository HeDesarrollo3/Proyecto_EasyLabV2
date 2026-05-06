import { Tabs } from 'expo-router';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';

export default function TabLayout() {
    const { colorScheme } = useColorScheme();
    const insets = useSafeAreaInsets();
    const isDark = colorScheme === 'dark';

    // Optimizamos la altura para que se sienta espaciosa pero funcional
    const tabHeight = Platform.OS === 'ios' ? 65 + insets.bottom : 75;

    return (
        <Tabs screenOptions={{
            headerShown: false,
            tabBarStyle: {
                backgroundColor: isDark ? '#020617' : '#ffffff',
                borderTopColor: isDark ? '#1e293b' : '#f1f5f9',
                height: tabHeight,
                paddingBottom: Platform.OS === 'ios' ? insets.bottom : 12,
                paddingTop: 12,
                // Añadimos una sombra muy sutil para elevar la barra (Efecto Elevate)
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.05,
                shadowRadius: 10,
                elevation: 20,
            },
            // Usamos un azul más "Médico/Profesional" o el rojo corporativo
            tabBarActiveTintColor: isDark ? '#60a5fa' : '#2563eb',
            tabBarInactiveTintColor: '#94a3b8',
            tabBarLabelStyle: {
                fontSize: 11, // Un punto más para legibilidad
                fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
                fontWeight: '600',
                marginTop: 4,
            }
        }}>
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "home" : "home-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'Resultados',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "analytics" : "analytics-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="support"
                options={{
                    title: 'Ayuda',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "help-circle" : "help-circle-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? "person" : "person-outline"}
                            size={24}
                            color={color}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}