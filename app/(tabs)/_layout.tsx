import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

export default function TabLayout() {
    const { colorScheme } = useColorScheme();
    const isDark = colorScheme === 'dark';

    return (
        <Tabs screenOptions={{
            headerShown: false,
            tabBarStyle: {
                backgroundColor: isDark ? '#020617' : '#ffffff',
                borderTopColor: isDark ? '#1e293b' : '#f1f5f9',
                height: 65,
                paddingBottom: 10,
                paddingTop: 10,
            },
            tabBarActiveTintColor: '#3b82f6',
            tabBarInactiveTintColor: '#94a3b8',
            tabBarLabelStyle: {
                fontSize: 10,
                fontWeight: 'bold',
            }
        }}>
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Inicio',
                    tabBarIcon: ({ color }) => <MaterialIcons name="home" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'Resultados',
                    tabBarIcon: ({ color }) => <MaterialIcons name="history" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="support"
                options={{
                    title: 'Ayuda',
                    tabBarIcon: ({ color }) => <MaterialIcons name="help-outline" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Perfil',
                    tabBarIcon: ({ color }) => <MaterialIcons name="person-outline" size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}
