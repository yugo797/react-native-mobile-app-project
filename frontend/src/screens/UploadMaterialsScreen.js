import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, Button, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { pick } from '@react-native-documents/picker';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import simpleStyles from '../styles/theme';
import RNFS from 'react-native-fs';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

import { launchCamera } from 'react-native-image-picker';

export default function UploadMaterialScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);

  useEffect(() => {
    if (!user || !user.department) {
      setLoading(false);
      return;
    }
    api
      .get('subjects/', { params: { department: user.department } })
      .then(res => setSubjects(res.data.results || res.data))
      .finally(() => setLoading(false));
  }, [user?.department]);

  const handlePickFile = async () => {
    try {
      const [pickResult] = await pick();
      const tempPath = RNFS.TemporaryDirectoryPath + '/' + pickResult.name;
      await RNFS.copyFile(pickResult.uri, tempPath);

      setSelectedFile({
        ...pickResult,
        uri: 'file://' + tempPath,
      });
      console.log('Selected file:', pickResult.name);
    } catch (err) {
      console.log('File picking failed:', err);
    }
  };

  const handleTakePicture = async () => {
    const result = await launchCamera({
      mediaType: 'photo',
      cameraType: 'back',
      quality: 0.8,
    });

    if (result.didCancel) return;
    if (result.errorCode) {
      alert('Camera error: ' + result.errorMessage);
      return;
    }

    const asset = result.assets && result.assets[0];
    if (asset) {
      setSelectedFile({
        uri: asset.uri,
        name: asset.fileName || 'photo.jpg',
        type: asset.type || 'image/jpeg',
      });
    }
  };

  const handleUpload = async () => {
    if (!selectedSubject || !title || !selectedFile) {
      alert('Please fill all fields and pick a file.');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('subject', selectedSubject);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('file', {
      uri: selectedFile.uri,
      name: selectedFile.name,
      type: selectedFile.type || 'application/octet-stream',
    });
    try {
      await api.post('materials/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert('Material uploaded!');
      navigation.goBack();
    } catch (err) {
      console.log('Upload error:', err);
      if (err.response) {
        console.log('backend error:', err.response.data);
        alert('Upload failed ' + JSON.stringify(err.response.data));
      } else {
        alert('Upload failed: ' + err.message);
      }
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Subject:</Text>
      <Picker
        selectedValue={selectedSubject}
        onValueChange={value => setSelectedSubject(value)}
        style={styles.input}
      >
        <Picker.Item label="Select subject..." value={null} />
        {Array.isArray(subjects) &&
          subjects.map(sub => (
            <Picker.Item key={sub.id} label={sub.name} value={sub.id} />
          ))}
      </Picker>
      <TextInput
        style={styles.input}
        placeholder="Title"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
      />
      <View style={styles.button}>
        <Button title="Pick File" onPress={handlePickFile} />
      </View>
      <View style={styles.button}>
        <Button title="Take Picture" onPress={handleTakePicture} />
      </View>
      {selectedFile && (
        <Text style={styles.muted}>Selected: {selectedFile.name}</Text>
      )}
      <View style={[styles.button, { marginTop: 24 }]}>
        <Button
          title={uploading ? 'Uploading...' : 'Upload'}
          onPress={handleUpload}
          disabled={uploading}
        />
      </View>
    </View>
  );
}
