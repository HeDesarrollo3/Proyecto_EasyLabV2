import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ImageBackground,
    Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

const AboutUs: React.FC = () => {
    const router = useRouter();

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-4 py-4 border-b border-slate-100 dark:border-slate-800 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => router.back()} className="size-12 items-center justify-center">
                    <MaterialIcons name="arrow-back-ios" size={24} color="#181111" className="dark:text-white" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-slate-900 dark:text-white flex-1 text-center mr-12">
                    Sobre Nosotros
                </Text>
            </View>

            <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Hero Image Section */}
                <View className="px-4 py-3">
                    <ImageBackground
                        source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBphqTK6QgMgv-anQl1rxSxQx4RjHtGHt8xB_cQMkzJD6rkMdaeQMlN12-zkZNDlh1a9QEw0MxjNUWPRHU_4P0JKd9FvBylB6uBuh0Wph9wtc8Yek5p1fQZwxtzXe3UaIkKgpUy360jfg75Hf45ma4b7rDdtVq0vc2cp3endL03qxmL1v6oiinvVXypzYe4_LPp37o3NgXU0b6zOrVqMKLqfVjlQS_RTuXHiJTjHPRWmwaoD4qS-TfiZvx3ZNoMxlHQV9Ts91yYdrj4' }}
                        className="w-full h-64 justify-end rounded-2xl overflow-hidden shadow-sm"
                    >
                        <View className="bg-black/40 p-6">
                            <View className="bg-red-600 self-start px-3 py-1 rounded-full">
                                <Text className="text-white text-[10px] font-bold uppercase tracking-widest">Desde 2008</Text>
                            </View>
                        </View>
                    </ImageBackground>
                </View>

                {/* Quiénes Somos Section */}
                <View className="px-6 mt-4">
                    <Text className="text-slate-900 dark:text-white text-3xl font-bold leading-tight mb-4">
                        Quiénes Somos
                    </Text>
                    <Text className="text-slate-600 dark:text-slate-400 text-base leading-relaxed mb-6">
                        EasyLab nació con el firme propósito de transformar el diagnóstico médico en una experiencia ágil, precisa y humana. A lo largo de nuestra historia, nos hemos consolidado como líderes en servicios de laboratorio clínico, integrando tecnología de vanguardia y un equipo humano altamente calificado.
                    </Text>

                    <View className="bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <View className="flex-row items-center gap-3 mb-3">
                            <MaterialIcons name="track-changes" size={24} color="#3b82f6" />
                            <Text className="text-red-600 font-bold text-lg">Nuestra Misión</Text>
                        </View>
                        <Text className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                            Brindar servicios de salud diagnóstica con los más altos estándares de calidad, facilitando la interacción entre pacientes y especialistas mediante procesos administrativos eficientes y resultados confiables en tiempo récord.
                        </Text>
                    </View>
                </View>

                {/* Nuestras Sedes Section */}
                <View className="px-6 mt-10">
                    <View className="flex-row items-center justify-between mb-6">
                        <Text className="text-slate-900 dark:text-white text-2xl font-bold">Nuestras Sedes</Text>
                        <Text className="text-red-600 text-sm font-semibold">2 Ubicaciones</Text>
                    </View>

                    <View className="gap-y-4">
                        {[
                            { name: 'Sede Central', address: 'Calle Principal 123, Centro Médico', hours: 'Lunes a Sábado: 7:00 AM - 6:00 PM' },
                            { name: 'Sede Norte', address: 'Avenida Libertad 456, Distrito Norte', hours: 'Lunes a Viernes: 8:00 AM - 5:00 PM' }
                        ].map((sede, idx) => (
                            <View key={idx} className="bg-white dark:bg-slate-900 p-5 rounded-[24px] border border-slate-100 dark:border-slate-800 shadow-sm">
                                <View className="flex-row gap-4 mb-4">
                                    <View className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-2xl h-fit">
                                        <MaterialIcons name="location-on" size={24} color="#3b82f6" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="font-bold text-lg text-slate-900 dark:text-white">{sede.name}</Text>
                                        <Text className="text-sm text-slate-500 mt-0.5">{sede.address}</Text>
                                        <Text className="text-[10px] text-slate-400 font-bold uppercase mt-2 tracking-widest">{sede.hours}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    onPress={() => router.push('/map')}
                                    className="w-full py-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl flex-row items-center justify-center gap-2"
                                >
                                    <MaterialIcons name="map" size={18} color="#3b82f6" />
                                    <Text className="text-red-600 font-bold">Ver en Mapa</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Contacto Section */}
                <View className="px-6 mt-10 mb-12">
                    <Text className="text-slate-900 dark:text-white text-2xl font-bold mb-6">Contacto</Text>
                    <View className="gap-y-3">
                        <TouchableOpacity className="flex-row items-center p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                            <View className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
                                <MaterialIcons name="call" size={24} color="#3b82f6" />
                            </View>
                            <View className="ml-4 flex-1">
                                <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Teléfono</Text>
                                <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">+34 900 123 456</Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                        </TouchableOpacity>

                        <TouchableOpacity className="flex-row items-center p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                            <View className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
                                <MaterialIcons name="mail" size={24} color="#3b82f6" />
                            </View>
                            <View className="ml-4 flex-1">
                                <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Correo</Text>
                                <Text className="text-base font-bold text-slate-900 dark:text-white mt-0.5">contacto@easylab.com</Text>
                            </View>
                            <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
                        </TouchableOpacity>
                    </View>

                    <View className="mt-10 items-center">
                        <Text className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-6">Síguenos en redes</Text>
                        <View className="flex-row justify-center gap-10">
                            <TouchableOpacity className="items-center gap-2">
                                <View className="size-14 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center">
                                    <MaterialIcons name="public" size={24} color="#3b82f6" />
                                </View>
                                <Text className="text-[9px] font-bold uppercase text-slate-400">Web</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="items-center gap-2">
                                <View className="size-14 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center">
                                    <MaterialIcons name="camera-alt" size={24} color="#3b82f6" />
                                </View>
                                <Text className="text-[9px] font-bold uppercase text-slate-400">Instagram</Text>
                            </TouchableOpacity>
                            <TouchableOpacity className="items-center gap-2">
                                <View className="size-14 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center">
                                    <MaterialIcons name="chat" size={24} color="#3b82f6" />
                                </View>
                                <Text className="text-[9px] font-bold uppercase text-slate-400">WhatsApp</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default AboutUs;
