import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { COLORS, API_URL } from '../../constants';

const CreateIssueScreen = ({ navigation }) => {
    const { userToken } = useContext(AuthContext);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Infrastructure');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const categories = ['Infrastructure', 'Electrical', 'Water', 'Internet', 'Other'];

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const handleSubmit = async () => {
        if (!title || !description) {
            Alert.alert('Missing Info', 'Please provide at least a title and description.');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                title,
                description,
                category,
                imageUrl: image ? `data:image/jpeg;base64,${image.base64}` : null,
            };

            await axios.post(`${API_URL}/issues`, payload, {
                headers: {
                    Authorization: `Bearer ${userToken}`,
                },
            });

            Alert.alert('Success', 'Issue reported successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to report issue. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.label}>Title</Text>
            <TextInput
                style={styles.input}
                placeholder="Brief summary of the issue"
                value={title}
                onChangeText={setTitle}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Detailed description..."
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryContainer}>
                {categories.map((cat) => (
                    <TouchableOpacity
                        key={cat}
                        style={[
                            styles.categoryChip,
                            category === cat && styles.categoryChipActive
                        ]}
                        onPress={() => setCategory(cat)}
                    >
                        <Text style={[
                            styles.categoryText,
                            category === cat && styles.categoryTextActive
                        ]}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Photo (Optional)</Text>
            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                    <Image source={{ uri: image.uri }} style={styles.previewImage} />
                ) : (
                    <Text style={styles.imagePickerText}>Tap to add photo</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.submitButtonText}>Submit Report</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: COLORS.background,
        flexGrow: 1
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: COLORS.text
    },
    input: {
        backgroundColor: COLORS.white,
        padding: 12,
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        fontSize: 16
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top'
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20
    },
    categoryChip: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#E5E7EB',
        marginRight: 10,
        marginBottom: 10
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary
    },
    categoryText: {
        color: COLORS.text
    },
    categoryTextActive: {
        color: COLORS.white,
        fontWeight: 'bold'
    },
    imagePicker: {
        backgroundColor: COLORS.white,
        height: 200,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
        overflow: 'hidden'
    },
    imagePickerText: {
        color: COLORS.textLight,
        fontSize: 16
    },
    previewImage: {
        width: '100%',
        height: '100%'
    },
    submitButton: {
        backgroundColor: COLORS.primary,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center'
    },
    submitButtonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold'
    }
});

export default CreateIssueScreen;
