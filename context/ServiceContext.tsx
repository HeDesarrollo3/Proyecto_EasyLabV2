import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Order {
    id: string;
    date: string;
    timestamp: number;
    address: string;
    patientName: string;
    patientId: string;
    status: 'Agendado' | 'En Camino' | 'Completado' | 'Cancelado';
    serviceType: string;
    exams?: string[];
    attachments?: string[];
    price: number;
    rated: boolean;
}

interface NewOrderData {
    patientId?: string;
    patientName?: string;
    address?: string;
    date?: Date;
    serviceType?: string;
    exams?: string[];
    attachments?: string[];
}

interface ServiceContextType {
    orders: Order[];
    newOrderData: NewOrderData;
    updateNewOrderData: (data: Partial<NewOrderData>) => void;
    addOrder: (finalData?: Partial<NewOrderData>) => Promise<string>;
    updateOrder: (id: string, data: Partial<Order>) => Promise<void>;
    cancelOrder: (id: string) => Promise<void>;
    resetNewOrderData: () => void;
    getOrderById: (id: string) => Order | undefined;
}

const ServiceContext = createContext<ServiceContextType | undefined>(undefined);

export const useService = () => {
    const context = useContext(ServiceContext);
    if (!context) throw new Error('useService must be used within a ServiceProvider');
    return context;
};

export const ServiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [newOrderData, setNewOrderData] = useState<NewOrderData>({});

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const storedOrders = await AsyncStorage.getItem('mockOrders');
                if (storedOrders) {
                    try {
                        setOrders(JSON.parse(storedOrders));
                    } catch (parseError) {
                        console.error('Failed to parse mockOrders', parseError);
                        // Fallback to initial orders if parse fails
                        const initialOrders: Order[] = [
                            {
                                id: 'DOM-8842',
                                date: '15 Oct 2023, 08:00 AM',
                                timestamp: new Date('2023-10-15T08:00:00').getTime(),
                                address: 'Carrera 15 #100-24',
                                patientName: 'María García',
                                patientId: 'family-1',
                                status: 'Completado',
                                serviceType: 'Exámenes de Laboratorio',
                                exams: ['Hemograma Completo', 'Glucosa'],
                                price: 85200,
                                rated: false
                            }
                        ];
                        setOrders(initialOrders);
                        await AsyncStorage.setItem('mockOrders', JSON.stringify(initialOrders));
                    }
                } else {
                    const initialOrders: Order[] = [
                        {
                            id: 'DOM-8842',
                            date: '15 Oct 2023, 08:00 AM',
                            timestamp: new Date('2023-10-15T08:00:00').getTime(),
                            address: 'Carrera 15 #100-24',
                            patientName: 'María García',
                            patientId: 'family-1',
                            status: 'Completado',
                            serviceType: 'Exámenes de Laboratorio',
                            exams: ['Hemograma Completo', 'Glucosa'],
                            price: 85200,
                            rated: false
                        }
                    ];
                    setOrders(initialOrders);
                    await AsyncStorage.setItem('mockOrders', JSON.stringify(initialOrders));
                }
            } catch (e) {
                console.error(e);
            }
        };
        loadOrders();
    }, []);

    const updateNewOrderData = (data: Partial<NewOrderData>) => setNewOrderData(prev => ({ ...prev, ...data }));

    const addOrder = async (finalData?: Partial<NewOrderData>): Promise<string> => {
        const orderData = { ...newOrderData, ...finalData };
        if (!orderData.date || !orderData.patientName) return '';

        const newId = `DOM-${Math.floor(1000 + Math.random() * 9000)}`;
        const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        const formattedDate = orderData.date.toLocaleDateString('es-CO', dateOptions);

        const newOrder: Order = {
            id: newId,
            date: formattedDate,
            timestamp: orderData.date.getTime(),
            address: orderData.address || 'Dirección Principal',
            patientName: orderData.patientName,
            patientId: orderData.patientId || 'me',
            status: 'Agendado',
            serviceType: 'Exámenes de Laboratorio',
            exams: orderData.exams || [],
            attachments: orderData.attachments || [],
            price: 85200,
            rated: false
        };

        const updatedOrders = [newOrder, ...orders];
        setOrders(updatedOrders);
        await AsyncStorage.setItem('mockOrders', JSON.stringify(updatedOrders));
        setNewOrderData({});
        return newId;
    };

    const updateOrder = async (id: string, data: Partial<Order>) => {
        const updatedOrders = orders.map(order => order.id === id ? { ...order, ...data } : order);
        setOrders(updatedOrders);
        await AsyncStorage.setItem('mockOrders', JSON.stringify(updatedOrders));
    };

    const cancelOrder = async (id: string) => {
        await updateOrder(id, { status: 'Cancelado' });
    };

    const resetNewOrderData = () => setNewOrderData({});
    const getOrderById = (id: string) => orders.find(o => o.id === id);

    return (
        <ServiceContext.Provider value={{
            orders, newOrderData, updateNewOrderData, addOrder, updateOrder, cancelOrder, resetNewOrderData, getOrderById
        }}>
            {children}
        </ServiceContext.Provider>
    );
};
