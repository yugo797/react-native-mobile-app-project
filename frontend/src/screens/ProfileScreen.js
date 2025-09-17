import React, { useEffect, useState, useContext } from 'react';
import { View, Text, Button, ActivityIndicator } from 'react-native';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import simpleStyles from '../styles/theme';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

const ProfileScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [facultyName, setFacultyName] = useState('');
  const [departmentName, setDepartmentName] = useState('');

  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);

  useEffect(() => {
    if (!user || !user.id) {
      console.warn('User or user.id is undefined!');
      setLoading(false);
      setUserData(null);
      return;
    }
    api
      .get(`users/${user.id}/`)
      .then(res => {
        setUserData(res.data);
      })
      .catch(() => {
        console.log('Error fetching user data:', err);
        setUserData(null);
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  useEffect(() => {
    if (userData?.faculty) {
      api
        .get(`faculties/${userData.faculty}/`)
        .then(res => {
          setFacultyName(res.data.name);
        })
        .catch(() => {
          console.log('Error fetching faculty:', err);
          setFacultyName('N/A');
        });
    }
    if (userData?.department) {
      api
        .get(`departments/${userData.department}/`)
        .then(res => {
          setDepartmentName(res.data.name);
        })
        .catch(() => {
          console.log('Error fetching department:', err);
          setDepartmentName('N/A');
        });
    }
  }, [userData]);

  if (loading) return <ActivityIndicator />;

  if (!userData) return <Text>Err loading user data</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>
        {userData.full_name || userData.username}
      </Text>
      <Text style={styles.text}>{userData.email}</Text>

      <View style={styles.button}>
        <Button
          title="My Materials"
          onPress={() =>
            navigation.navigate('Materials', { myMaterials: true })
          }
        />
      </View>
      <View>
        <Text style={styles.label}>Fakultet: {facultyName || 'N/A'}</Text>
      </View>
      <View>
        <Text style={styles.label}>Department: {departmentName || 'N/A'}</Text>
      </View>

      <View style={styles.button}>
        <Button
          title="Change fax"
          onPress={() =>
            navigation.navigate('ChangeFacultyDepartment', {
              userId: user.id,
            })
          }
        />
      </View>
    </View>
  );
};

export default ProfileScreen;
