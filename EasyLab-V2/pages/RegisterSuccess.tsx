import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const RegisterSuccess: React.FC = () => {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 flex flex-col justify-center items-center p-6">
            <View className="w-full max-w-sm items-center">
                <View className="relative w-48 h-48 bg-green-50 dark:bg-green-900/20 rounded-full items-center justify-center mb-8">
                    <MaterialIcons name="verified" size={100} color="#10b981" />
                    <View className="absolute top-0 right-0 w-4 h-4 bg-red-600 rounded-full" />
                </View>

                <Text className="text-slate-900 dark:text-white tracking-tight text-3xl font-extrabold text-center mb-3">
                    ¡Bienvenido a EasyLab!
                </Text>
                <Text className="text-slate-500 dark:text-slate-400 text-base text-center leading-relaxed mb-10">
                    Tu cuenta ha sido creada exitosamente. Por favor inicia sesión para continuar.
                </Text>

                <TouchableOpacity
                    onPress={() => router.replace('/login')}
                    className="w-full bg-red-600 py-5 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg shadow-red-600/20"
                >
                    <Text className="text-white font-bold text-lg">Iniciar Sesión</Text>
                    <MaterialIcons name="login" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default RegisterSuccess;
