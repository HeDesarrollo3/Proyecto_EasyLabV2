import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth, FamilyMember } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const EditFamilyMember: React.FC = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { user, updateUser, updateFamilyMember } = useAuth();

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        birthDate: '',
        gender: '',
        identificationType: '',
        identification: '',
        relationship: '',
        phone: '',
        eps: '',
        email: '',
        address: ''
    });

    const [isTitular, setIsTitular] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user) {
            if (id === user.id || id === 'titular') {
                setIsTitular(true);
                setFormData({
                    firstName: user.firstName,
                    lastName: user.lastName,
                    birthDate: user.birthDate,
                    gender: user.gender,
                    identificationType: user.identificationType,
                    identification: user.identification,
                    relationship: 'Titular',
                    phone: user.phone,
                    eps: user.eps,
                    email: user.email,
                    address: user.address || ''
                });
            } else {
                const member = user.familyMembers?.find(m => m.id === id);
                if (member) {
                    setIsTitular(false);
                    setFormData({
                        firstName: member.firstName,
                        lastName: member.lastName,
                        birthDate: member.birthDate,
                        gender: member.gender,
                        identificationType: member.identificationType,
                        identification: member.identification,
                        relationship: (member as FamilyMember).relationship || 'Familiar',
                        phone: member.phone,
                        eps: member.eps,
                        email: member.email,
                        address: member.address || ''
                    });
                }
            }
        }
    }, [id, user]);

    const handleInputChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = () => {
        setIsSaving(true);
        setTimeout(() => {
            if (isTitular) {
                updateUser(formData);
            } else if (id) {
                updateFamilyMember(id as string, formData);
            }
            setIsSaving(false);
            router.back();
        }, 800);
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                <View className="px-6 py-4 flex-row items-center border-b border-slate-100 dark:border-slate-800">
                    <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800">
                        <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white flex-1 text-center mr-10">Perfil Familiar</Text>
                </View>

                <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 32, paddingBottom: 120 }}>
                    <View className="items-center mb-8">
                        <View className="w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-[32px] items-center justify-center border-2 border-white dark:border-slate-800 shadow-sm">
                            <MaterialIcons name="face" size={56} color="#3b82f6" />
                        </View>
                        <View className="absolute bottom-5 right-1/2 translate-x-12 w-6 h-6 bg-green-500 rounded-full border-4 border-white dark:border-slate-950" />
                        <View className="mt-4 items-center">
                            <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">Familiar Registrado</Text>
                            <Text className="text-2xl font-black text-slate-900 dark:text-white text-center">{formData.firstName} {formData.lastName}</Text>
                            <Text className="text-sm font-bold text-slate-400 mt-2">{formData.relationship} • ID: {formData.identification}</Text>
                        </View>
                    </View>

                    <View className="gap-y-6">
                        <View className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800">
                            <View className="flex-row items-center gap-2 mb-4">
                                <MaterialIcons name="lock" size={14} color="#94a3b8" />
                                <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Información de Identidad</Text>
                            </View>

                            <View className="gap-y-4">
                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Nombres</Text>
                                        <View className="h-10 bg-white dark:bg-slate-950 px-4 items-center flex-row rounded-xl border border-slate-100 dark:border-slate-800">
                                            <Text className="text-slate-500 text-sm font-medium">{formData.firstName}</Text>
                                        </View>
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Apellidos</Text>
                                        <View className="h-10 bg-white dark:bg-slate-950 px-4 items-center flex-row rounded-xl border border-slate-100 dark:border-slate-800">
                                            <Text className="text-slate-500 text-sm font-medium">{formData.lastName}</Text>
                                        </View>
                                    </View>
                                </View>
                                <View>
                                    <Text className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Documento</Text>
                                    <View className="h-10 bg-white dark:bg-slate-950 px-4 items-center flex-row rounded-xl border border-slate-100 dark:border-slate-800">
                                        <Text className="text-slate-500 text-sm font-medium">{formData.identificationType} {formData.identification}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>

                        <View className="bg-white dark:bg-slate-900 p-6 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-sm">
                            <View className="flex-row items-center gap-2 mb-6">
                                <MaterialIcons name="edit" size={14} color="#3b82f6" />
                                <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Datos Actualizables</Text>
                            </View>

                            <View className="gap-y-5">
                                <View>
                                    <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Teléfono</Text>
                                    <View className="relative">
                                        <View className="absolute left-4 top-3.5 z-10">
                                            <MaterialIcons name="phone-iphone" size={20} color="#94a3b8" />
                                        </View>
                                        <TextInput
                                            className="w-full bg-slate-50 dark:bg-slate-950 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                                            value={formData.phone}
                                            onChangeText={(val) => handleInputChange('phone', val)}
                                            keyboardType="phone-pad"
                                        />
                                    </View>
                                </View>

                                <View>
                                    <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">EPS</Text>
                                    <TextInput
                                        className="w-full bg-slate-50 dark:bg-slate-950 h-12 rounded-2xl px-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                                        value={formData.eps}
                                        onChangeText={(val) => handleInputChange('eps', val)}
                                    />
                                </View>

                                <View>
                                    <Text className="text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Dirección</Text>
                                    <View className="relative">
                                        <View className="absolute left-4 top-3.5 z-10">
                                            <MaterialIcons name="home" size={20} color="#94a3b8" />
                                        </View>
                                        <TextInput
                                            className="w-full bg-slate-50 dark:bg-slate-950 h-12 rounded-2xl pl-12 pr-4 border border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white font-bold"
                                            value={formData.address}
                                            onChangeText={(val) => handleInputChange('address', val)}
                                        />
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </ScrollView>

                <View className="absolute bottom-10 left-6 right-6">
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={isSaving}
                        className={`h-16 rounded-2xl flex-row items-center justify-center gap-3 shadow-xl ${isSaving ? 'bg-slate-200 dark:bg-slate-800' : 'bg-blue-600 shadow-blue-600/20'}`}
                    >
                        {isSaving ? (
                            <ActivityIndicator color="#94a3b8" />
                        ) : (
                            <>
                                <Text className="text-white font-black uppercase tracking-widest text-sm">Guardar Cambios</Text>
                                <MaterialIcons name="verified" size={20} color="white" />
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default EditFamilyMember;
