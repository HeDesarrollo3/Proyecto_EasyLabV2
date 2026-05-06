import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { APP_ASSETS } from '../constants/Config';

const PasswordRecoveryStep3: React.FC = () => {
    const router = useRouter();
    const { resetPassword } = useAuth();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Requisitos de la contraseña:
     * - Mínimo 8 caracteres
     * - Una mayúscula
     * - Un número o símbolo
     * - Coincidir con la confirmación
     */
    const getValidationState = () => {
        return {
            minLength: password.length >= 8,
            hasUpper: /[A-Z]/.test(password),
            hasNumberOrSpecial: /[0-9!@#$%^&*]/.test(password),
            matches: password === confirmPassword && password.length > 0
        };
    };

    const validation = getValidationState();
    const isAllValid = validation.minLength && validation.hasUpper && validation.hasNumberOrSpecial && validation.matches;

    const handleResetPassword = async () => {
        if (!isAllValid || isLoading) return;

        setIsLoading(true);
        const result = await resetPassword(password);
        setIsLoading(false);

        if (result.success) {
            router.push('/recover-success' as any);
        } else {
            // Manejo de intentos agotados o código expirado
            if (result.message?.toLowerCase().includes("demasiados") || result.message?.toLowerCase().includes("expirado") || result.message?.toLowerCase().includes("nuevo código")) {
                Alert.alert("Error de Seguridad", result.message, [
                    { text: "Solicitar Nuevo", onPress: () => router.replace('/recover-1') }
                ]);
            } else {
                Alert.alert("Error", result.message || "No se pudo actualizar la contraseña.");
            }
        }
    };

    const ValidationItem = ({ label, isValid }: { label: string, isValid: boolean }) => (
        <View className="flex-row items-center gap-3 py-1">
            <MaterialIcons
                name={isValid ? "check-circle" : "radio-button-unchecked"}
                size={18}
                color={isValid ? "#10b981" : "#cbd5e1"}
            />
            <Text className={`text-sm ${isValid ? "text-slate-900 dark:text-white font-medium" : "text-slate-400"}`}>
                {label}
            </Text>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
                    <View className="items-center mt-8 gap-y-2">
                        <View className="w-24 h-24 bg-white rounded-3xl items-center justify-center shadow-2xl overflow-hidden p-2">
                            <Image
                                source={APP_ASSETS.LOGO_CIRCULAR}
                                className="w-full h-full"
                                resizeMode="contain"
                            />
                        </View>
                        <Text className="text-4xl font-bold tracking-tight">
                            <Text className="text-red-600">Easy</Text><Text className="text-slate-800 dark:text-white">lab</Text>
                        </Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 mt-10">
                        <View className="flex-row items-center justify-between mb-8">
                            <View className="flex-row items-center gap-2">
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                                <View className="w-8 h-2 rounded-full bg-red-600" />
                            </View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Paso 3 de 3</Text>
                        </View>

                        <View className="mb-6">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Nueva Clave</Text>
                            <Text className="text-sm text-slate-500 mt-1">Establece tu nueva contraseña de acceso.</Text>
                        </View>

                        <View className="gap-y-5">
                            <View>
                                <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Contraseña</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="lock" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-12 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        placeholder="Mínimo 8 caracteres"
                                        secureTextEntry={!showPass}
                                        value={password}
                                        onChangeText={setPassword}
                                    />
                                    <TouchableOpacity onPress={() => setShowPass(!showPass)} className="absolute right-4 top-3.5">
                                        <MaterialIcons name={showPass ? 'visibility' : 'visibility-off'} size={20} color="#94a3b8" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View>
                                <Text className="text-xs font-semibold text-slate-500 mb-1.5 ml-1">Confirmar Contraseña</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="verified-user" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        placeholder="Repite tu contraseña"
                                        secureTextEntry={!showPass}
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                    />
                                </View>
                            </View>

                            {/* Checklist de Requisitos */}
                            <View className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-3xl border border-slate-100 dark:border-slate-800">
                                <ValidationItem label="Mínimo 8 caracteres" isValid={validation.minLength} />
                                <ValidationItem label="Al menos una letra mayúscula" isValid={validation.hasUpper} />
                                <ValidationItem label="Al menos un número o símbolo" isValid={validation.hasNumberOrSpecial} />
                                <ValidationItem label="Las contraseñas coinciden" isValid={validation.matches} />
                            </View>

                            <TouchableOpacity
                                onPress={handleResetPassword}
                                disabled={!isAllValid || isLoading}
                                className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg mt-2 ${!isAllValid || isLoading ? 'bg-slate-300 dark:bg-slate-700 opacity-50' : 'bg-red-600'}`}
                            >
                                <Text className="text-white font-bold text-lg">
                                    {isLoading ? 'Restableciendo...' : 'Restablecer contraseña'}
                                </Text>
                                {isLoading ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <MaterialIcons name="check-circle" size={20} color="white" />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mt-8 self-center flex-row items-center gap-2"
                    >
                        <MaterialIcons name="arrow-back" size={20} color="#64748b" />
                        <Text className="text-slate-500 font-medium">Volver</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default PasswordRecoveryStep3;
