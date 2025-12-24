import React, { useContext, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { COLORS } from '../../constants';

const RegisterScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [department, setDepartment] = useState('');
    
    // Simple toggle for MVP, can be a proper dropdown
    const [isAdmin, setIsAdmin] = useState(false); 

    const { register, isLoading } = useContext(AuthContext);

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }
        
        const role = isAdmin ? 'admin' : 'student';
        if (role === 'student' && !department) {
             Alert.alert('Error', 'Department is required for students');
             return;
        }

        try {
            await register(name, email, password, role, department);
        } catch (error) {
            Alert.alert('Registration Failed', error.response?.data?.message || 'Something went wrong');
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Create Account</Text>
                <Text style={styles.subtitle}>Join Campus FixIt today</Text>
            </View>

            <View style={styles.form}>
                <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    value={name}
                    onChangeText={setName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                {/* Role Toggle - Simple Implementation */}
                <TouchableOpacity 
                    style={styles.roleToggle} 
                    onPress={() => setIsAdmin(!isAdmin)}
                >
                    <Text style={styles.roleText}>
                        Registering as: <Text style={{fontWeight: 'bold', color: COLORS.primary}}>{isAdmin ? 'Admin' : 'Student'}</Text>
                    </Text>
                    <Text style={styles.roleSubText}>(Tap to switch)</Text>
                </TouchableOpacity>

                {!isAdmin && (
                    <TextInput
                        style={styles.input}
                        placeholder="Department (e.g., CS, IT, Mech)"
                        value={department}
                        onChangeText={setDepartment}
                    />
                )}

                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleRegister}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Sign Up</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={styles.link}>Login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        padding: 20,
    },
    header: {
        marginBottom: 40,
        marginTop: 40
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    form: {
        marginBottom: 20,
    },
    input: {
        backgroundColor: COLORS.white,
        padding: 15,
        borderRadius: 10,
        marginBottom: 15,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    roleToggle: {
        marginBottom: 15,
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#E0E7FF',
        borderRadius: 8
    },
    roleText: {
        fontSize: 16,
        color: COLORS.text
    },
    roleSubText: {
        fontSize: 12,
        color: COLORS.textLight
    },
    button: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        marginTop: 20,
        justifyContent: 'center',
    },
    footerText: {
        color: COLORS.textLight,
        fontSize: 16,
    },
    link: {
        color: COLORS.primary,
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default RegisterScreen;
