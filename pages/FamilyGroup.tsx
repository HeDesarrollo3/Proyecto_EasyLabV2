import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    Image,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth, FamilyMember } from '../context/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

const FamilyGroup: React.FC = () => {
    const router = useRouter();
    const { user, removeFamilyMember } = useAuth();

    const allMembers = [
        ...(user ? [{
            id: user.id || 'titular',
            name: `${user.firstName} ${user.lastName}`,
            relationship: 'Titular',
            icon: 'person' as const,
            color: 'slate',
            isOwner: true
        }] : []),
        ...(user?.familyMembers?.map((m: FamilyMember) => ({
            id: m.id,
            name: `${m.firstName} ${m.lastName}`,
            relationship: m.relationship || 'Familiar',
            icon: (m.gender === 'F' ? 'woman' : 'person') as any,
            color: 'blue',
            isOwner: false
        })) || [])
    ];

    const handleDelete = (id: string, name: string) => {
        Alert.alert(
            "Eliminar Familiar",
            `¿Estás seguro de eliminar a ${name} de tu grupo familiar?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () => removeFamilyMember(id)
                }
            ]
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center gap-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 dark:bg-slate-800"
                    >
                        <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white">Mi Grupo Familiar</Text>
                </View>
                <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC2Z-AblSBkv49My5EQTKG-Ps0ce5LZM6N05Q53ExT3AqI9JwprtVhKWxM4lgYadfllIhI1NFkF7adpL1hDNhSUwS358H6FaWJudpmqK-blqqDSH7fStxERG_T9gObwlbkjfemEtc0c5hNUH6_FmtIBDPsO56-qiL25zktBEN5xrORvdqiCcBWUoTyvXDI1-s3UM_4ZfnsB3Geb740cYRXLcQRAgE84GwcDxSZklMc9Nt2L_NWVE5iS_GwjZ4fYWJZKtMjlZnMqAB_r' }}
                    className="w-8 h-8 rounded-lg"
                />
            </View>

            <ScrollView className="flex-1 px-6" contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}>
                <View className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-3xl flex-row items-start gap-4 border border-blue-100 dark:border-blue-800/30 mb-8">
                    <MaterialIcons name="info" size={24} color="#2563eb" />
                    <Text className="flex-1 text-sm text-blue-800 dark:text-blue-300 leading-relaxed">
                        Gestiona los miembros de tu familia para agendar citas y ver sus resultados de laboratorio desde una sola cuenta.
                    </Text>
                </View>

                <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Miembros registrados</Text>

                <View className="gap-y-4">
                    {allMembers.map((member) => (
                        <View
                            key={member.id}
                            className="bg-white dark:bg-slate-900 p-4 rounded-[24px] flex-row items-center justify-between border border-slate-100 dark:border-slate-800 shadow-sm"
                        >
                            <View className="flex-row items-center gap-4">
                                <View className={`w-12 h-12 rounded-2xl items-center justify-center ${member.isOwner ? 'bg-slate-100 dark:bg-slate-800' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                                    <MaterialIcons name={member.icon as any} size={28} color={member.isOwner ? '#475569' : '#3b82f6'} />
                                </View>
                                <View>
                                    <Text className="font-bold text-slate-800 dark:text-white text-base">{member.name}</Text>
                                    {member.isOwner ? (
                                        <View className="bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full mt-1 self-start">
                                            <Text className="text-[10px] font-black text-red-600 uppercase tracking-tighter">Titular</Text>
                                        </View>
                                    ) : (
                                        <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1">{member.relationship}</Text>
                                    )}
                                </View>
                            </View>
                            <View className="flex-row items-center gap-3">
                                <TouchableOpacity
                                    onPress={() => router.push(`/edit-family/${String(member.id)}`)}
                                    className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800"
                                >
                                    <MaterialIcons name="edit" size={20} color="#94a3b8" />
                                </TouchableOpacity>
                                {!member.isOwner && (
                                    <TouchableOpacity
                                        onPress={() => handleDelete(String(member.id), member.name)}
                                        className="w-10 h-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-900/20"
                                    >
                                        <MaterialIcons name="delete-outline" size={22} color="#ef4444" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            </ScrollView>

            <View className="absolute bottom-10 left-6 right-6">
                <TouchableOpacity
                    onPress={() => router.push('/add-family-1')}
                    className="bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-xl shadow-red-600/20 border border-white/10"
                >
                    <MaterialIcons name="add" size={24} color="white" />
                    <Text className="text-white font-black uppercase tracking-widest text-sm">Añadir Familiar</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default FamilyGroup;
