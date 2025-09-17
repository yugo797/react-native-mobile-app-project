import React, { useEffect, useState, useContext } from 'react';
import { View, Text, Button, ActivityIndicator } from 'react-native';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);

  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);

  useEffect(() => {
    api
      .get('faculties/')
      .then(res => setFaculties(res.data))
      .catch(() => setFaculties([]))
      .finally(() => setLoading(false));
    //getFaculties(token).then(res => setFaculties(res.data));
  }, []);

  if (loading) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome, {user?.username || 'User'}!</Text>
      <View style={styles.button}>
        <Button
          title="Go to Profile"
          onPress={() => navigation.navigate('Profile')}
        />
      </View>
      <View style={styles.button}>
        <Button
          title="Go to Materials"
          onPress={() => navigation.navigate('Materials')}
        />
      </View>
      <View style={styles.button}>
        <Button
          title="Upload Material"
          onPress={() => navigation.navigate('UploadMaterial')}
        />
      </View>
      <View style={styles.button}>
        <Button title="Logout" onPress={logout} />
      </View>
    </View>
  );
}
