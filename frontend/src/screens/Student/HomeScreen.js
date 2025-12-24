import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../../context/AuthContext';
import { COLORS, API_URL } from '../../constants';

const HomeScreen = ({ navigation }) => {
    const { user, userToken, logout } = useContext(AuthContext);
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const isFocused = useIsFocused();

    const fetchIssues = async () => {
        try {
            const response = await axios.get(`${API_URL}/issues`, {
                headers: { Authorization: `Bearer ${userToken}` },
            });
            setIssues(response.data);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to fetch issues');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        if (isFocused) {
            fetchIssues();
        }
    }, [isFocused]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchIssues();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Open': return COLORS.danger;
            case 'In Progress': return COLORS.warning;
            case 'Resolved': return COLORS.success;
            default: return COLORS.textLight;
        }
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('IssueDetail', { issue: item })}>
            {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
            )}
            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={styles.category}>{item.category}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
                {item.remarks ? (
                     <Text style={styles.remarks}>Admin: {item.remarks}</Text>
                ) : null}
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>Hello, {user?.name}</Text>
                    <Text style={styles.subtext}>Your Reported Issues</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                     <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={issues}
                    renderItem={renderItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No issues reported yet.</Text>
                        </View>
                    }
                />
            )}

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CreateIssue')}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: COLORS.white,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    welcome: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    subtext: {
        color: COLORS.textLight,
        fontSize: 14,
    },
    logoutBtn: {
        padding: 5
    },
    logoutText: {
        color: COLORS.danger,
        fontWeight: 'bold'
    },
    list: {
        padding: 20,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 15,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardImage: {
        width: '100%',
        height: 150,
    },
    cardContent: {
        padding: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    category: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.textLight,
        textTransform: 'uppercase',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    statusText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 5,
    },
    cardDescription: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 5
    },
    remarks: {
        fontSize: 12,
        color: COLORS.primary,
        fontStyle: 'italic',
        marginTop: 5
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: COLORS.primary,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    fabText: {
        color: COLORS.white,
        fontSize: 32,
        marginTop: -3,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: 16,
    },
});

export default HomeScreen;
