import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const AddFamilyStep1: React.FC = () => {
    const router = useRouter();
    const { familyRegisterData, updateFamilyRegisterData } = useAuth();

    const [formData, setFormData] = useState({
        firstName: familyRegisterData.firstName || '',
        lastName: familyRegisterData.lastName || '',
        birthDate: familyRegisterData.birthDate || '',
        gender: familyRegisterData.gender || '',
        identificationType: familyRegisterData.identificationType || 'TI',
        identification: familyRegisterData.identification || '',
        phone: familyRegisterData.phone || '',
        eps: familyRegisterData.eps || '',
        email: familyRegisterData.email || '',
        relationship: familyRegisterData.relationship || ''
    });

    const handleInputChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNext = () => {
        updateFamilyRegisterData(formData);
        router.push('/add-family-2');
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                    <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800">
                        <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                    </TouchableOpacity>
                    <View className="items-center">
                        <Text className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Crear cuenta</Text>
                        <Text className="text-[10px] font-bold text-red-600 uppercase mt-0.5">Paso 1 de 3</Text>
                    </View>
                    <View className="w-10" />
                </View>

                <View className="flex-row px-6 pt-4 gap-2">
                    <View className="h-1.5 flex-1 bg-red-600 rounded-full" />
                    <View className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-900 rounded-full" />
                    <View className="h-1.5 flex-1 bg-slate-100 dark:bg-slate-900 rounded-full" />
                </View>

                <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}>
                    <View className="flex-row items-center gap-4 mb-8">
                        <View className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl items-center justify-center">
                            <MaterialIcons name="person-add" size={32} color="#3b82f6" />
                        </View>
                        <View>
                            <Text className="text-xl font-bold text-slate-900 dark:text-white">Información Personal</Text>
                            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Ingresa los datos del familiar.</Text>
                        </View>
                    </View>

                    <View className="space-y-5">
                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Nombres</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10">
                                    <MaterialIcons name="person" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="Ej: Juan Camilo"
                                    placeholderTextColor="#94a3b8"
                                    value={formData.firstName}
                                    onChangeText={(val) => handleInputChange('firstName', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Apellidos</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10">
                                    <MaterialIcons name="badge" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="Ej: Pérez Rodríguez"
                                    placeholderTextColor="#94a3b8"
                                    value={formData.lastName}
                                    onChangeText={(val) => handleInputChange('lastName', val)}
                                />
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">F. Nacimiento</Text>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl px-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="AAAA-MM-DD"
                                    placeholderTextColor="#94a3b8"
                                    value={formData.birthDate}
                                    onChangeText={(val) => handleInputChange('birthDate', val)}
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Género</Text>
                                <View className="relative">
                                    <TextInput
                                        className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl px-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                        placeholder="M / F"
                                        placeholderTextColor="#94a3b8"
                                        value={formData.gender}
                                        onChangeText={(val) => handleInputChange('gender', val)}
                                    />
                                </View>
                            </View>
                        </View>

                        <View className="flex-row gap-4">
                            <View className="w-24">
                                <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Tipo ID</Text>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl px-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="CC"
                                    placeholderTextColor="#94a3b8"
                                    value={formData.identificationType}
                                    onChangeText={(val) => handleInputChange('identificationType', val)}
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Nº Identificación</Text>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl px-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="12345678"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="numeric"
                                    value={formData.identification}
                                    onChangeText={(val) => handleInputChange('identification', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Parentesco</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10">
                                    <MaterialIcons name="family-restroom" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="Hijo, Cónyuge, etc."
                                    placeholderTextColor="#94a3b8"
                                    value={formData.relationship}
                                    onChangeText={(val) => handleInputChange('relationship', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Teléfono</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10">
                                    <MaterialIcons name="phone-iphone" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="+57 300..."
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="phone-pad"
                                    value={formData.phone}
                                    onChangeText={(val) => handleInputChange('phone', val)}
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Correo</Text>
                            <View className="relative">
                                <View className="absolute left-4 top-3.5 z-10">
                                    <MaterialIcons name="mail" size={20} color="#94a3b8" />
                                </View>
                                <TextInput
                                    className="w-full bg-slate-50 dark:bg-slate-900 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white"
                                    placeholder="correo@ejemplo.com"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={formData.email}
                                    onChangeText={(val) => handleInputChange('email', val)}
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>

                <View className="absolute bottom-6 left-6 right-6">
                    <TouchableOpacity
                        onPress={handleNext}
                        className="bg-blue-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl shadow-blue-600/20"
                    >
                        <Text className="text-white font-black uppercase tracking-widest text-sm">Siguiente</Text>
                        <MaterialIcons name="arrow-forward" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default AddFamilyStep1;
