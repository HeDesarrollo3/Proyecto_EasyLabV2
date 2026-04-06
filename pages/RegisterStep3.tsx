import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    Image,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const RegisterStep3: React.FC = () => {
    const router = useRouter();
    const { register } = useAuth();
    const [showPass, setShowPass] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    /**
     * Calcula el estado de cumplimiento de los requisitos de la contraseña
     * basándose en expresiones regulares y comparaciones simples.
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

    /**
     * Procesa el registro final enviando la contraseña al contexto
     * solo si todas las validaciones previas son correctas.
     */
    const handleSubmit = async () => {
        if (!isAllValid) return;

        const result = await register({ password });
        if (result.success) {
            router.push('/verify-email' as any);
        } else {
            Alert.alert("Error", result.message || "Error al registrar el usuario");
        }
    };

    /**
     * Componente visual para cada item de la lista de requisitos.
     * Cambia de color e icono dinámicamente según el estado 'isValid'.
     */
    const ValidationItem = ({ label, isValid }: { label: string, isValid: boolean }) => (
        <View className="flex-row items-center gap-3 py-1">
            <MaterialIcons
                name={isValid ? "check-circle" : "radio-button-unchecked"}
                size={20}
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
                    <View className="items-center mb-10">
                        <Image
                            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCL7LC2NpTpe6NEaw9pnbbSydNtTFHdY2psxlz-mZlNLUt4yt8U5WggyasFuIeZSk13jMP2sI-ngWRCRUEJs-3LaZl3qQw8qq2AlZVzum10XNtCL73YerqIxzpBV7F2uLv1MYiepSDbzUkqfvVDjj5zy27jDYJOyO_8Gbx4iM1ZheVBynb0RBln-UyDIHLLklf6Veh8mcAh9SW1i2RLVPR4woy1N4t_EgRfqc6WD1y3Z4iHzVkH_XTLKcmjViD8pcqE2JQEDMPk2Ftl' }}
                            className="w-20 h-20 rounded-3xl shadow-sm mb-4"
                            resizeMode="contain"
                        />
                        <Text className="text-3xl font-bold text-red-600">EasyLab</Text>
                    </View>

                    <View className="bg-white dark:bg-slate-900 rounded-[40px] p-8 shadow-2xl border border-slate-100 dark:border-slate-800">
                        <View className="flex-row items-center justify-between mb-8">
                            <View className="flex-row items-center gap-2">
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                                <View className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700" />
                                <View className="w-8 h-2 rounded-full bg-red-600" />
                            </View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Paso 3 de 3</Text>
                        </View>

                        <View className="mb-6">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Seguridad</Text>
                            <Text className="text-sm text-slate-500 mt-1">Crea una contraseña segura para proteger tus datos.</Text>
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
                                onPress={handleSubmit}
                                disabled={!isAllValid}
                                className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg mt-2 ${isAllValid ? 'bg-red-600' : 'bg-slate-300 dark:bg-slate-700 opacity-50'}`}
                            >
                                <Text className="text-white font-bold text-lg">Guardar y Finalizar</Text>
                                <MaterialIcons name="check-circle" size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="mt-8 self-center flex-row items-center gap-2"
                    >
                        <MaterialIcons name="arrow-back" size={20} color="#64748b" />
                        <Text className="text-slate-500 font-medium">Volver al paso anterior</Text>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default RegisterStep3;
