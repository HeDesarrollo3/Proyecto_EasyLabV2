import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Share,
    Platform,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../constants/Config';

interface DonationItem {
    id: string;
    date: string;
    type: string;
    location: string;
    icon: string;
    color: string;
    status: string; // 'Exitosa' | 'Rechazada'
    observation?: string;
    rawDate: Date;
    isPreDonation?: boolean;
}

const CategoryCard = ({ title, icon, colorClass, items, expanded, onToggle, navToDetail }: any) => {
    const hasItems = items.length > 0;
    
    // Tailwind colors dynamically
    const headerBg = colorClass === 'red' ? 'bg-red-50 dark:bg-red-900/20' : colorClass === 'orange' ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-slate-100 dark:bg-slate-800';
    const iconColor = colorClass === 'red' ? '#ef4444' : colorClass === 'orange' ? '#f97316' : '#64748b';

    return (
        <View className="bg-white dark:bg-slate-900 rounded-[24px] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden mb-2">
            <TouchableOpacity 
                onPress={onToggle}
                activeOpacity={0.7}
                className="p-4 flex-row items-center justify-between"
            >
                <View className="flex-row items-center gap-4">
                    <View className={`w-12 h-12 rounded-2xl items-center justify-center ${headerBg}`}>
                        <MaterialIcons name={icon} size={24} color={iconColor} />
                    </View>
                    <View>
                        <Text className="font-bold text-slate-800 dark:text-white text-base">{title}</Text>
                        <Text className="text-[10px] text-slate-500 font-medium mt-0.5">{items.length} {items.length === 1 ? 'registro' : 'registros'}</Text>
                    </View>
                </View>
                <MaterialIcons name={expanded ? "keyboard-arrow-up" : "keyboard-arrow-down"} size={24} color="#cbd5e1" />
            </TouchableOpacity>
            
            {expanded && (
                <View className="px-4 pb-4 pt-1 border-t border-slate-50 dark:border-slate-800/50">
                    {!hasItems ? (
                        <Text className="text-center text-slate-400 py-4 text-xs italic">No hay donaciones en esta categoría.</Text>
                    ) : (
                        <View className="gap-y-2 mt-2">
                            {items.map((item: any) => (
                                <TouchableOpacity
                                    key={`${item.id}-${item.isPreDonation ? 'pre' : 'don'}`}
                                    onPress={() => navToDetail(item)}
                                    className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-[16px] flex-row items-center justify-between"
                                >
                                    <View>
                                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.date}</Text>
                                        <Text className="font-bold text-slate-700 dark:text-slate-200 text-xs">{item.type}</Text>
                                        <View className="flex-row items-center gap-1 mt-1">
                                            <MaterialIcons name="location-on" size={10} color="#94a3b8" />
                                            <Text className="text-[9px] text-slate-500 font-medium">{item.location}</Text>
                                        </View>
                                    </View>
                                    <MaterialIcons name="chevron-right" size={20} color="#cbd5e1" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>
            )}
        </View>
    );
};

const DonorCards: React.FC = () => {
    const router = useRouter();
    const { user } = useAuth();
    const [showInviteFeedback, setShowInviteFeedback] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [donationHistory, setDonationHistory] = useState<DonationItem[]>([]);
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
    const [nextDonationDate, setNextDonationDate] = useState<string>('Calculando...');
    const [bloodType, setBloodType] = useState<string>('N/A');
    const [donorInfo, setDonorInfo] = useState<any>(null);

    const parseDateStr = (dateStr: string) => {
        if (!dateStr) return new Date();
        const [day, month, year] = dateStr.split('/');
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    useEffect(() => {
        const fetchDonationData = async () => {
            console.log("Iniciando fetchDonationData. User actual:", JSON.stringify(user));
            
            if (!user?.identification) {
                console.log("Falta identification en el usuario. abortando fetch.");
                setNextDonationDate('Datos de usuario incompletos');
                setIsLoading(false);
                return;
            }

            const idType = user.identificationType || 'CC';

            try {
                // 1. Obtener idpoblador
                const pobladorResponse = await fetch(`${API_BASE_URL}/tharsis/poblador`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        idtipodocumento: idType,
                        numerodocumento: user.identification
                    })
                });

                const pobladorData = await pobladorResponse.json();
                console.log("Poblador Data:", JSON.stringify(pobladorData));
                const pobladorResult = pobladorData?.data?.result?.[0]?.respuesta?.data?.[0];
                
                if (!pobladorResult) {
                    setDonationHistory([]);
                    setNextDonationDate('No hay datos disponibles');
                    setIsLoading(false);
                    return;
                }

                const idPoblador = parseInt(pobladorResult.idpoblador, 10);
                console.log("Consultando donaciones para idPoblador:", idPoblador);
                
                // 1.5 Obtener Detalle del Poblador para el Grupo Sanguíneo
                try {
                    const detalleResponse = await fetch(`${API_BASE_URL}/tharsis/poblador-detalle`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ idpoblador: idPoblador })
                    });
                    const detalleData = await detalleResponse.json();
                    
                    // En este endpoint, la respuesta es el objeto directamente, no un array dentro de data
                    const detalleResult = detalleData?.data?.result?.[0]?.respuesta;
                    
                    if (detalleResult) {
                        setDonorInfo(detalleResult);
                        // Mapeo: Tharsis suele enviar '0' para el grupo 'O'
                        let grupo = detalleResult.abo || '';
                        if (grupo === '0') grupo = 'O';
                        
                        const rh = detalleResult.rh || '';
                        if (grupo || rh) {
                            setBloodType(`${grupo}${rh}`.trim());
                        }
                    }
                } catch (error) {
                    console.log("Error obteniendo el detalle del poblador:", error);
                }
                
                // 2. Obtener Donaciones Exitosas
                const donacionesResponse = await fetch(`${API_BASE_URL}/tharsis/donaciones`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idpoblador: idPoblador })
                });
                
                const donacionesData = await donacionesResponse.json();
                console.log("Donaciones Data completado");
                
                let donacionesList = [];
                if (donacionesData?.data?.result?.[0]?.respuesta && Array.isArray(donacionesData.data.result[0].respuesta)) {
                    donacionesList = donacionesData.data.result[0].respuesta;
                }

                console.log("Consultando pre-donaciones...");
                // 3. Obtener Pre-donaciones (Rechazos)
                const preDonacionesResponse = await fetch(`${API_BASE_URL}/tharsis/predonaciones`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idpoblador: idPoblador, pagina: 1, registros: 10 })
                });
                
                const preDonacionesData = await preDonacionesResponse.json();
                console.log("Pre-donaciones Data completado");
                
                let preDonacionesList = [];
                if (preDonacionesData?.data?.result?.[0]?.respuesta?.data && Array.isArray(preDonacionesData.data.result[0].respuesta.data)) {
                    preDonacionesList = preDonacionesData.data.result[0].respuesta.data;
                }

                // 4. Mapear y Combinar
                let allItems: DonationItem[] = [];

                donacionesList.forEach((item: any) => {
                    const isPlaquetas = item.tipoextracciondescripcion?.toLowerCase().includes('plaqueta');
                    allItems.push({
                        id: item.iddonacion,
                        date: item.fechaextraccion,
                        type: item.tipoextracciondescripcion || 'SANGRE TOTAL',
                        location: item.colectadescripcion || 'Sede Principal',
                        icon: isPlaquetas ? 'layers' : 'bloodtype',
                        color: isPlaquetas ? 'orange' : 'red',
                        status: 'Exitosa',
                        rawDate: parseDateStr(item.fechaextraccion),
                        isPreDonation: false,
                        observation: item.Observa || ''
                    });
                });

                preDonacionesList.forEach((item: any) => {
                    const isPlaquetas = item.tipoextracciondescripcion?.toLowerCase().includes('plaqueta');
                    allItems.push({
                        id: item.iddonacion,
                        date: item.fechaextraccion,
                        type: item.tipoextracciondescripcion || 'SANGRE TOTAL',
                        location: item.colectadescripcion || 'Sede Principal',
                        icon: 'cancel',
                        color: 'gray',
                        status: 'Rechazada',
                        rawDate: parseDateStr(item.fechaextraccion),
                        isPreDonation: true,
                        observation: item.Observa || item.aliasrechazo || 'Rechazo no especificado'
                    });
                });

                // Ordenar por fecha descendente
                allItems.sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());
                setDonationHistory(allItems);

                // 5. Calcular Próxima Fecha Hábil
                // Buscar la última donación exitosa
                const lastSuccessful = allItems.find(item => !item.isPreDonation);
                if (lastSuccessful) {
                    const nextDate = new Date(lastSuccessful.rawDate);
                    const isPlaquetas = lastSuccessful.type.toLowerCase().includes('plaqueta') || lastSuccessful.type.toLowerCase().includes('aféresis') || lastSuccessful.type.toLowerCase().includes('aferesis');
                    if (isPlaquetas) {
                        nextDate.setDate(nextDate.getDate() + 15); // 15 días para plaquetas
                    } else {
                        // 3 meses para hombres, 4 para mujeres
                        const monthsToAdd = user.gender === 'F' ? 4 : 3;
                        nextDate.setMonth(nextDate.getMonth() + monthsToAdd);
                    }
                    
                    const now = new Date();
                    now.setHours(0,0,0,0);
                    if (nextDate <= now) {
                        setNextDonationDate('Hoy (Disponible)');
                    } else {
                        setNextDonationDate(formatDate(nextDate));
                    }
                } else {
                    setNextDonationDate('Hoy (Disponible)');
                }

                setIsLoading(false);
            } catch (error) {
                console.error("Error fetching Tharsis data:", error);
                setNextDonationDate('Error de conexión');
                setIsLoading(false);
            }
        };

        fetchDonationData();
    }, [user]);

    const handleInvite = async () => {
        try {
            const result = await Share.share({
                message: '¡Hola! Te invito a salvar vidas con EasyLab. Donar sangre es regalar una oportunidad más a quien lo necesita. Únete al programa de donantes aquí: https://www.higueraescalante.com/banco-de-sangre/',
            });
            if (result.action === Share.sharedAction) {
                setShowInviteFeedback(true);
                setTimeout(() => setShowInviteFeedback(false), 3000);
            }
        } catch (error: any) {
            console.log(error.message);
        }
    };

    const navToDetail = (item: DonationItem) => {
        // Pasamos los parámetros al detail stringificados incluyendo la info del donante para el PDF
        const itemStr = JSON.stringify({
            id: item.id,
            date: item.date,
            type: item.type,
            location: item.location,
            status: item.status,
            observation: item.observation,
            isPreDonation: item.isPreDonation,
            donorInfo: donorInfo
        });
        router.push({ pathname: '/donation-detail/[id]', params: { id: item.id, data: itemStr } });
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <View className="px-6 py-4 flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900 shadow-sm"
                >
                    <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} className="dark:text-white" />
                </TouchableOpacity>
                <View className="items-center">
                    <Text className="text-lg font-bold text-slate-900 dark:text-white">Donante de Vida</Text>
                    <Text className="text-[9px] font-black text-red-600 uppercase tracking-widest mt-0.5">EasyLab Oficial</Text>
                </View>
                <View className="w-10" />
            </View>

            <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}>

                {/* Banner de Referidos */}
                <View className="bg-red-600 rounded-[32px] p-8 relative overflow-hidden mb-8 shadow-xl shadow-red-600/20">
                    <View className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full" />
                    <View className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full" />

                    <View className="items-center">
                        <View className="w-16 h-16 bg-white/20 rounded-2xl items-center justify-center mb-4">
                            <MaterialIcons name="diversity-1" size={32} color="white" />
                        </View>

                        <Text className="text-2xl font-black text-white text-center mb-2">Salva Vidas con Amigos</Text>
                        <Text className="text-xs text-white/80 text-center mb-8 max-w-[240px]">
                            Invita a tus conocidos y juntos multipliquen las oportunidades de vida.
                        </Text>

                        <TouchableOpacity
                            onPress={handleInvite}
                            className="w-full bg-white py-4 rounded-2xl flex-row items-center justify-center gap-3 shadow-lg"
                        >
                            <MaterialIcons name="share" size={20} color="#ef4444" />
                            <Text className="text-red-600 font-black uppercase tracking-widest text-[11px]">Compartir Invitación</Text>
                        </TouchableOpacity>

                        <View className="flex-row items-center justify-center gap-2 mt-4 opacity-80">
                            <MaterialIcons name="workspace-premium" size={14} color="white" />
                            <Text className="text-[10px] font-black text-white uppercase tracking-widest">Aporta a tu comunidad</Text>
                        </View>
                    </View>
                </View>

                {/* Tarjeta de Próxima Donación */}
                <View className="bg-white dark:bg-slate-900 rounded-[32px] p-6 border border-slate-100 dark:border-slate-800 shadow-sm items-center mb-8">
                    <View className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl items-center justify-center mb-4">
                        <MaterialIcons name="calendar-month" size={32} color="#ef4444" />
                    </View>
                    <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Próxima Fecha Hábil</Text>
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#ef4444" />
                    ) : (
                        <Text className="text-xl font-bold text-slate-900 dark:text-white">{nextDonationDate}</Text>
                    )}

                    <TouchableOpacity
                        onPress={() => router.push('/donation-requirements')}
                        className="mt-4 px-6 py-2 rounded-full border border-slate-100 dark:border-slate-800"
                    >
                        <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revisar Requisitos</Text>
                    </TouchableOpacity>
                </View>

                {/* Historial */}
                <View className="space-y-4">
                    <View className="flex-row items-center justify-between px-1 mb-2">
                        <Text className="text-[11px] font-black uppercase tracking-widest text-slate-400">Historial de Aportes</Text>
                        <View className="flex-row items-center gap-2">
                            <Text className="text-[10px] font-bold text-slate-500">RH:</Text>
                            <View className="bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-lg border border-red-100 dark:border-red-950">
                                <Text className="text-[10px] font-black text-red-600">{bloodType}</Text>
                            </View>
                        </View>
                    </View>

                    {isLoading ? (
                        <View className="py-10 items-center justify-center">
                            <ActivityIndicator size="large" color="#ef4444" />
                            <Text className="text-xs text-slate-400 mt-4">Consultando banco de sangre...</Text>
                        </View>
                    ) : (
                        <View className="gap-y-1">
                            <CategoryCard 
                                title="Sangre Total" 
                                icon="bloodtype" 
                                colorClass="red" 
                                items={donationHistory.filter(item => !item.isPreDonation && item.type.toLowerCase().includes('sangre total'))}
                                expanded={expandedCategory === 'Sangre Total'}
                                onToggle={() => setExpandedCategory(expandedCategory === 'Sangre Total' ? null : 'Sangre Total')}
                                navToDetail={navToDetail}
                            />
                            <CategoryCard 
                                title="Eritroaféresis" 
                                icon="layers" 
                                colorClass="orange" 
                                items={donationHistory.filter(item => !item.isPreDonation && !item.type.toLowerCase().includes('sangre total'))}
                                expanded={expandedCategory === 'Eritroaféresis'}
                                onToggle={() => setExpandedCategory(expandedCategory === 'Eritroaféresis' ? null : 'Eritroaféresis')}
                                navToDetail={navToDetail}
                            />
                            {/* <CategoryCard 
                                title="Rechazadas" 
                                icon="cancel" 
                                colorClass="gray" 
                                items={donationHistory.filter(item => item.isPreDonation)}
                                expanded={expandedCategory === 'Rechazadas'}
                                onToggle={() => setExpandedCategory(expandedCategory === 'Rechazadas' ? null : 'Rechazadas')}
                                navToDetail={navToDetail}
                            /> */}
                            {donationHistory.length === 0 && (
                                <Text className="text-center text-slate-400 mt-4 text-sm">No se encontraron donaciones previas.</Text>
                            )}
                        </View>
                    )}
                </View>

                <View className="mt-12 mb-8 bg-slate-50 dark:bg-slate-900 p-6 rounded-[24px] items-center border border-dashed border-slate-200 dark:border-slate-800">
                    <Text className="text-xs text-slate-500 dark:text-slate-400 text-center italic font-medium leading-relaxed">
                        "Donar sangre es regalar una oportunidad más a quien lo necesita. Gracias por ser parte de este cambio."
                    </Text>
                </View>
                <Text className="text-center text-[9px] text-slate-300 font-black uppercase tracking-[0.3em] mb-10">EasyLab Digital 2.0</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

export default DonorCards;
