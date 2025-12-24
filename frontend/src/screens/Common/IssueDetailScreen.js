import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { COLORS } from '../../constants';

const IssueDetailScreen = ({ route }) => {
    const { issue } = route.params;

    const getStatusColor = (status) => {
        switch (status) {
            case 'Open': return COLORS.danger;
            case 'In Progress': return COLORS.warning;
            case 'Resolved': return COLORS.success;
            default: return COLORS.textLight;
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {issue.imageUrl && (
                <Image source={{ uri: issue.imageUrl }} style={styles.image} />
            )}
            
            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={[styles.badge, { backgroundColor: getStatusColor(issue.status) }]}>
                        <Text style={styles.badgeText}>{issue.status}</Text>
                    </View>
                    <Text style={styles.category}>{issue.category}</Text>
                </View>

                <Text style={styles.title}>{issue.title}</Text>
                
                <View style={styles.metaContainer}>
                    <Text style={styles.metaLabel}>Reported by:</Text>
                    <Text style={styles.metaValue}>{issue.createdBy?.name || 'Unknown'}</Text>
                </View>

                <View style={styles.metaContainer}>
                    <Text style={styles.metaLabel}>Date:</Text>
                    <Text style={styles.metaValue}>{new Date(issue.createdAt).toLocaleDateString()}</Text>
                </View>

                <Text style={styles.label}>Description</Text>
                <Text style={styles.description}>{issue.description}</Text>

                {issue.remarks ? (
                    <View style={styles.remarksContainer}>
                        <Text style={styles.remarksLabel}>Admin Remarks:</Text>
                        <Text style={styles.remarksText}>{issue.remarks}</Text>
                    </View>
                ) : null}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: COLORS.white,
    },
    image: {
        width: '100%',
        height: 250,
        backgroundColor: '#E5E7EB'
    },
    content: {
        padding: 20
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20
    },
    badgeText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 14
    },
    category: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.textLight,
        textTransform: 'uppercase'
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 20
    },
    metaContainer: {
        flexDirection: 'row',
        marginBottom: 10
    },
    metaLabel: {
        fontWeight: 'bold',
        width: 100,
        color: COLORS.text
    },
    metaValue: {
        color: COLORS.textLight,
        flex: 1
    },
    label: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
        color: COLORS.text
    },
    description: {
        fontSize: 16,
        color: COLORS.text,
        lineHeight: 24
    },
    remarksContainer: {
        marginTop: 30,
        padding: 15,
        backgroundColor: '#F0F9FF',
        borderRadius: 10,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary
    },
    remarksLabel: {
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: 5
    },
    remarksText: {
        color: COLORS.text
    }
});

export default IssueDetailScreen;
