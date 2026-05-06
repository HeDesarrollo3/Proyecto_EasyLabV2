import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput
} from 'react-native';
import { useRouter } from 'expo-router';
import { useService } from '../context/ServiceContext';
import { MaterialIcons } from '@expo/vector-icons';

const HomeServiceHistory: React.FC = () => {
    const router = useRouter();
    const { orders } = useService();
    const [activeTab, setActiveTab] = useState('Todos');
    const [searchId, setSearchId] = useState('');

    const tabs = ['Todos', 'Agendado', 'En Camino', 'Completado'];

    const filteredServices = orders.filter(s => {
        const matchesTab = activeTab === 'Todos' || s.status === activeTab;
        const matchesId = s.id.toLowerCase().includes(searchId.toLowerCase());
        return matchesTab && matchesId;
    });

    const statusStyles: Record<string, { bg: string, text: string }> = {
        'En Camino': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-red-600 dark:text-blue-400' },
        'Completado': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
        'Cancelado': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
        'Agendado': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <View className="flex-row items-center justify-between mb-6">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 shadow-sm"
                    >
                        <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-slate-900 dark:text-white">Mis Domicilios</Text>
                    <View className="w-10" />
                </View>

                <View className="relative mb-6">
                    <View className="absolute left-4 top-3.5 z-10">
                        <MaterialIcons name="search" size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        placeholder="Buscar por ID de servicio..."
                        placeholderTextColor="#94a3b8"
                        value={searchId}
                        onChangeText={setSearchId}
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm"
                    />
                    {searchId.length > 0 && (
                        <TouchableOpacity
                            onPress={() => setSearchId('')}
                            className="absolute right-4 top-3.5"
                        >
                            <MaterialIcons name="cancel" size={18} color="#cbd5e1" />
                        </TouchableOpacity>
                    )}
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 pb-2">
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            onPress={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-full border ${activeTab === tab
                                ? 'bg-red-600 border-red-600'
                                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                                } mr-2`}
                        >
                            <Text className={`text-xs font-bold ${activeTab === tab ? 'text-white' : 'text-slate-500'}`}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {filteredServices.length > 0 ? (
                    filteredServices.map((service) => (
                        <TouchableOpacity
                            key={service.id}
                            onPress={() => router.push(`/home-service-detail/${service.id}`)}
                            className="bg-white dark:bg-slate-900 p-5 rounded-[28px] border border-slate-100 dark:border-slate-800 mb-4 shadow-sm"
                        >
                            <View className="flex-row justify-between items-start mb-4">
                                <View className="flex-row items-center gap-3">
                                    <View className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                        <MaterialIcons
                                            name={service.status === 'En Camino' ? 'motorcycle' : 'event'}
                                            size={20}
                                            color="#94a3b8"
                                        />
                                    </View>
                                    <View>
                                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID {service.id}</Text>
                                        <Text className="font-bold text-slate-800 dark:text-white text-sm mt-0.5">{service.date}</Text>
                                    </View>
                                </View>
                                <View className={`px-2 py-1 rounded-lg ${statusStyles[service.status]?.bg || 'bg-slate-100'}`}>
                                    <Text className={`text-[9px] font-black uppercase tracking-widest ${statusStyles[service.status]?.text || 'text-slate-500'}`}>
                                        {service.status}
                                    </Text>
                                </View>
                            </View>

                            <View className="flex-row items-start gap-3 mb-4">
                                <MaterialIcons name="location-pin" size={18} color="#cbd5e1" />
                                <Text className="text-sm text-slate-500 dark:text-slate-400 leading-tight font-medium flex-1">{service.address}</Text>
                            </View>

                            <View className="flex-row items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                                <View className="flex-row items-center gap-2">
                                    <View className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center">
                                        <MaterialIcons name="person" size={14} color="#94a3b8" />
                                    </View>
                                    <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">{service.patientName}</Text>
                                </View>

                                {service.status === 'Agendado' ? (
                                    <TouchableOpacity
                                        onPress={() => router.push(`/reprogram-home-service/${service.id}`)}
                                        className="bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg"
                                    >
                                        <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Reprogramar</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <View className="flex-row items-center gap-1">
                                        <Text className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Ver Detalles</Text>
                                        <MaterialIcons name="chevron-right" size={16} color="#2563eb" />
                                    </View>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View className="items-center justify-center py-20 px-10">
                        <View className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full items-center justify-center mb-6">
                            <MaterialIcons name="search-off" size={40} color="#cbd5e1" />
                        </View>
                        <Text className="text-lg font-bold text-slate-800 dark:text-white mb-2">Sin coincidencias</Text>
                        <Text className="text-sm text-slate-500 text-center leading-relaxed">
                            No encontramos servicios con el ID <Text className="font-bold text-blue-600">"{searchId}"</Text> en la categoría <Text className="font-bold text-slate-900 dark:text-white">{activeTab}</Text>.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

export default HomeServiceHistory;
