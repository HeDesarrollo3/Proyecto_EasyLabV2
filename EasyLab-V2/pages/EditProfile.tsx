import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, ScrollView, Alert,
    ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';

// 1. COMPONENTES EXTRAÍDOS PARA MEJORAR RENDIMIENTO (Mantenemos igual)
const InputField = ({ label, value, onChangeText, icon, placeholder, keyboardType = 'default' }: any) => (
    <View className="mb-6">
        <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">{label}</Text>
        <View className="relative">
            <View className="absolute left-4 top-4 z-10">
                <MaterialIcons name={icon} size={20} color="#94a3b8" />
            </View>
            <TextInput
                className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                placeholder={placeholder}
                placeholderTextColor="#94a3b8"
                value={value}
                onChangeText={onChangeText}
                keyboardType={keyboardType}
            />
        </View>
    </View>
);

const ReadOnlyField = ({ label, value, icon }: any) => (
    <View className="mb-6">
        <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">{label}</Text>
        <View className="relative">
            <View className="absolute left-4 top-4 z-10">
                <MaterialIcons name={icon} size={20} color="#cbd5e1" />
            </View>
            <View className="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 justify-center" style={{ minHeight: 56 }}>
                <Text className="text-slate-400 dark:text-slate-500 font-bold">{value || '—'}</Text>
            </View>
        </View>
    </View>
);

// COMPONENTE PRINCIPAL
const EditProfile: React.FC = () => {
    const router = useRouter();
    const { user, updateProfile } = useAuth();

    // FORM DATA SOLO CON LOS CAMPOS EDITABLES (Mantenemos optimización)
    const [formData, setFormData] = useState({
        mobile: user?.mobile || user?.phone || '',
        phoneNumber: user?.phoneNumber || '',
        eps: user?.eps || ''
    });

    const [isLoading, setIsLoading] = useState(false);

    const isReady = formData.mobile.trim() !== '';

    const handleSave = async () => {
        if (!isReady) {
            // MENSAJE DE ALERTA CORREGIDO (UX)
            Alert.alert("Campo Obligatorio", "Por favor ingresa un número de celular de contacto válido.");
            return;
        }

        setIsLoading(true);
        const result = await updateProfile(formData);
        setIsLoading(false);

        if (result.success) {
            Alert.alert(
                "¡Actualizado!",
                "Tu información personal se ha guardado correctamente.",
                [{ text: "Entendido", onPress: () => router.back() }]
            );
        } else {
            Alert.alert("Error", result.message || "No se pudo actualizar el perfil");
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
            {/* Header Elite MODIFICADO: Ya no tiene el botón Guardar */}
            <View className="flex-row items-center justify-between px-6 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-sm z-10">
                <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
                    <MaterialIcons name="arrow-back-ios" size={18} color="#64748b" />
                </TouchableOpacity>
                <Text className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[4px]">Editar Datos</Text>
                {/* View vacío para mantener el centrado del título */}
                <View className="w-10" />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} // Ajuste para Android
            >
                <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    // Aumentamos paddingBottom para dar espacio al botón inferior
                    contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 30, paddingBottom: 60 }}
                >
                    {/* Sección: Nombres (Solo lectura, leemos directamente del 'user') */}
                    <View className="mb-8">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Ionicons name="person-outline" size={18} color="#ef4444" />
                            <Text className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Identificación Personal</Text>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <ReadOnlyField label="Tipo de Documento" value={user?.identificationType} icon="assignment-ind" />
                            </View>
                            <View className="flex-1">
                                <ReadOnlyField label="N° Identificación" value={user?.identification} icon="assignment-ind" />
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <ReadOnlyField label="Primer Nombre" value={user?.firstName} icon="badge" />
                            </View>
                            <View className="flex-1">
                                <ReadOnlyField label="Segundo Nombre" value={user?.middleName} icon="badge" />
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <ReadOnlyField label="Primer Apellido" value={user?.lastName} icon="badge" />
                            </View>
                            <View className="flex-1">
                                <ReadOnlyField label="Segundo Apellido" value={user?.surName} icon="badge" />
                            </View>
                        </View>
                    </View>

                    {/* Sección: Contacto */}
                    <View className="mb-8">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Ionicons name="call-outline" size={18} color="#ef4444" />
                            <Text className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Canales de Contacto</Text>
                        </View>

                        <InputField
                            label="Teléfono Celular"
                            value={formData.mobile}
                            onChangeText={(t: string) => setFormData({ ...formData, mobile: t })}
                            icon="smartphone"
                            placeholder="300 000 0000"
                            keyboardType="phone-pad"
                        />

                        <InputField
                            label="Teléfono Fijo (Opcional)"
                            value={formData.phoneNumber}
                            onChangeText={(t: string) => setFormData({ ...formData, phoneNumber: t })}
                            icon="phone"
                            placeholder="607 000 0000"
                            keyboardType="phone-pad"
                        />
                    </View>

                    {/* Sección: Salud */}
                    <View className="mb-8">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Ionicons name="medical-outline" size={18} color="#ef4444" />
                            <Text className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">Información Médica</Text>
                        </View>

                        <InputField
                            label="Entidad de Salud (EPS)"
                            value={formData.eps}
                            onChangeText={(t: string) => setFormData({ ...formData, eps: t })}
                            icon="health-and-safety"
                            placeholder="Ej: Sanitas"
                        />
                    </View>

                    {/* Footer Info */}
                    <View className="bg-slate-100 dark:bg-slate-900/50 p-6 rounded-[30px] border border-slate-200 dark:border-slate-800 mb-10">
                        <View className="flex-row gap-3">
                            <MaterialIcons name="info-outline" size={20} color="#94a3b8" />
                            <Text className="flex-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-4">
                                Solo puedes actualizar tu teléfono y EPS. Si necesitas corregir tu nombre o datos de identificación, comunícate directamente con el laboratorio.
                            </Text>
                        </View>
                    </View>

                </ScrollView>

                {/* NUEVO: BOTÓN "GUARDAR" INFERIOR FIJO 
                  Usamos shadow-lg y fondo blanco/oscuro para que resalte sobre el ScrollView
                */}
                <View className="px-6 py-4 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 shadow-lg">
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={isLoading || !isReady}
                        className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-3 
                            ${isReady ? 'bg-red-600' : 'bg-slate-200 dark:bg-slate-800'}
                            ${isLoading ? 'opacity-70' : ''}`}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <>
                                <Ionicons name="save-outline" size={20} color={isReady ? 'white' : '#94a3b8'} />
                                <Text className={`text-base font-black uppercase tracking-widest 
                                    ${isReady ? 'text-white' : 'text-slate-400'}`}>
                                    Guardar Cambios
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default EditProfile;