import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    ScrollView,
    TextInput
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const PreparationGuide: React.FC = () => {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 pt-4 pb-4">
                <View className="flex-row items-center justify-between mb-6">
                    <View className="flex-row items-center gap-3">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 shadow-sm"
                        >
                            <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                        </TouchableOpacity>
                        <Text className="text-2xl font-bold text-slate-900 dark:text-white">Preparación</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => router.push('/profile')}
                        className="w-10 h-10 rounded-full items-center justify-center bg-slate-100 dark:bg-slate-800"
                    >
                        <MaterialIcons name="person" size={24} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                <View className="relative">
                    <View className="absolute left-4 top-3.5 z-10">
                        <MaterialIcons name="search" size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        className="w-full h-12 pl-12 pr-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-white"
                        placeholder="Buscar examen o prueba..."
                        placeholderTextColor="#94a3b8"
                    />
                </View>
            </View>

            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 150 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 py-2 gap-x-3 h-14">
                    <TouchableOpacity className="px-6 h-10 rounded-full bg-red-600 items-center justify-center shadow-md shadow-red-600/20 mr-2">
                        <Text className="text-white font-bold text-sm">Todos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="px-6 h-10 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 items-center justify-center mr-2">
                        <Text className="text-slate-500 dark:text-slate-400 font-bold text-sm">Sangre</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="px-6 h-10 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 items-center justify-center mr-2">
                        <Text className="text-slate-500 dark:text-slate-400 font-bold text-sm">Orina</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="px-6 h-10 rounded-full bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 items-center justify-center mr-2">
                        <Text className="text-slate-500 dark:text-slate-400 font-bold text-sm">Imágenes</Text>
                    </TouchableOpacity>
                </ScrollView>

                <View className="px-6 mt-6 space-y-6">
                    <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Instrucciones Detalladas</Text>

                    <View className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-sm border border-slate-100 dark:border-slate-800 mt-4">
                        <View className="flex-row items-start justify-between mb-4">
                            <View className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
                                <MaterialIcons name="water-drop" size={24} color="#3b82f6" />
                            </View>
                            <View className="bg-red-600/10 px-3 py-1 rounded-full">
                                <Text className="text-[9px] font-black text-red-600 uppercase">Crítico: Ayuno</Text>
                            </View>
                        </View>
                        <Text className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Glucosa en Ayunas</Text>
                        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">Prueba fundamental para medir los niveles de azúcar en la sangre y detectar diabetes o prediabetes.</Text>

                        <View className="gap-y-4">
                            <View className="flex-row items-start gap-4">
                                <View className="mt-1 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center">
                                    <MaterialIcons name="check" size={14} color="#10b981" />
                                </View>
                                <Text className="text-sm text-slate-700 dark:text-slate-300 flex-1">Mantener ayuno estricto de <Text className="font-bold">8 a 10 horas</Text> previo a la toma de muestra.</Text>
                            </View>
                            <View className="flex-row items-start gap-4">
                                <View className="mt-1 w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 items-center justify-center">
                                    <MaterialIcons name="check" size={14} color="#10b981" />
                                </View>
                                <Text className="text-sm text-slate-700 dark:text-slate-300 flex-1">Solo se permite la ingesta de <Text className="font-bold">agua simple</Text> en cantidades moderadas.</Text>
                            </View>
                            <View className="flex-row items-start gap-4">
                                <View className="mt-1 w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/30 items-center justify-center">
                                    <MaterialIcons name="close" size={14} color="#ef4444" />
                                </View>
                                <Text className="text-sm text-slate-700 dark:text-slate-300 flex-1">No fumar, no mascar chicle ni realizar ejercicio intenso antes de la prueba.</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            onPress={() => router.push('/new-order-1')}
                            className="w-full mt-8 bg-red-600 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg"
                        >
                            <MaterialIcons name="calendar-today" size={20} color="white" />
                            <Text className="text-white font-bold">Agendar Cita</Text>
                        </TouchableOpacity>
                    </View>

                    <View className="mt-10">
                        <View className="flex-row items-center justify-between px-1 mb-4">
                            <Text className="text-[10px] font-black uppercase tracking-widest text-slate-400">Otros Exámenes</Text>
                            <TouchableOpacity><Text className="text-sm font-semibold text-red-600 tracking-tight">Ver todos</Text></TouchableOpacity>
                        </View>

                        <View className="gap-y-3">
                            {[
                                { id: 1, title: 'Perfil Lipídico', sub: 'Ayuno de 12 horas requerido', icon: 'science' },
                                { id: 2, title: 'Hemoglobina Glicosilada (HbA1c)', sub: 'No requiere ayuno', icon: 'biotech' },
                                { id: 3, title: 'Uroanálisis Completo', sub: 'Primera orina de la mañana', icon: 'opacity' },
                                { id: 4, title: 'Perfil Tiroideo (TSH)', sub: 'Informar uso de medicamentos', icon: 'healing' },
                            ].map((exam) => (
                                <TouchableOpacity
                                    key={exam.id}
                                    className="bg-white dark:bg-slate-900 p-4 rounded-[20px] flex-row items-center justify-between border border-slate-100 dark:border-slate-800 shadow-sm"
                                >
                                    <View className="flex-row items-center gap-4">
                                        <View className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 items-center justify-center">
                                            <MaterialIcons name={exam.icon as any} size={24} color="#3b82f6" />
                                        </View>
                                        <View>
                                            <Text className="font-bold text-slate-800 dark:text-white text-[15px]">{exam.title}</Text>
                                            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{exam.sub}</Text>
                                        </View>
                                    </View>
                                    <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PreparationGuide;
