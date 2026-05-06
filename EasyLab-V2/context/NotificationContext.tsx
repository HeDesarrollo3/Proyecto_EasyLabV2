import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

    // Configurar listeners de Socket.IO
    useEffect(() => {
        // Evento cuando el admin envía un mensaje masivo
        const handleNewNotification = (payload: any) => {
            console.log('Nueva notificación recibida via socket:', payload);
            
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
        };

        socket.on('new_notification', handleNewNotification);
        socket.on('notification', handleNewNotification); // Por si el evento se llama diferente
        socket.on('message', handleNewNotification); // Módulo de mensajería

        return () => {
            socket.off('new_notification', handleNewNotification);
            socket.off('notification', handleNewNotification);
            socket.off('message', handleNewNotification);
        };
    }, []);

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
