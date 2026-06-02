import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
    Animated, 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity, 
    Platform, 
    StatusBar 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { socket } from '../utils/socket';

export interface Notification {
    id: string | number;
    title: string;
    description: string;
    time: string;
    type: 'success' | 'info' | 'promo' | 'warning';
    icon: string;
    read?: boolean;
}

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    addNotification: (notification: Omit<Notification, 'id' | 'read'>) => void;
    markAsRead: (id: string | number) => void;
    markAllAsRead: () => void;
    clearAll: () => void;
    deleteNotification: (id: string | number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY = '@easylab_notifications';

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [activeToast, setActiveToast] = useState<Notification | null>(null);

    // Animación de deslizamiento de la alerta flotante (Toast)
    const slideAnim = useRef(new Animated.Value(-150)).current;
    const timerRef = useRef<any>(null);

    // Cargar notificaciones guardadas al iniciar
    useEffect(() => {
        const loadNotifications = async () => {
            try {
                const saved = await AsyncStorage.getItem(STORAGE_KEY);
                if (saved) {
                    setNotifications(JSON.parse(saved));
                }
            } catch (error) {
                console.error('Error loading notifications:', error);
            }
        };
        loadNotifications();
    }, []);

    // Guardar notificaciones cuando cambian
    useEffect(() => {
        const saveNotifications = async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
            } catch (error) {
                console.error('Error saving notifications:', error);
            }
        };
        saveNotifications();
    }, [notifications]);

    // Función para ocultar el Toast con animación
    const hideToast = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        Animated.timing(slideAnim, {
            toValue: -150,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setActiveToast(null);
        });
    }, [slideAnim]);

    // Función para mostrar el Toast con animación
    const showToast = useCallback((notif: Notification) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        setActiveToast(notif);

        // Deslizar hacia abajo (entrada)
        Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 40,
            friction: 8,
        }).start();

        // Descartar automáticamente tras 5 segundos
        timerRef.current = setTimeout(() => {
            hideToast();
        }, 5000);
    }, [slideAnim, hideToast]);

    // Configurar listeners de Socket.IO
    useEffect(() => {
        console.log('[Socket] Inicializando listeners. Conectando a Socket.IO...');
        
        // Asegurar que el socket esté conectado explícitamente al montar el Provider
        if (!socket.connected) {
            socket.connect();
        }

        // Logs de estado de conexión para desarrollo en Metro
        const onConnect = () => {
            console.log('[Socket] Conectado exitosamente con ID:', socket.id);
        };

        const onConnectError = (error: Error) => {
            console.error('[Socket] Error de conexión:', error.message);
        };

        const onDisconnect = (reason: string) => {
            console.log('[Socket] Desconectado del servidor. Motivo:', reason);
        };

        // Evento cuando el admin envía un mensaje masivo
        const handleNewNotification = (payload: any) => {
            console.log('[Socket] Nueva notificación recibida via socket:', payload);
            
            const newNotif: Notification = {
                id: Date.now(), // ID temporal basado en tiempo
                title: payload.title || 'Nueva Notificación',
                description: payload.message || payload.description || '',
                time: 'Ahora',
                type: payload.type || 'info',
                icon: payload.icon || (payload.type === 'promo' ? 'local-offer' : payload.type === 'success' ? 'check-circle' : 'notifications'),
                read: false,
            };

            setNotifications(prev => [newNotif, ...prev]);

            // Disparar el banner de notificación premium
            showToast(newNotif);
        };

        socket.on('connect', onConnect);
        socket.on('connect_error', onConnectError);
        socket.on('disconnect', onDisconnect);
        socket.on('new_notification', handleNewNotification);
        socket.on('notification', handleNewNotification); // Por si el evento se llama diferente
        socket.on('message', handleNewNotification); // Módulo de mensajería

        return () => {
            socket.off('connect', onConnect);
            socket.off('connect_error', onConnectError);
            socket.off('disconnect', onDisconnect);
            socket.off('new_notification', handleNewNotification);
            socket.off('notification', handleNewNotification);
            socket.off('message', handleNewNotification);
        };
    }, [showToast]);

    const addNotification = useCallback((notif: Omit<Notification, 'id' | 'read'>) => {
        const newNotif: Notification = {
            ...notif,
            id: Date.now(),
            read: false,
        };
        setNotifications(prev => [newNotif, ...prev]);
    }, []);

    const markAsRead = useCallback((id: string | number) => {
        setNotifications(prev => prev.map(n => 
            n.id === id ? { ...n, read: true } : n
        ));
    }, []);

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    const deleteNotification = useCallback((id: string | number) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    // Helper para mapear colores e iconos según el tipo de notificación
    const getIconDetails = (type: string, customIcon?: string) => {
        let name = 'notifications';
        let color = '#3b82f6'; // Azul primario
        let bgStyle = styles.infoIcon;

        if (type === 'success') {
            name = 'check-circle';
            color = '#10b981'; // Verde esmeralda
            bgStyle = styles.successIcon;
        } else if (type === 'warning') {
            name = 'warning';
            color = '#ef4444'; // Rojo carmín
            bgStyle = styles.warningIcon;
        } else if (type === 'promo') {
            name = 'local-offer';
            color = '#f59e0b'; // Ámbar/Naranja
            bgStyle = styles.promoIcon;
        }

        if (customIcon) {
            name = customIcon;
        }

        return { name, color, bgStyle };
    };

    const iconDetails = activeToast ? getIconDetails(activeToast.type, activeToast.icon) : null;

    return (
        <NotificationContext.Provider value={{
            notifications,
            unreadCount,
            addNotification,
            markAsRead,
            markAllAsRead,
            clearAll,
            deleteNotification
        }}>
            {children}

            {activeToast && iconDetails && (
                <Animated.View 
                    style={[
                        styles.toastContainer, 
                        { transform: [{ translateY: slideAnim }] }
                    ]}
                >
                    <TouchableOpacity 
                        activeOpacity={0.9} 
                        style={styles.toastCard}
                        onPress={hideToast}
                    >
                        {/* Icono de Tipo */}
                        <View style={[styles.iconContainer, iconDetails.bgStyle]}>
                            <MaterialIcons name={iconDetails.name as any} size={22} color={iconDetails.color} />
                        </View>
                        
                        {/* Contenido de la Notificación */}
                        <View style={styles.content}>
                            <Text style={styles.title} numberOfLines={1}>
                                {activeToast.title}
                            </Text>
                            <Text style={styles.description} numberOfLines={2}>
                                {activeToast.description}
                            </Text>
                        </View>
                        
                        {/* Botón de Cierre */}
                        <TouchableOpacity style={styles.closeButton} onPress={hideToast}>
                            <MaterialIcons name="close" size={16} color="#94a3b8" />
                        </TouchableOpacity>
                    </TouchableOpacity>
                </Animated.View>
            )}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};

// Estilos del Banner Premium de Notificación
const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : StatusBar.currentHeight ? StatusBar.currentHeight + 10 : 30,
        left: 16,
        right: 16,
        zIndex: 9999,
        elevation: 10,
    },
    toastCard: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    iconContainer: {
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    successIcon: {
        backgroundColor: '#ecfdf5', // Verde ultra sutil
    },
    infoIcon: {
        backgroundColor: '#eff6ff', // Azul sutil
    },
    warningIcon: {
        backgroundColor: '#fef2f2', // Rojo sutil
    },
    promoIcon: {
        backgroundColor: '#fffbeb', // Amarillo/Naranja sutil
    },
    content: {
        flex: 1,
        marginRight: 8,
    },
    title: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 2,
    },
    description: {
        fontSize: 11,
        color: '#64748b',
        lineHeight: 15,
    },
    closeButton: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8fafc',
    }
});
