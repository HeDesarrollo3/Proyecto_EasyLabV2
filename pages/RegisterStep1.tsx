import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Image,
    Alert,
    Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { APP_ASSETS } from '../constants/Config';

const RegisterStep1: React.FC = () => {
    const router = useRouter();
    const { registerData, updateRegisterData } = useAuth();

    const [formData, setFormData] = useState({
        firstName: registerData.firstName || '',
        middleName: registerData.middleName || '',
        lastName: registerData.lastName || '',
        surName: registerData.surName || '',
        birthDate: registerData.birthDate || '',
        gender: registerData.gender || '',
        email: registerData.email || '',
        identificationType: registerData.identificationType || 'CC',
        identification: registerData.identification || '',
        phone: registerData.phone || '',
        phoneNumber: registerData.phoneNumber || '',
        eps: registerData.eps || ''
    });

    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showIdModal, setShowIdModal] = useState(false);

    const validateEmail = (email: string) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const handleChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            const dateStr = selectedDate.toISOString().split('T')[0];
            handleChange('birthDate', dateStr);
        }
    };

    const isAllValid = 
        formData.firstName && 
        formData.lastName && 
        formData.birthDate && 
        formData.gender && 
        formData.identification &&
        formData.phone && 
        formData.eps && 
        validateEmail(formData.email);

    const handleNext = () => {
        if (!isAllValid) return;

        const { email } = formData;

        // Validation mapping for more specific alerts
        const fieldLabels: { [key: string]: string } = {
            firstName: "Primer Nombre",
            lastName: "Primer Apellido",
            birthDate: "Fecha de Nacimiento",
            gender: "Género",
            identification: "Número de Identificación",
            phone: "Teléfono Móvil",
            eps: "Entidad de Salud (EPS)",
            email: "Correo Electrónico"
        };

        const requiredFields = ['firstName', 'lastName', 'birthDate', 'gender', 'identification', 'phone', 'eps', 'email'];

        for (const field of requiredFields) {
            if (!formData[field as keyof typeof formData]) {
                Alert.alert("Campo incompleto", `Por favor digita su ${fieldLabels[field]}.`);
                return;
            }
        }

        if (!validateEmail(email)) {
            Alert.alert("Email inválido", "Por favor ingresa un correo electrónico válido.");
            return;
        }

        updateRegisterData(formData);
        router.push('/register-2');
    };

    const genderOptions = [
        { label: 'Masculino', value: 'Masculino' },
        { label: 'Femenino', value: 'Femenino' },
        { label: 'Otro', value: 'Otro' }
    ];

    const idTypeOptions = [
        { label: 'Cédula de Ciudadanía', value: 'CC' },
        { label: 'Cédula de Extranjería', value: 'CE' },
        { label: 'Pasaporte', value: 'PP' },
        { label: 'Registro Civil', value: 'RC' },
        { label: 'Tarjeta de Identidad', value: 'TI' }
    ];

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 pt-12 pb-4 border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center justify-between mb-6">
                    <TouchableOpacity onPress={() => router.back()} className="p-2">
                        <MaterialIcons name="arrow-back-ios" size={24} color="#475569" />
                    </TouchableOpacity>
                    <View className="items-center">
                        <Text className="text-lg font-bold text-slate-900 dark:text-white">Crear cuenta</Text>
                        <Text className="text-xs text-slate-500">Paso 1 de 3</Text>
                    </View>
                    <View className="w-10" />
                </View>
                <View className="flex-row gap-2 px-2">
                    <View className="h-1.5 flex-1 bg-red-600 rounded-full" />
                    <View className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full" />
                    <View className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full" />
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <ScrollView
                    className="flex-1 px-6 pt-8"
                    contentContainerStyle={{ paddingBottom: 150 }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex-row items-center gap-4 mb-8">
                        <Image
                            source={APP_ASSETS.LOGO_CIRCULAR}
                            className="w-12 h-12 rounded-xl"
                        />
                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 border-l-2 border-red-600 pl-2">Datos Personales</Text>
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Identidad</Text>
                            <Text className="text-sm text-slate-500 mt-0.5">Ingresa tus nombres y apellidos tal como aparecen en tu documento.</Text>
                        </View>
                    </View>

                    <View className="gap-y-5">
                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Nombre *</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="person" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        value={formData.firstName}
                                        autoCapitalize="words"
                                        maxLength={50}
                                        onChangeText={(val) => handleChange('firstName', val)}
                                    />
                                </View>
                            </View>

                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-400 dark:text-slate-500 mb-1.5 ml-1">Segundo Nombre <Text className="text-[10px]">(Opcional)</Text></Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="person-outline" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        value={formData.middleName}
                                        autoCapitalize="words"
                                        maxLength={50}
                                        onChangeText={(val) => handleChange('middleName', val)}
                                    />
                                </View>
                            </View>
                        </View>

                        <View className="flex-row gap-4 mb-2">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Primer Apellido *</Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="badge" size={20} color="#94a3b8" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        value={formData.lastName}
                                        autoCapitalize="words"
                                        maxLength={50}
                                        onChangeText={(val) => handleChange('lastName', val)}
                                    />
                                </View>
                            </View>

                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-400 dark:text-slate-500 mb-1.5 ml-1">Segundo Apellido <Text className="text-[10px]">(Opcional)</Text></Text>
                                <View className="relative">
                                    <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="badge" size={20} color="#cbd5e1" /></View>
                                    <TextInput
                                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                        value={formData.surName}
                                        autoCapitalize="words"
                                        maxLength={50}
                                        onChangeText={(val) => handleChange('surName', val)}
                                    />
                                </View>
                            </View>
                        </View>

                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 border-l-2 border-red-600 pl-2">Documentos de Identidad</Text>
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Identificación</Text>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Nacimiento</Text>
                                <TouchableOpacity
                                    onPress={() => setShowDatePicker(true)}
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                >
                                    <Text className={formData.birthDate ? "text-slate-900 dark:text-white" : "text-slate-400"}>
                                        {formData.birthDate || "YYYY-MM-DD"}
                                    </Text>
                                    <MaterialIcons name="calendar-today" size={18} color="#94a3b8" />
                                </TouchableOpacity>
                                {showDatePicker && (
                                    <DateTimePicker
                                        value={formData.birthDate ? new Date(formData.birthDate) : new Date(2000, 0, 1)}
                                        mode="date"
                                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                        onChange={handleDateChange}
                                        maximumDate={new Date()}
                                        locale="es-ES"
                                    />
                                )}
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Género</Text>
                                <TouchableOpacity
                                    onPress={() => setShowGenderModal(true)}
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                >
                                    <Text className={formData.gender ? "text-slate-900 dark:text-white" : "text-slate-400"}>
                                        {formData.gender || "Seleccionar"}
                                    </Text>
                                    <MaterialIcons name="keyboard-arrow-down" size={20} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Tipo ID</Text>
                                <TouchableOpacity
                                    onPress={() => setShowIdModal(true)}
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex-row items-center justify-between"
                                >
                                    <Text className="text-slate-900 dark:text-white font-medium">{formData.identificationType}</Text>
                                    <MaterialIcons name="keyboard-arrow-down" size={20} color="#94a3b8" />
                                </TouchableOpacity>
                            </View>
                             <View className="flex-[1.5]">
                                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Número ID *</Text>
                                <TextInput
                                    className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="1000000000"
                                    keyboardType="numeric"
                                    maxLength={20}
                                    value={formData.identification}
                                    onChangeText={(val) => handleChange('identification', val)}
                                />
                            </View>
                        </View>

                        <View className="mt-4 pt-6 border-t border-slate-100 dark:border-slate-800/50">
                            <Text className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 border-l-2 border-red-600 pl-2">Contacto y Salud</Text>
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Comunicación</Text>
                        </View>

                        <View>
                            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Teléfono Móvil *</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="phone-android" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="300 000 0000"
                                    keyboardType="phone-pad"
                                    maxLength={15}
                                    value={formData.phone}
                                    onChangeText={(val) => handleChange('phone', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Teléfono Fijo (Opcional)</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="local-phone" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="031 000 0000"
                                    keyboardType="phone-pad"
                                    maxLength={15}
                                    value={formData.phoneNumber}
                                    onChangeText={(val) => handleChange('phoneNumber', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Entidad de Salud (EPS)</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="health-and-safety" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800"
                                    placeholder="Ej: Sanitas, Sura..."
                                    maxLength={100}
                                    value={formData.eps}
                                    onChangeText={(val) => handleChange('eps', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 ml-1">Correo Electrónico *</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10"><MaterialIcons name="mail-outline" size={20} color="#94a3b8" /></View>
                                <TextInput
                                    className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl text-slate-900 dark:text-white border ${formData.email && !validateEmail(formData.email) ? 'border-red-400' : 'border-slate-100 dark:border-slate-800'}`}
                                    placeholder="tu@email.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    maxLength={100}
                                    value={formData.email}
                                    onChangeText={(val) => handleChange('email', val)}
                                />
                            </View>
                            {formData.email && !validateEmail(formData.email) && (
                                <Text className="text-[10px] text-red-500 mt-1 ml-2 font-medium">Por favor ingresa un email válido</Text>
                            )}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Gender Modal */}
            <Modal
                visible={showGenderModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowGenderModal(false)}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 items-center justify-center p-6"
                    activeOpacity={1}
                    onPress={() => setShowGenderModal(false)}
                >
                    <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                        <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Selecciona tu Género</Text>
                        <View className="gap-y-3">
                            {genderOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    onPress={() => {
                                        handleChange('gender', option.value);
                                        setShowGenderModal(false);
                                    }}
                                    className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.gender === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                >
                                    <Text className={`text-base font-semibold ${formData.gender === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>
                                        {option.label}
                                    </Text>
                                    {formData.gender === option.value && (
                                        <MaterialIcons name="check-circle" size={24} color="#dc2626" />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity
                            onPress={() => setShowGenderModal(false)}
                            className="mt-8 py-4 items-center"
                        >
                            <Text className="text-slate-500 font-bold uppercase tracking-widest text-xs">Cerrar</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* ID Type Modal */}
            <Modal
                visible={showIdModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowIdModal(false)}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 items-center justify-center p-6"
                    activeOpacity={1}
                    onPress={() => setShowIdModal(false)}
                >
                    <View className="w-full bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-2xl">
                        <Text className="text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">Tipo de Documento</Text>
                        <View className="gap-y-3">
                            {idTypeOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    onPress={() => {
                                        handleChange('identificationType', option.value);
                                        setShowIdModal(false);
                                    }}
                                    className={`w-full p-4 rounded-2xl flex-row items-center justify-between border ${formData.identificationType === option.value ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900' : 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-800'}`}
                                >
                                    <Text className={`text-base font-semibold ${formData.identificationType === option.value ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'}`}>
                                        {option.label}
                                    </Text>
                                    {formData.identificationType === option.value && (
                                        <MaterialIcons name="check-circle" size={24} color="#dc2626" />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                        <TouchableOpacity
                            onPress={() => setShowIdModal(false)}
                            className="mt-8 py-4 items-center"
                        >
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
        </SafeAreaView>
    );
};

export default RegisterStep1;
