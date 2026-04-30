import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Modal,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const AddFamilyStep1: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, updateFamilyRegisterData, user, refreshProfileData, isLoading: authLoading } = useAuth();
    const [isVerifying, setIsVerifying] = useState(true);

    const [formData, setFormData] = useState({
        firstName: familyRegisterData.firstName || '',
        middleName: familyRegisterData.middleName || '',
        lastName: familyRegisterData.lastName || '',
        surName: familyRegisterData.surName || '',
        birthDate: familyRegisterData.birthDate || '',
        gender: familyRegisterData.gender || '',
        identificationType: familyRegisterData.identificationType || '',
        identification: familyRegisterData.identification || '',
        relationship: 'Hijo(a)',
        phone: '',
        email: '',
        eps: familyRegisterData.eps || ''
    });

    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showIdModal, setShowIdModal] = useState(false);

    // --- BLOQUEO POR INTEGRIDAD DE DATOS DEL TITULAR CON REINTENTO ---
    useEffect(() => {
        const verifyIntegrity = async () => {
            if (authLoading) return;
            if (!user) {
                setIsVerifying(false);
                return;
            }

            // Primero intentamos con lo que hay en memoria
            let currentMobile = user.mobile || user.phoneNumber;
            let currentEmail = user.email;

            // Si falta algo, intentamos un refresco silencioso del API
            if (!currentMobile || !currentEmail) {
                console.log("🔍 Datos incompletos detectados, intentando refresco silencioso...");
                await refreshProfileData();
                // No necesitamos asignar manualmente aquí, el contexto actualizará 'user'
                // y este useEffect volverá a disparar con el nuevo 'user'.
                return; 
            }

            // Si llegamos aquí y tenemos datos, actualizamos el formulario y quitamos el loading
            setFormData(prev => ({
                ...prev,
                phone: currentMobile || '',
                email: currentEmail || ''
            }));
            setIsVerifying(false);
        };

        verifyIntegrity();
    }, [user, authLoading]);

    // Efecto secundario para mostrar la alerta SOLO si después de verificar sigue faltando
    useEffect(() => {
        if (!isVerifying && user) {
            const hasMobile = !!(user.mobile || user.phoneNumber);
            const hasEmail = !!user.email;

            if (!hasMobile || !hasEmail) {
                Alert.alert(
                    "Perfil Incompleto",
                    "Para registrar familiares, primero debes completar tu número de celular y correo electrónico en tu perfil.",
                    [
                        { text: "Actualizar Perfil", onPress: () => router.push('/edit-profile') },
                        { text: "Más tarde", onPress: () => router.back(), style: 'cancel' }
                    ]
                );
            }
        }
    }, [isVerifying, user]);

    // Fecha límite (hace 18 años) para menores de edad
    const maxDate18YearsAgo = new Date();
    maxDate18YearsAgo.setFullYear(maxDate18YearsAgo.getFullYear() - 18);

    const isMinor = (dateStr: string) => {
        if (!dateStr || dateStr.length !== 10) return false;
        const parts = dateStr.split('/');
        if (parts.length !== 3) return false;
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);

        const birth = new Date(year, month - 1, day);
        if (birth.getDate() !== day || birth.getMonth() !== month - 1 || birth.getFullYear() !== year) return false;
        return birth > maxDate18YearsAgo;
    };

    const handleChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBirthDateText = (text: string) => {
        let cleaned = text.replace(/[^0-9]/g, '');
        if (cleaned.length >= 3 && cleaned.length <= 4) {
            cleaned = cleaned.replace(/^(\d{2})(\d)/, '$1/$2');
        } else if (cleaned.length >= 5) {
            cleaned = cleaned.replace(/^(\d{2})(\d{2})(\d)/, '$1/$2/$3');
        }
        handleChange('birthDate', cleaned.substring(0, 10));
    };

    const isAllValid =
        formData.firstName &&
        formData.lastName &&
        isMinor(formData.birthDate) &&
        formData.gender &&
        formData.identificationType &&
        formData.identification &&
        formData.eps &&
        user?.email && (user?.mobile || user?.phoneNumber);

    const handleNext = () => {
        if (!isAllValid) {
            if (!isMinor(formData.birthDate) && formData.birthDate.length === 10) {
                Alert.alert("Edad no permitida", "Este módulo es exclusivo para el registro de menores de edad.");
            } else {
                Alert.alert("Campos incompletos", "Por favor completa toda la información obligatoria.");
            }
            return;
        }
        updateFamilyRegisterData(formData);
        router.push('/add-family-2');
    };

    const genderOptions = [
        { label: 'Masculino', value: 'Masculino' },
        { label: 'Femenino', value: 'Femenino' }
    ];

    const idTypeOptions = [
        { label: 'Tarjeta de Identidad', value: 'TI' },
        { label: 'Registro Civil', value: 'RC' },
        { label: 'Pasaporte', value: 'PP' }
    ];

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            {/* Header Elite (Igual al Registro) */}
            <View className="px-6 pt-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center justify-between mb-4">
                    <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
                        <MaterialIcons name="arrow-back-ios" size={20} color="#475569" />
                    </TouchableOpacity>
                    <View className="items-center">
                        <Text className="text-lg font-bold text-slate-900 dark:text-white">Añadir Familiar</Text>
                        <Text className="text-xs text-slate-500">Paso 1 de 2</Text>
                    </View>
                    <View className="w-10" />
                </View>
                <View className="flex-row gap-2 px-2">
                    <View className="h-1.5 flex-1 bg-red-600 rounded-full" />
                    <View className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    className="flex-1 px-6 pt-6"
                    contentContainerStyle={{ paddingBottom: 150 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="bg-red-50 dark:bg-red-900/10 p-4 rounded-2xl flex-row items-start gap-3 border border-red-100 dark:border-red-800/30 mb-8">
                        <MaterialIcons name="info" size={20} color="#dc2626" />
                        <Text className="flex-1 text-xs text-red-800 dark:text-red-300 leading-tight">
                            Este módulo permite registrar hijos menores de edad. Los datos de contacto serán heredados de tu cuenta para la gestión administrativa.
                        </Text>
                    </View>

                    <View className="mb-4">
                        <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-l-2 border-red-600 pl-2">Datos Personales</Text>
                    </View>

                    <View className="gap-y-6">
                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Nombre *</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="person" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                        value={formData.firstName}
                                        autoCapitalize="words"
                                        onChangeText={(val) => handleChange('firstName', val)}
                                    />
                                </View>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-400 dark:text-slate-500 mb-1.5 ml-1">Segundo Nombre</Text>
                                <TextInput
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    value={formData.middleName}
                                    onChangeText={(val) => handleChange('middleName', val)}
                                />
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Apellido *</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="badge" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                        value={formData.lastName}
                                        autoCapitalize="words"
                                        onChangeText={(val) => handleChange('lastName', val)}
                                    />
                                </View>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-400 dark:text-slate-500 mb-1.5 ml-1">Segundo Apellido</Text>
                                <TextInput
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    value={formData.surName}
                                    onChangeText={(val) => handleChange('surName', val)}
                                />
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Nacimiento *</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="calendar-today" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border ${formData.birthDate && formData.birthDate.length === 10 && !isMinor(formData.birthDate) ? 'border-red-400' : 'border-slate-100 dark:border-slate-800'}`}
                                        placeholder="DD/MM/AAAA"
                                        keyboardType="numeric"
                                        maxLength={10}
                                        value={formData.birthDate}
                                        onChangeText={handleBirthDateText}
                                    />
                                </View>
                                {formData.birthDate && formData.birthDate.length === 10 && !isMinor(formData.birthDate) && (
                                    <Text className="text-[10px] text-red-500 mt-1 ml-2 font-medium">Debe ser menor de edad o fecha válida</Text>
                                )}
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Sexo *</Text>
                                <TouchableOpacity
                                    onPress={() => setShowGenderModal(true)}
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                >
                                    <Text className={formData.gender ? "text-slate-900 dark:text-white font-bold" : "text-slate-400"}>
                                        {formData.gender || "Seleccionar"}
                                    </Text>
                                    <MaterialIcons name="keyboard-arrow-down" size={20} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-l-2 border-red-600 pl-2 mb-4">Documentos de Identidad</Text>
                            
                            <View className="flex-row gap-4">
                                <View className="flex-1">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Tipo de Identificación *</Text>
                                    <TouchableOpacity
                                        onPress={() => setShowIdModal(true)}
                                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                    >
                                        <Text className={formData.identificationType ? "text-slate-900 dark:text-white font-bold" : "text-slate-400 font-bold"}>
                                            {formData.identificationType || "Seleccionar"}
                                        </Text>
                                        <MaterialIcons name="keyboard-arrow-down" size={20} color="#94a3b8" />
                                    </TouchableOpacity>
                                </View>
                                <View className="flex-[1.5]">
                                    <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Número ID *</Text>
                                    <TextInput
                                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                        keyboardType="number-pad"
                                        value={formData.identification}
                                        onChangeText={(val) => handleChange('identification', val)}
                                    />
                                </View>
                            </View>
                        </View>

                        <View className="gap-y-4">
                            <View>
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">EPS o Aseguradora *</Text>
                                <TextInput
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 font-bold"
                                    placeholder="Ej: Sanitas, Sura..."
                                    value={formData.eps}
                                    onChangeText={(val) => handleChange('eps', val)}
                                />
                            </View>
                        </View>

                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <Text className="text-[10px] font-black text-slate-400 tracking-widest border-l-2 border-red-600 pl-2 mb-4">DATOS DEL TITULAR (HEREDADOS)</Text>
                            
                            <View className="opacity-60 gap-y-4">
                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-500 mb-1.5 ml-1">Móvil Titular</Text>
                                        <View className="h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 flex-row items-center border border-slate-100 dark:border-slate-800">
                                            <MaterialIcons name="smartphone" size={18} color="#94a3b8" />
                                            <Text className="ml-3 text-slate-500 font-bold">{formData.phone || "No registrado"}</Text>
                                        </View>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-sm font-medium text-slate-500 mb-1.5 ml-1">Correo Titular</Text>
                                        <View className="h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 flex-row items-center border border-slate-100 dark:border-slate-800 overflow-hidden">
                                            <MaterialIcons name="email" size={18} color="#94a3b8" />
                                            <Text className="ml-3 text-slate-500 font-bold flex-1" numberOfLines={1}>{formData.email || "No registrado"}</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </ScrollView>

                {/* Modales de Selección */}
                <Modal visible={showGenderModal} transparent={true} animationType="fade" onRequestClose={() => setShowGenderModal(false)}>
                    <TouchableOpacity className="flex-1 bg-black/50 items-center justify-center p-6" activeOpacity={1} onPress={() => setShowGenderModal(false)}>
                        <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Sexo</Text>
                            <View className="gap-y-3">
                                {genderOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        onPress={() => { handleChange('gender', option.value); setShowGenderModal(false); }}
                                        className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.gender === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                    >
                                        <Text className={`text-base font-semibold ${formData.gender === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>{option.label}</Text>
                                        {formData.gender === option.value && <MaterialIcons name="check-circle" size={24} color="#dc2626" />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TouchableOpacity onPress={() => setShowGenderModal(false)} className="mt-8 py-4 items-center">
                                <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs">Cerrar</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>

                <Modal visible={showIdModal} transparent={true} animationType="fade" onRequestClose={() => setShowIdModal(false)}>
                    <TouchableOpacity className="flex-1 bg-black/50 items-center justify-center p-6" activeOpacity={1} onPress={() => setShowIdModal(false)}>
                        <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Tipo de Identificación</Text>
                            <View className="gap-y-3">
                                {idTypeOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        onPress={() => { handleChange('identificationType', option.value); setShowIdModal(false); }}
                                        className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.identificationType === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                    >
                                        <Text className={`text-base font-semibold ${formData.identificationType === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>{option.label}</Text>
                                        {formData.identificationType === option.value && <MaterialIcons name="check-circle" size={24} color="#dc2626" />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TouchableOpacity onPress={() => setShowIdModal(false)} className="mt-8 py-4 items-center">
                                <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs">Cerrar</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>

                <View className="absolute bottom-0 left-0 right-0 p-6 bg-white/95 dark:bg-slate-950/95 border-t border-slate-100 dark:border-slate-800 pb-10">
                    <TouchableOpacity
                        onPress={handleNext}
                        disabled={!isAllValid}
                        className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg ${isAllValid ? 'bg-red-600' : 'bg-slate-300 dark:bg-slate-800 opacity-50'}`}
                    >
                        <Text className="text-white font-bold text-lg">Siguiente</Text>
                        <MaterialIcons name="arrow-forward" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default AddFamilyStep1;

