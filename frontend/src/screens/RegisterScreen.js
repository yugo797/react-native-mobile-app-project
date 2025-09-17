import React, { useState, useContext } from 'react';
import { View, TextInput, Button, Text, ActivityIndicator } from 'react-native';
import AuthContext from '../context/AuthContext';
import simpleStyles from '../styles/theme';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

export default function RegisterScreen({ navigation }) {
  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);
  const { register, loadingInitial } = useContext(AuthContext);
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    full_name: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const handleRegister = async () => {
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.ok) {
      console.log('loggin success');
      //navigation.replace('Home');
    } else {
      setError(res.error || 'Registration failed');
    }
  };

  if (loadingInitial) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={form.username}
        onChangeText={v => handleChange('username', v)}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={form.email}
        onChangeText={v => handleChange('email', v)}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={form.password}
        onChangeText={v => handleChange('password', v)}
        secureTextEntry
      />
      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={form.full_name}
        onChangeText={v => handleChange('full_name', v)}
      />

      <View style={styles.button}>
        <Button title="Register" onPress={handleRegister} disabled={loading} />
      </View>
      {error ? (
        <Text style={{ color: 'red' }}>
          {typeof error === 'object' ? JSON.stringify(error) : error}
        </Text>
      ) : null}
    </View>
  );
}
