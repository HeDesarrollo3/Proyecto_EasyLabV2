import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

interface BottomNavProps {
    activePath: string;
}

const BottomNav: React.FC<BottomNavProps> = ({ activePath }) => {
    const router = useRouter();

    const navItems = [
        { label: 'Inicio', icon: 'home', path: '/home' },
        { label: 'Resultados', icon: 'description', path: '/history' },
        { label: 'Sedes', icon: 'location-on', path: '/lab-sedes' },
        { label: 'Perfil', icon: 'person', path: '/profile' },
    ];

    return (
        <View className="absolute bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex-row justify-around items-center h-20 px-4 pb-4">
            {navItems.map((item) => {
                const isActive = activePath === item.path;
                return (
                    <TouchableOpacity
                        key={item.path}
                        onPress={() => router.push(item.path as any)}
                        className="flex-col items-center gap-1"
                    >
                        <MaterialIcons
                            name={item.icon as any}
                            size={24}
                            color={isActive ? '#3b82f6' : '#94a3b8'}
                        />
                        <Text className={`text-[10px] ${isActive ? 'font-bold text-blue-600' : 'font-medium text-slate-400'}`}>
                            {item.label}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

export default BottomNav;
