import React, { useState, useEffect, useContext, useRef } from 'react';
import {
  View,
  Text,
  Button,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

export default function ChangeFacultyDepartment({ route, navigation }) {
  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);
  const { user, refreshUser } = useContext(AuthContext);
  const userId = route.params.userId;
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentsNext, setDepartmentsNext] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('faculties/')
      .then(res => {
        setFaculties(Array.isArray(res.data.results) ? res.data.results : []);
      })
      .finally(() => setLoading(false));
  }, []);

  // isMounted ref for safe state updates
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    if (selectedFaculty) {
      fetchDepartments();
    } else {
      setDepartments([]);
      setDepartmentsNext(null);
    }
    setSelectedDepartment(null);
    return () => {
      isMounted.current = false;
    };
  }, [selectedFaculty]);

  const fetchDepartments = async (url = null) => {
    console.log('fetchDepartments called', selectedFaculty);
    setDepartmentsLoading(true);
    try {
      const baseUrl = 'http://10.0.201.5:8000/api/';
      const apiUrl =
        url || `${baseUrl}departments/?faculty=${selectedFaculty}&limit=7`;
      const res = await fetch(apiUrl);
      const data = await res.json();
      console.log('departments API response', data);
      if (isMounted.current) {
        setDepartments(prev =>
          url
            ? [...prev, ...(Array.isArray(data.results) ? data.results : [])]
            : Array.isArray(data.results)
            ? data.results
            : [],
        );
        setDepartmentsNext(data.next);
      }
      console.log('Departments state after set', departments);
    } catch (err) {
      console.log('error fetching depatments: ', err);
      if (isMounted.current) {
        setDepartments([]);
        setDepartmentsNext(null);
      }
    }
    if (isMounted.current) setDepartmentsLoading(false);
  };

  const handleSubmit = async () => {
    if (!userId) {
      alert('User ID is missing.');
      return;
    }
    if (!selectedFaculty || !selectedDepartment) {
      alert('Please select both faculty and department.');
      return;
    }
    try {
      await api.patch(`users/${userId}/`, {
        faculty: selectedFaculty,
        department: selectedDepartment,
      });
      await refreshUser();
      navigation.navigate('Profile');
    } catch (error) {
      console.log(
        'Error updating user:',
        error?.response?.data || error.message,
      );
      alert('Failed to update user. See console for details.');
    }
  };

  if (loading) return <ActivityIndicator />;

  const filteredDepartments = (departments || []).filter(
    dep =>
      dep && dep.name && dep.name.toLowerCase().includes(search.toLowerCase()),
  );
  console.log('Rendering ChangeFaxDpt', {
    faculties,
    departments,
    selectedFaculty,
    selectedDepartment,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Faculty:</Text>
      <Picker
        selectedValue={selectedFaculty}
        onValueChange={value => setSelectedFaculty(value)}
        style={styles.input}
      >
        <Picker.Item label="Select faculty..." value={null} />
        {Array.isArray(faculties) &&
          faculties.map(fac => (
            <Picker.Item key={fac.id} label={fac.name} value={fac.id} />
          ))}
      </Picker>
      <Text style={[styles.label, { marginTop: 16 }]}>Select Department:</Text>
      <TouchableOpacity
        style={[
          styles.input,
          {
            justifyContent: 'center',
            minHeight: 40,
            backgroundColor: colors.card,
          },
        ]}
        onPress={() => setModalVisible(true)}
        disabled={!selectedFaculty}
      >
        <Text style={{ color: colors.text }}>
          {selectedDepartment
            ? departments.find(d => d && d.id === selectedDepartment)?.name ||
              'Unknown'
            : 'Select department...'}
        </Text>
      </TouchableOpacity>
      <Modal visible={modalVisible} animationType="slide">
        <View style={[styles.container, { flex: 1, padding: 16 }]}>
          <TextInput
            placeholder="Search departments..."
            value={search}
            onChangeText={setSearch}
            style={styles.input}
            placeholderTextColor={colors.placeholder}
          />
          <FlatList
            data={filteredDepartments.slice(0, 7)}
            keyExtractor={item =>
              item && item.id ? item.id.toString() : Math.random().toString()
            }
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  setSelectedDepartment(item.id);
                  setModalVisible(false);
                }}
                style={{
                  padding: 12,
                  borderBottomWidth: 1,
                  borderColor: colors.muted,
                }}
              >
                <Text style={{ color: colors.text }}>{item.name}</Text>
              </TouchableOpacity>
            )}
            initialNumToRender={20}
            maxToRenderPerBatch={20}
            windowSize={10}
          />
          {departmentsNext && (
            <Button
              title={departmentsLoading ? 'Loading...' : 'Load More'}
              onPress={() => fetchDepartments(departmentsNext)}
              disabled={departmentsLoading}
            />
          )}
          <Button title="Close" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
      <View style={{ marginTop: 24 }}>
        <View style={styles.button}>
          <Button
            title="Save"
            onPress={() => {
              handleSubmit();
            }}
            disabled={!selectedFaculty || !selectedDepartment}
          />
        </View>
      </View>
    </View>
  );
}

/*return (
    <View style={simpleStyles.container}>
      <Text style={simpleStyles.label}>Select Faculty:</Text>
      <Picker
        selectedValue={selectedFaculty}
        onValueChange={value => setSelectedFaculty(value)}
        style={simpleStyles.input}
      >
        <Picker.Item label="Select faculty..." value={null} />
        {Array.isArray(faculties) &&
          faculties.map(fac => (
            <Picker.Item key={fac.id} label={fac.name} value={fac.id} />
          ))}
      </Picker>
      <Text style={[simpleStyles.label, { marginTop: 16 }]}>
        Select Department:
      </Text>
      <Picker
        selectedValue={selectedDepartment}
        onValueChange={value => setSelectedDepartment(value)}
        enabled={!!selectedFaculty}
        style={simpleStyles.input}
      >
        <Picker.Item label="Select department..." value={null} />
        {Array.isArray(departments) &&
          departments.map(dep => (
            <Picker.Item key={dep.id} label={dep.name} value={dep.id} />
          ))}
      </Picker>
      <View style={{ marginTop: 24 }}>
        <View style={simpleStyles.button}>
          <Button
            title="Save"
            onPress={handleSubmit}
            disabled={!selectedFaculty || !selectedDepartment}
          />
        </View>
      </View>
    </View>
  );*/
