import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';

const ChangePassword: React.FC = () => {
    const router = useRouter();
    const { changePassword } = useAuth();
    
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Calcula el estado de cumplimiento de los requisitos de la contraseña
     * sincronizado con las reglas de negocio del Registro.
     */
    const getValidationState = () => {
        return {
            minLength: newPassword.length >= 8,
            hasUpper: /[A-Z]/.test(newPassword),
            hasNumberOrSpecial: /[0-9!@#$%^&*]/.test(newPassword),
            matches: newPassword === confirmPassword && newPassword !== ''
        };
    };

    const validation = getValidationState();
    const isReady = currentPassword !== '' && validation.minLength && validation.hasUpper && validation.hasNumberOrSpecial && validation.matches;

    const handleSubmit = async () => {
        if (!isReady) return;

        setIsLoading(true);
        const result = await changePassword(currentPassword, newPassword);
        setIsLoading(false);

        if (result.success) {
            Alert.alert(
                "¡Éxito!", 
                "Tu contraseña ha sido actualizada correctamente.",
                [{ text: "Entendido", onPress: () => router.back() }]
            );
        } else {
            Alert.alert("Error", result.message || "No se pudo cambiar la contraseña");
        }
    };

    /**
     * Componente visual para la lista de requisitos.
     */
    const ValidationItem = ({ label, isValid }: { label: string, isValid: boolean }) => (
        <View className="flex-row items-center gap-2 py-0.5">
            <Ionicons
                name={isValid ? "checkmark-circle" : "ellipse-outline"}
                size={16}
                color={isValid ? "#10b981" : "#cbd5e1"}
            />
            <Text className={`text-[11px] ${isValid ? "text-slate-900 dark:text-white font-medium" : "text-slate-400"}`}>
                {label}
            </Text>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            {/* Header Elite */}
            <View className="flex-row items-center justify-between px-6 h-16 bg-white dark:bg-slate-900 shadow-sm z-10">
                <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
                    <MaterialIcons name="arrow-back-ios" size={18} color="#64748b" />
                </TouchableOpacity>
                <Text className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Seguridad</Text>
                <View className="w-10" />
            </View>

            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                className="flex-1"
            >
                <ScrollView 
                    className="flex-1" 
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 50 }}
                >
                    <View className="py-10 items-center">
                        <View className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-3xl items-center justify-center mb-6">
                            <Ionicons name="shield-checkmark" size={40} color="#f59e0b" />
                        </View>
                        <Text className="text-2xl font-black text-slate-900 dark:text-white text-center">Cambiar Contraseña</Text>
                        <Text className="text-slate-500 text-center mt-2">
                            Asegúrate de cumplir con los requisitos de seguridad para proteger tu cuenta.
                        </Text>
                    </View>

                    {/* Form Layout Edge-to-Edge */}
                    <View className="mb-6">
                            <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Contraseña Actual</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-4 z-10">
                                    <Ionicons name="lock-closed-outline" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full pl-12 pr-12 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-700"
                                    placeholder="Clave actual"
                                    secureTextEntry={!showCurrent}
                                    value={currentPassword}
                                    onChangeText={setCurrentPassword}
                                />
                                <TouchableOpacity 
                                    onPress={() => setShowCurrent(!showCurrent)}
                                    className="absolute right-4 top-4"
                                >
                                    <Ionicons name={showCurrent ? "eye-off-outline" : "eye-outline"} size={20} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View className="h-[1px] bg-slate-100 dark:bg-slate-800 mb-6" />

                        {/* New Password */}
                        <View className="mb-4">
                            <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Nueva Contraseña</Text>
                            <View className="relative mb-4">
                                <View className="absolute left-4 top-4 z-10">
                                    <Ionicons name="key-outline" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full pl-12 pr-12 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-700"
                                    placeholder="Nueva clave"
                                    secureTextEntry={!showNew}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                />
                                <TouchableOpacity 
                                    onPress={() => setShowNew(!showNew)}
                                    className="absolute right-4 top-4"
                                >
                                    <Ionicons name={showNew ? "eye-off-outline" : "eye-outline"} size={20} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>

                            {/* Requisitos List */}
                            <View className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <ValidationItem label="Mínimo 8 caracteres" isValid={validation.minLength} />
                                <ValidationItem label="Al menos una mayúscula" isValid={validation.hasUpper} />
                                <ValidationItem label="Número o carácter especial" isValid={validation.hasNumberOrSpecial} />
                                <ValidationItem label="Las contraseñas coinciden" isValid={validation.matches} />
                            </View>
                        </View>

                        {/* Confirm Password */}
                        <View className="mb-8">
                            <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1">Confirmar Nueva Contraseña</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-4 z-10">
                                    <Ionicons name="checkmark-circle-outline" size={20} color={validation.matches ? "#10b981" : "#94a3b8"} />
                                </View>
                                <TextInput
                                    className={`w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-900 dark:text-white border ${confirmPassword !== '' && !validation.matches ? 'border-red-300' : 'border-slate-100 dark:border-slate-700'}`}
                                    placeholder="Repite la nueva clave"
                                    secureTextEntry={!showNew}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                            </View>
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity
                            onPress={handleSubmit}
                            disabled={!isReady || isLoading}
                            className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg ${!isReady || isLoading ? 'opacity-50 bg-slate-300 dark:bg-slate-800' : 'bg-red-600 shadow-red-600/20'}`}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="white" size="small" />
                            ) : (
                                <>
                                    <Text className={`font-black text-sm uppercase tracking-widest ${!isReady ? 'text-slate-500' : 'text-white'}`}>
                                        Actualizar Contraseña
                                    </Text>
                                    {isReady && <MaterialIcons name="arrow-forward" size={18} color="white" />}
                                </>
                            )}
                        </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ChangePassword;
