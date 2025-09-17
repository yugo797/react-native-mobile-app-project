import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  Button,
  ActivityIndicator,
  Linking,
  TouchableOpacity,
} from 'react-native';
import api from '../services/api';
import AuthContext from '../context/AuthContext';
import { useThemeColors, makeSimpleStyles } from '../styles/theme';

export default function MaterialDetailScreen({ route }) {
  const { user } = useContext(AuthContext);
  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);
  const { materialId } = route.params;
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    api
      .get(`materials/${materialId}/`)
      .then(res => setMaterial(res.data))
      .finally(() => setLoading(false));
    if (user && user.id) {
      api
        .get(`ratings/?material=${materialId}&user=${user.id}`)
        .then(res => {
          if (res.data.results && res.data.results.length > 0) {
            setUserRating(res.data.results[0].score);
          } else {
            setUserRating(null);
          }
        })
        .catch(() => setUserRating(null));
    } else {
      setUserRating(null);
    }
  }, [materialId, user]);

  const submitRating = async () => {
    setSubmitting(true);
    try {
      await api.post('ratings/', { material: materialId, score: rating });
      alert('Rating submitted!');

      const res = await api.get(`materials/${materialId}/`);
      setMaterial(res.data);
      setUserRating(rating);
      setRating(null);
    } catch (err) {
      alert(
        'Failed to submit rating: ' +
          JSON.stringify(err.response?.data || err.message),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <ActivityIndicator />;
  if (!material) return <Text style={styles.text}>Material not found</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{material.title}</Text>
      <Text style={styles.label}>
        By: {material.uploader?.full_name || material.uploader?.username}
      </Text>
      <Text style={styles.text}>{material.description}</Text>
      <Text style={styles.muted}>
        Average Rating: {material.average_rating} ({material.rating_count}{' '}
        ratings)
      </Text>
      <View style={styles.button}>
        <Button
          title="Download File"
          onPress={() => Linking.openURL(material.file)}
        />
      </View>
      <Text style={[styles.label, { marginTop: 16 }]}>Rate this material:</Text>
      <View style={{ flexDirection: 'row', marginVertical: 8 }}>
        {[1, 2, 3, 4, 5].map(val => (
          <TouchableOpacity
            key={val}
            onPress={() => setRating(val)}
            style={{
              marginHorizontal: 4,
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 16,
              backgroundColor: rating === val ? '#32CD32' : colors.card,
              borderWidth: 1,
              borderColor: rating === val ? '#32CD32' : colors.muted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: rating === val ? '#fff' : colors.text,
                fontWeight: 'bold',
                fontSize: 16,
              }}
            >
              {val}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.button}>
        <TouchableOpacity
          onPress={submitRating}
          disabled={submitting || !rating}
          style={{
            backgroundColor: !rating ? colors.muted : '#4682B4',
            paddingVertical: 12,
            borderRadius: 8,
            alignItems: 'center',
            opacity: submitting || !rating ? 0.6 : 1,
          }}
        >
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
            Submit Rating
          </Text>
        </TouchableOpacity>
      </View>
      {userRating !== null && userRating !== undefined && (
        <Text style={styles.muted}>Your rating: {userRating}</Text>
      )}
    </View>
  );
}
