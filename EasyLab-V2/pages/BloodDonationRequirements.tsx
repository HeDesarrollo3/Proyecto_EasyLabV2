import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    TextInput,
    ActivityIndicator,
    RefreshControl,
    StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { API_BASE_URL } from '../constants/Config';

interface Requirement {
    id: number;
    title: string;
    subtitle: string;
    icon: string;
    category: string;
    order: number;
    isActive: boolean;
}

const CATEGORIES = ['General', 'Salud', 'Mitos', 'Cuidados'];

const BloodDonationRequirements: React.FC = () => {
    const navigation = useNavigation<any>();
    const [requirements, setRequirements] = useState<Requirement[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('General');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchRequirements = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/requirements`);
            const result = await response.json();
            const data = result.data || result;
            if (Array.isArray(data)) {
                setRequirements(data);
            }
        } catch (error) {
            console.error("Error fetching requirements:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchRequirements();
    }, [fetchRequirements]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchRequirements();
    }, [fetchRequirements]);

    const filteredRequirements = useMemo(() => {
        return requirements.filter(req => {
            const matchesCategory = req.category === selectedCategory;
            const matchesSearch = req.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                req.subtitle.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [requirements, selectedCategory, searchQuery]);

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerLeft}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                        >
                            <MaterialIcons name="arrow-back-ios" size={18} color="#475569" style={{ marginLeft: 6 }} />
                        </TouchableOpacity>
                        <View>
                            <Text style={styles.title}>Donación</Text>
                            <Text style={styles.subtitle}>Requisitos</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('profile' as any)}
                        style={styles.profileButton}
                    >
                        <MaterialIcons name="person" size={24} color="#94a3b8" />
                    </TouchableOpacity>
                </View>

                {/* Buscador */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchIcon}>
                        <MaterialIcons name="search" size={20} color="#94a3b8" />
                    </View>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar en esta categoría..."
                        placeholderTextColor="#94a3b8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <ScrollView 
                style={styles.container}
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#dc2626']} />}
            >
                {/* Selector de Categorías */}
                <View style={styles.categoriesWrapper}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
                        {CATEGORIES.map(cat => {
                            const isActive = selectedCategory === cat;
                            return (
                                <TouchableOpacity 
                                    key={cat}
                                    onPress={() => {
                                        setSelectedCategory(cat);
                                        setSearchQuery('');
                                    }}
                                    style={[
                                        styles.categoryItem,
                                        isActive && styles.categoryItemActive
                                    ]}
                                >
                                    <Text style={[
                                        styles.categoryText,
                                        isActive && styles.categoryTextActive
                                    ]}>
                                        {cat}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                <View style={styles.content}>
                    {/* Tarjeta Informativa Proceso (Solo General) */}
                    {selectedCategory === 'General' && !searchQuery && (
                        <View style={styles.infoCard}>
                            <View style={styles.infoCardHeader}>
                                <View style={styles.infoCardIcon}>
                                    <MaterialIcons name="favorite" size={24} color="#3b82f6" />
                                </View>
                                <View style={styles.tag}>
                                    <Text style={styles.tagText}>Paso a Paso</Text>
                                </View>
                            </View>
                            <Text style={styles.infoCardTitle}>Proceso de Donación</Text>
                            <Text style={styles.infoCardDesc}>Donar sangre es un acto sencillo que salva hasta 3 vidas. Aquí te explicamos lo que debes saber hoy.</Text>

                            <View style={{ gap: 16 }}>
                                {[
                                    'Presenta tu documento de identidad original al llegar.',
                                    'Responde con total sinceridad la encuesta médica privada.',
                                    'La extracción dura aproximadamente 10 a 15 minutos.'
                                ].map((step, i) => (
                                    <View key={i} style={styles.stepItem}>
                                        <View style={styles.stepIcon}>
                                            <MaterialIcons name="check" size={12} color="#3b82f6" />
                                        </View>
                                        <Text style={styles.stepText}>{step}</Text>
                                    </View>
                                ))}
                            </View>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('map' as any)}
                                style={styles.mapButton}
                            >
                                <MaterialIcons name="location-on" size={20} color="white" />
                                <Text style={styles.mapButtonText}>Ver Puntos de Donación</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <View>
                        <View style={styles.listHeader}>
                            <Text style={styles.listHeaderText}>
                                {selectedCategory}: {filteredRequirements.length} Requisitos
                            </Text>
                        </View>

                        {loading ? (
                            <ActivityIndicator color="#dc2626" style={{ marginTop: 20 }} />
                        ) : filteredRequirements.length > 0 ? (
                            <View style={{ gap: 12 }}>
                                {filteredRequirements.map((req) => (
                                    <View key={req.id} style={styles.reqCard}>
                                        <View style={styles.reqCardInner}>
                                            <View style={styles.reqIconWrapper}>
                                                <MaterialIcons name={req.icon as any} size={24} color="#3b82f6" />
                                            </View>
                                            <View style={{ flex: 1, paddingRight: 16 }}>
                                                <Text style={styles.reqTitle}>{req.title}</Text>
                                                <Text style={styles.reqSubtitle}>{req.subtitle}</Text>
                                            </View>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <View style={styles.emptyState}>
                                <MaterialIcons name="info-outline" size={48} color="#cbd5e1" />
                                <Text style={styles.emptyText}>No hay requisitos en esta sección</Text>
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#fff' },
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#f1f5f9' },
    title: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
    subtitle: { fontSize: 10, fontWeight: '900', color: '#dc2626', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 },
    profileButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' },
    searchContainer: { position: 'relative' },
    searchIcon: { position: 'absolute', left: 16, top: 14, zIndex: 10 },
    searchInput: { width: '100%', height: 48, paddingLeft: 48, paddingRight: 16, backgroundColor: '#f8fafc', borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', color: '#1e293b' },
    categoriesWrapper: { height: 50, marginTop: 8 },
    categoryItem: { paddingHorizontal: 24, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 8, borderWidth: 1, backgroundColor: '#f8fafc', borderColor: '#f1f5f9' },
    categoryItemActive: { backgroundColor: '#dc2626', borderColor: '#dc2626' },
    categoryText: { fontWeight: '700', fontSize: 14, color: '#64748b' },
    categoryTextActive: { color: '#fff' },
    content: { paddingHorizontal: 24, marginTop: 24 },
    infoCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, borderWidth: 1, borderColor: '#f1f5f9', marginBottom: 32, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
    infoCardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
    infoCardIcon: { padding: 12, borderRadius: 16, backgroundColor: '#eff6ff' },
    tag: { backgroundColor: 'rgba(220, 38, 38, 0.1)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
    tagText: { fontSize: 9, fontWeight: '900', color: '#dc2626', textTransform: 'uppercase' },
    infoCardTitle: { fontSize: 22, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    infoCardDesc: { fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 20 },
    stepItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    stepIcon: { marginTop: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: '#eff6ff', alignItems: 'center', justifyContent: 'center' },
    stepText: { fontSize: 14, color: '#334155', flex: 1 },
    mapButton: { width: '100%', marginTop: 32, backgroundColor: '#dc2626', paddingVertical: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, elevation: 4, shadowColor: '#dc2626', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    mapButtonText: { color: 'white', fontWeight: '700' },
    listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 16 },
    listHeaderText: { fontSize: 10, fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1 },
    reqCard: { backgroundColor: '#fff', padding: 16, borderRadius: 20, borderWidth: 1, borderColor: '#f1f5f9', elevation: 1 },
    reqCardInner: { flexDirection: 'row', alignItems: 'center', gap: 16, flex: 1 },
    reqIconWrapper: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#f8fafc', alignItems: 'center', justifyContent: 'center' },
    reqTitle: { fontWeight: '700', color: '#1e293b', fontSize: 15 },
    reqSubtitle: { fontSize: 12, color: '#64748b', marginTop: 2, lineHeight: 18 },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
    emptyText: { color: '#94a3b8', fontWeight: '700', marginTop: 16 },
});

export default BloodDonationRequirements;
