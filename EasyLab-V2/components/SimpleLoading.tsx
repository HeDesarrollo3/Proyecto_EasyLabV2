import { View, Text, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { APP_ASSETS } from '../constants/Config';

/**
 * Vista de carga simple y elegante que coincide con la estética de EasyLab.
 */
const SimpleLoading: React.FC = () => {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                {/* Logo central con transparencia */}
                <Image 
                    source={APP_ASSETS.LOADING_LOGO} 
                    style={styles.logo} 
                    resizeMode="contain" 
                />
                
                <ActivityIndicator size="large" color="#dc2626" />
                <Text style={styles.text}>Cargando...</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // Slate 50 (Combinado exactamente con el fondo del logo)
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        gap: 16,
    },
    logo: {
        width: 100,
        height: 100,
        marginBottom: 10,
    },
    text: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B', // Slate 500
        letterSpacing: 0.5,
    },
});

export default SimpleLoading;
