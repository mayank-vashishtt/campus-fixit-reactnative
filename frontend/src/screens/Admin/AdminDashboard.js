import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, RefreshControl, Modal } from 'react-native';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { COLORS, API_URL } from '../../constants';

const AdminDashboard = () => {
    const { user, userToken, logout } = useContext(AuthContext);
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    
    // Status Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState(null);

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
        fetchIssues();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchIssues();
    };

    const handleUpdateStatus = async (status) => {
        if (!selectedIssue) return;

        try {
            await axios.patch(`${API_URL}/issues/${selectedIssue._id}`, 
                { status },
                { headers: { Authorization: `Bearer ${userToken}` } }
            );
            Alert.alert('Success', `Issue marked as ${status}`);
            setModalVisible(false);
            fetchIssues(); // Refresh list
        } catch (error) {
            Alert.alert('Error', 'Failed to update status');
        }
    };

    const openStatusModal = (issue) => {
        setSelectedIssue(issue);
        setModalVisible(true);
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
        <View style={styles.card}>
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
                <Text style={styles.cardInfo}>Reported by: {item.createdBy?.name} ({item.createdBy?.email})</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>
                
                <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => openStatusModal(item)}
                >
                    <Text style={styles.actionButtonText}>Update Status</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>Admin Panel</Text>
                    <Text style={styles.subtext}>Manage Campus Issues</Text>
                </View>
                <TouchableOpacity onPress={logout}>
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
                />
            )}

            {/* Status Update Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalTitle}>Update Status</Text>
                        <Text style={styles.modalSubtitle}>{selectedIssue?.title}</Text>
                        
                        <TouchableOpacity style={[styles.modalButton, {backgroundColor: COLORS.danger}]} onPress={() => handleUpdateStatus('Open')}>
                            <Text style={styles.modalButtonText}>Mark as Open</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.modalButton, {backgroundColor: COLORS.warning}]} onPress={() => handleUpdateStatus('In Progress')}>
                            <Text style={styles.modalButtonText}>Mark as In Progress</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.modalButton, {backgroundColor: COLORS.success}]} onPress={() => handleUpdateStatus('Resolved')}>
                            <Text style={styles.modalButtonText}>Mark as Resolved</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.modalButton, {backgroundColor: COLORS.textLight, marginTop: 10}]} onPress={() => setModalVisible(false)}>
                            <Text style={styles.modalButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 60, // Adjust for status bar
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
    cardInfo: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 5,
        fontWeight: '500'
    },
    cardDescription: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 15
    },
    actionButton: {
        backgroundColor: COLORS.primary,
        padding: 10,
        borderRadius: 8,
        alignItems: 'center'
    },
    actionButtonText: {
        color: COLORS.white,
        fontWeight: 'bold'
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)'
    },
    modalView: {
        width: '80%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 10
    },
    modalSubtitle: {
        fontSize: 16,
        marginBottom: 20,
        color: COLORS.textLight,
        textAlign: 'center'
    },
    modalButton: {
        width: '100%',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginBottom: 10
    },
    modalButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16
    }
});

export default AdminDashboard;
