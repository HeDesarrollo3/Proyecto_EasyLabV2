import { View, Text, TouchableOpacity, ScrollView, RefreshControl, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';

const FamilyGroup: React.FC = () => {
    const router = useRouter();
    const { familyMembers, removeFamilyMember, fetchFamilyMembers } = useAuth();
    const insets = useSafeAreaInsets();
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchFamilyMembers();
        setRefreshing(false);
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert(
            "Eliminar Familiar",
            `¿Estás seguro de eliminar a ${name} de tu grupo familiar?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        const result = await removeFamilyMember(id);
                        if (!result.success) {
                            Alert.alert("Error", result.message || "No se pudo eliminar el familiar.");
                        }
                    }
                }
            ]
        );
    };

    return (
        <View className="flex-1 bg-slate-50 dark:bg-slate-950" style={{ paddingTop: insets.top }}>
            {/* Header Elite */}
            <View className="flex-row items-center justify-between px-6 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 z-10">
                <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
                    <MaterialIcons name="arrow-back-ios" size={18} color="#64748b" />
                </TouchableOpacity>
                <Text className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[4px]">Mi Grupo Familiar</Text>
                <View className="w-8" />
            </View>

            <ScrollView 
                className="flex-1 px-6" 
                contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#dc2626" />
                }
            >
                <View className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-3xl flex-row items-start gap-4 border border-blue-100 dark:border-blue-800/30 mb-8">
                    <MaterialIcons name="info" size={24} color="#2563eb" />
                    <Text className="flex-1 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                        Gestiona los miembros de tu familia para agendar citas y ver sus resultados de laboratorio desde una sola cuenta.
                    </Text>
                </View>

                <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Miembros registrados</Text>

                <View className="gap-y-4">
                    {familyMembers.length === 0 ? (
                        <View className="py-12 items-center justify-center">
                            <View className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full items-center justify-center mb-4">
                                <MaterialIcons name="people-outline" size={32} color="#94a3b8" />
                            </View>
                            <Text className="text-slate-400 text-center text-sm px-10">No has registrado familiares aún.</Text>
                        </View>
                    ) : (
                        familyMembers.map((member) => {
                            const fullName = `${member.FirstName} ${member.LastName}`;
                            const idLabel = `${member.IdentificationType} ${member.Identification}`;
                            const iconName = 'person'; // Género ya no viene en el listado ligero
                            const ageLabel = member.Age === 1 ? '1 año' : `${member.Age} años`;

                            return (
                                <View
                                    key={member.PatientUserId}
                                    className="bg-white dark:bg-slate-900 p-4 rounded-[24px] flex-row items-center justify-between border border-slate-100 dark:border-slate-800 shadow-sm"
                                >
                                    <View className="flex-1 flex-row items-center gap-4">
                                        <View className="w-12 h-12 rounded-2xl items-center justify-center bg-blue-50 dark:bg-blue-900/20">
                                            <MaterialIcons name={iconName} size={28} color="#3b82f6" />
                                        </View>
                                        <View className="flex-1">
                                            <Text className="font-bold text-slate-800 dark:text-white text-base" numberOfLines={1}>
                                                {fullName}
                                            </Text>
                                            <View className="flex-row items-center gap-2 mt-1">
                                                <Text className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-500 font-bold">
                                                    {ageLabel}
                                                </Text>
                                                <Text className="text-[10px] text-slate-400">{idLabel}</Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View className="flex-row items-center gap-2">
                                        <TouchableOpacity
                                            onPress={() => router.push(`/edit-family/${String(member.PatientUserId)}`)}
                                            activeOpacity={0.7}
                                            className="w-10 h-10 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-900/20 border border-blue-100/50 dark:border-blue-800/30"
                                        >
                                            <MaterialIcons name="mode-edit" size={20} color="#3b82f6" />
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => handleDelete(String(member.PatientUserId), fullName)}
                                            activeOpacity={0.7}
                                            className="w-10 h-10 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/10 border border-red-100/50 dark:border-red-900/30"
                                        >
                                            <MaterialIcons name="delete-outline" size={20} color="#ef4444" />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>
            </ScrollView>

            <View 
                className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-100 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95"
                style={{ paddingBottom: Math.max(insets.bottom, 16) }}
            >
                <TouchableOpacity
                    onPress={() => router.push('/add-family-1')}
                    className="w-full bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl shadow-red-600/20 active:opacity-90"
                >
                    <MaterialIcons name="add" size={24} color="white" />
                    <Text className="text-white font-black uppercase tracking-widest text-sm">Añadir Familiar</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default FamilyGroup;
