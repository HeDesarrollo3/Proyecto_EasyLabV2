import React, { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import SimpleLoading from '../components/SimpleLoading';

/**
 * Pantalla de entrada (Splash/Redirector)
 * Esta es la primera pantalla que el sistema de navegación carga.
 * Muestra el cargador y decide si enviar al usuario al Login o al Home.
 */
export default function Index() {
    const { isLoading, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        // No hacemos nada mientras el AuthContext está cargando la sesión
        if (isLoading) return;

        // Forzamos una espera de 2 segundos para que el usuario vea el cargador
        // y para asegurar que la navegación se asiente correctamente.
        const timer = setTimeout(() => {
            if (isAuthenticated) {
                console.log("🚀 Usuario autenticado, redirigiendo a Home");
                router.replace('/home');
            } else {
                console.log("🔐 Usuario no autenticado, redirigiendo a Login");
                router.replace('/login');
            }
        }, 2000);

        return () => clearTimeout(timer);
    }, [isLoading, isAuthenticated]);

    return <SimpleLoading />;
}
