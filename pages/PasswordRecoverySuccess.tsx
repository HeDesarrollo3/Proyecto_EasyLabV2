import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const PasswordRecoverySuccess: React.FC = () => {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 items-center justify-center p-6">
            <View className="w-full max-w-md items-center">
                <Text className="text-3xl font-black text-red-600 mb-12 tracking-tighter">EasyLab</Text>

                <View className="w-full bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl p-10 items-center border border-slate-50 dark:border-slate-800">
                    <View className="w-24 h-24 bg-green-50 dark:bg-green-900/20 rounded-full items-center justify-center mb-6 shadow-xl shadow-green-500/10">
                        <MaterialIcons name="check-circle" size={56} color="#22c55e" />
                    </View>

                    <View className="items-center mb-10">
                        <Text className="text-2xl font-black text-slate-900 dark:text-white mb-3 text-center">¡Contraseña actualizada!</Text>
                        <Text className="text-slate-500 text-center leading-relaxed">
                            Tu contraseña ha sido cambiada exitosamente. Ahora puedes iniciar sesión con tus nuevas credenciales.
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.replace('/login')}
                        className="w-full bg-red-600 py-4 rounded-2xl items-center justify-center shadow-xl shadow-red-600/20"
                    >
                        <Text className="text-white font-black uppercase tracking-widest text-sm">Ir al Inicio de Sesión</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

export default PasswordRecoverySuccess;
