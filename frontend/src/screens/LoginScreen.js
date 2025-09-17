import React, { useContext, useState, useEffect } from 'react';
import { View, TextInput, Button, Text, ActivityIndicator } from 'react-native';
import AuthContext from '../context/AuthContext';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

export default function LoginScreen({ navigation }) {
  const { login, loadingInitial } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await login(username, password);
      setLoading(false);
      if (res.ok) {
        //navigation.replace('Home');
      } else {
        setError(res.error || 'login fail in else');
      }
      //navigation.navigate('Home', { token: res.data.access });
    } catch (e) {
      setError('Login failed');
    }
  };

  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      console.log('Logged in user:', user);
    }
  }, [user]);

  if (loadingInitial) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        placeholderTextColor={colors.placeholder}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor={colors.placeholder}
      />
      <View style={styles.button}>
        <Button title="Login" onPress={handleLogin} disabled={loading} />
      </View>
      <View style={styles.button}>
        <Button
          title="Register"
          onPress={() => navigation.navigate('Register')}
          color="gray"
        />
      </View>
      {error ? (
        <Text style={{ color: 'red' }}>
          {typeof error === 'object' ? JSON.stringify(error) : error}
        </Text>
      ) : null}
    </View>
  );
}
