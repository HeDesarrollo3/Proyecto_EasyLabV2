import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useService } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const NewOrderStep1: React.FC = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { updateNewOrderData } = useService();

    const [serviceFor, setServiceFor] = useState<'me' | 'family'>('me');
    const [selectedFamilyId, setSelectedFamilyId] = useState<string | null>(null);

    const familyMembers = (user?.familyMembers || []) as import('../context/AuthContext').FamilyMember[];

    const handleNext = async () => {
        let patientName = '';
        let patientId = '';

        if (serviceFor === 'me' && user) {
            patientName = `${user.firstName} ${user.lastName}`;
            patientId = 'me';
        } else if (serviceFor === 'family') {
            const selectedMember = familyMembers.find(m => m.id === selectedFamilyId);
            if (selectedMember) {
                patientName = `${selectedMember.firstName} ${selectedMember.lastName}`;
                patientId = String(selectedMember.id);
            }
        }

        if (patientName) {
            updateNewOrderData({
                patientId,
                patientName,
                address: user?.address || 'Dirección Principal'
            });
            router.push('/new-order-2');
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => router.back()} className="size-12 items-center justify-center rounded-full">
                        <MaterialIcons name="arrow-back-ios" size={24} color="#181111" className="dark:text-white" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold flex-1 text-center mr-12 text-slate-900 dark:text-white">
                        Solicitud de Orden
                    </Text>
                </View>
                <View className="mt-4 px-2">
                    <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-[11px] font-black uppercase text-red-600">Paso 1 de 3</Text>
                        <Text className="text-[11px] font-bold uppercase text-slate-400">Datos Iniciales</Text>
                    </View>
                    <View className="flex-row h-1.5 w-full gap-2 rounded-full bg-slate-100 dark:bg-slate-800">
                        <View className="h-full w-1/3 rounded-full bg-red-600"></View>
                        <View className="h-full w-1/3 rounded-full bg-slate-200 dark:bg-slate-700"></View>
                        <View className="h-full w-1/3 rounded-full bg-slate-200 dark:bg-slate-700"></View>
                    </View>
                </View>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 150 }}>
                {/* Aviso Importante */}
                <View className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/20 p-5 rounded-3xl relative overflow-hidden mb-8">
                    <View className="absolute -right-4 -top-4 opacity-10">
                        <MaterialIcons name="notification-important" size={96} color="#d97706" />
                    </View>
                    <View className="flex-row items-start gap-4">
                        <View className="w-12 h-12 bg-amber-500 rounded-2xl items-center justify-center shadow-lg">
                            <MaterialIcons name="info" size={24} color="white" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">Toma de Muestras</Text>
                            <Text className="text-lg font-black text-slate-800 dark:text-amber-50">
                                Domicilios disponibles de: {'\n'}
                                <Text className="text-2xl text-amber-600">05:00 AM — 09:00 AM</Text>
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Selección de Paciente */}
                <View className="mb-8">
                    <Text className="text-lg font-black text-slate-900 dark:text-white mb-4">¿Para quién es el servicio?</Text>
                    <View className="flex-row gap-4 p-2 bg-slate-100 dark:bg-slate-800/50 rounded-2xl">
                        <TouchableOpacity
                            onPress={() => { setServiceFor('me'); setSelectedFamilyId(null); }}
                            className={`flex-1 py-4 items-center rounded-xl ${serviceFor === 'me' ? 'bg-white dark:bg-slate-700 shadow-md' : ''}`}
                        >
                            <Text className={`font-bold ${serviceFor === 'me' ? 'text-red-600' : 'text-slate-500'}`}>Para mí</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setServiceFor('family')}
                            className={`flex-1 py-4 items-center rounded-xl ${serviceFor === 'family' ? 'bg-white dark:bg-slate-700 shadow-md' : ''}`}
                        >
                            <Text className={`font-bold ${serviceFor === 'family' ? 'text-red-600' : 'text-slate-500'}`}>Familiar</Text>
                        </TouchableOpacity>
                    </View>

                    {serviceFor === 'family' && (
                        <View className="mt-6">
                            <Text className="text-xs font-black text-slate-400 uppercase mb-3">Tus Familiares Registrados</Text>
                            <View className="gap-y-3">
                                {familyMembers.map((member) => (
                                    <TouchableOpacity
                                        key={member.id}
                                        onPress={() => setSelectedFamilyId(String(member.id))}
                                        className={`flex-row items-center gap-4 p-4 rounded-2xl border-2 ${selectedFamilyId === member.id ? 'border-red-600 bg-white dark:bg-slate-800 shadow-md' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'}`}
                                    >
                                        <View className={`w-12 h-12 rounded-xl items-center justify-center ${selectedFamilyId === member.id ? 'bg-red-600/10' : 'bg-white dark:bg-slate-700'}`}>
                                            <MaterialIcons name={member.gender === 'F' ? 'woman' : 'person'} size={24} color={selectedFamilyId === member.id ? '#3b82f6' : '#94a3b8'} />
                                        </View>
                                        <View className="flex-1">
                                            <Text className={`font-bold text-sm ${selectedFamilyId === member.id ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                                                {member.firstName} {member.lastName}
                                            </Text>
                                            <Text className="text-[10px] font-black text-slate-400 uppercase">{member.relationship || 'Familiar'}</Text>
                                        </View>
                                        {selectedFamilyId === member.id && (
                                            <View className="w-6 h-6 bg-red-600 rounded-full items-center justify-center">
                                                <MaterialIcons name="check" size={14} color="white" />
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TouchableOpacity
                                onPress={() => router.push('/add-family-1')}
                                className="w-full mt-4 flex-row items-center justify-center gap-2 py-3 border-2 border-dashed border-red-600/20 rounded-2xl"
                            >
                                <MaterialIcons name="person-add" size={18} color="#3b82f6" />
                                <Text className="text-red-600 font-bold text-sm">Añadir otro familiar</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Dirección */}
                <View className="mb-8">
                    <View className="flex-row justify-between items-center mb-4">
                        <Text className="text-lg font-black text-slate-900 dark:text-white">Dirección de Toma</Text>
                        <TouchableOpacity onPress={() => router.push('/register-2')}>
                            <Text className="text-red-600 text-[11px] font-black uppercase">Cambiar</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="flex-row items-center gap-5 p-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                        <View className="w-14 h-14 bg-slate-50 dark:bg-slate-800 rounded-2xl items-center justify-center">
                            <MaterialIcons name="home" size={32} color="#94a3b8" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-lg font-bold text-slate-800 dark:text-white">{user?.address || 'Sin dirección registrada'}</Text>
                            <Text className="text-slate-500 text-sm">Dirección Principal</Text>
                        </View>
                        <View className="w-8 h-8 bg-green-500 rounded-full items-center justify-center">
                            <MaterialIcons name="check" size={18} color="white" />
                        </View>
                    </View>
                </View>

                <View className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/30 flex-row gap-4 border border-slate-100 dark:border-slate-800 items-start">
                    <MaterialIcons name="verified-user" size={24} color="#3b82f6" />
                    <Text className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase flex-1">
                        Confirmaremos tus datos de contacto antes de asignar al profesional de salud.
                    </Text>
                </View>
            </ScrollView>

            {/* Button Fixed */}
            <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 p-6 border-t border-slate-100 dark:border-slate-800 pb-10">
                <TouchableOpacity
                    onPress={handleNext}
                    disabled={serviceFor === 'family' && !selectedFamilyId}
                    className={`w-full py-5 rounded-2xl flex-row items-center justify-center gap-3 ${serviceFor === 'family' && !selectedFamilyId ? 'bg-slate-300' : 'bg-red-600'}`}
                >
                    <Text className="text-white font-black text-base uppercase tracking-widest">ACEPTAR Y AGENDAR DÍA</Text>
                    <MaterialIcons name="arrow-forward" size={20} color="white" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default NewOrderStep1;
