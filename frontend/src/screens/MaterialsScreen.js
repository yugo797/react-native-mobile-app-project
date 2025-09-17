import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  ActivityIndicator,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import {
  useThemeColors,
  makeSimpleStyles,
  SPACING,
  FONT,
} from '../styles/theme';
import api from '../services/api';
import AuthContext from '../context/AuthContext';

export default function MaterialsScreen({ route, navigation }) {
  //const facultyId = route?.params?.facultyId;
  const { user } = useContext(AuthContext);
  const myMaterials = route?.params?.myMaterials;
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [materialsModalVisible, setMaterialsModalVisible] = useState(false);
  const colors = useThemeColors();
  const styles = makeSimpleStyles(colors);

  useEffect(() => {
    if (myMaterials) {
      setLoadingMaterials(true);
      api
        .get('materials/', { params: { uploader: user.id } })
        .then(res => {
          setMaterials(res.data.results || res.data);
        })
        .catch(err => {
          console.error('Error fetching my materials:', err);
        })
        .finally(() => setLoadingMaterials(false));
    } else {
      if (!user || !user.department) {
        setLoadingSubjects(false);
        return;
      }
      api
        .get('subjects/', { params: { department: user.department } })
        .then(res => {
          setSubjects(res.data.results || res.data);
        })
        .finally(() => setLoadingSubjects(false));
    }
  }, [user, myMaterials]);

  useEffect(() => {
    if (selectedSubject) {
      setLoadingMaterials(true);
      api
        .get('materials/', { params: { subject: selectedSubject } })
        .then(res => {
          const materialsList = res.data.results ?? res.data;
          setMaterials(materialsList);
          /*
          const materialsList = Array.isArray(res.data.results)
          ? res.data.results
          : Array.isArray(res.data)
          ? res.data
          : [];
          console.log('Materials response data:', res.data);
          console.log('Materials response data results:', res.data.results);
          console.log('Materials list:', materialsList);
          setMaterials(materialsList);
          */
        })
        .catch(err => {
          console.error('Error fetching materials:', err);
        })
        .finally(() => setLoadingMaterials(false));
    }
  }, [selectedSubject]);

  if (myMaterials) {
    return (
      <View style={styles.container}>
        <Text style={[styles.header, { fontSize: 18, marginBottom: 12 }]}>
          My Materials:
        </Text>
        {loadingMaterials ? (
          <ActivityIndicator />
        ) : (
          <>
            <FlatList
              data={materials}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <Text
                    style={[
                      styles.materialTitle,
                      { fontSize: 16, marginBottom: 4 },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={[styles.materialUploader, { marginBottom: 4 }]}>
                    By: {item.uploader?.full_name || item.uploader?.username}
                  </Text>
                  <Text style={[styles.materialDesc, { marginBottom: 4 }]}>
                    {item.description}
                  </Text>
                  <Text style={[styles.materialMeta, { marginBottom: 4 }]}>
                    Uploaded:{' '}
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : 'N/A'}
                  </Text>
                  <Text style={[styles.materialMeta, { marginBottom: 8 }]}>
                    Avg. Rating: {item.average_rating} ({item.rating_count}{' '}
                    ratings)
                  </Text>
                  <View style={styles.materialActions}>
                    <Button
                      title="View Details"
                      onPress={() =>
                        navigation.navigate('MaterialDetail', {
                          materialId: item.id,
                        })
                      }
                      color={colors.secondary}
                    />
                    <Button
                      title="Download"
                      onPress={() => {
                        if (item.file) {
                          import('react-native').then(RN => {
                            RN.Linking.openURL(item.file);
                          });
                        }
                      }}
                      color={colors.primary}
                    />
                  </View>
                </View>
              )}
            />
            {materials.length === 0 && (
              <Text style={styles.noMaterials}>
                You have not uploaded any materials.
              </Text>
            )}
          </>
        )}
      </View>
    );
  }

  if (loadingSubjects) return <ActivityIndicator />;

  return (
    <View style={styles.container}>
      <Text style={[styles.header, { fontSize: 18, marginBottom: 12 }]}>
        Subjects:
      </Text>
      <FlatList
        data={subjects}
        keyExtractor={item => item.id.toString()}
        horizontal={false}
        renderItem={({ item }) => (
          <View style={{ marginVertical: 6, marginHorizontal: 8 }}>
            <Button
              title={item.name}
              onPress={() => {
                setSelectedSubject(item.id);
                setMaterialsModalVisible(true);
              }}
              color={colors.primary}
            />
          </View>
        )}
      />
      <Modal
        visible={materialsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setMaterialsModalVisible(false);
          setSelectedSubject(null);
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'flex-end',
          }}
        >
          <TouchableWithoutFeedback
            onPress={() => {
              setMaterialsModalVisible(false);
              setSelectedSubject(null);
            }}
          >
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
          <View
            style={{
              height: '66%',
              backgroundColor: colors.background,
              borderTopLeftRadius: 18,
              borderTopRightRadius: 18,
              padding: 16,
              shadowColor: '#000',
              shadowOpacity: 0.2,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Text style={[styles.header, { fontSize: 18, marginTop: 0 }]}>
              Materials:
            </Text>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginBottom: 8,
              }}
            >
              <Button
                title="Sort by Date"
                color={colors.primary}
                onPress={() => {
                  const sorted = [...materials].sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at),
                  );
                  setMaterials(sorted);
                }}
              />
              <View style={{ width: 12 }} />
              <Button
                title="Sort by Rating"
                color={colors.secondary}
                onPress={() => {
                  const sorted = [...materials].sort(
                    (a, b) => (b.average_rating || 0) - (a.average_rating || 0),
                  );
                  setMaterials(sorted);
                }}
              />
            </View>
            {loadingMaterials ? (
              <ActivityIndicator />
            ) : (
              <FlatList
                data={materials}
                keyExtractor={item => item.id.toString()}
                renderItem={({ item }) => (
                  <View style={styles.card}>
                    <Text
                      style={[
                        styles.materialTitle,
                        { fontSize: 16, marginBottom: 4 },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[styles.materialUploader, { marginBottom: 4 }]}
                    >
                      By: {item.uploader?.full_name || item.uploader?.username}
                    </Text>
                    <Text style={[styles.materialDesc, { marginBottom: 4 }]}>
                      {item.description}
                    </Text>
                    <Text style={[styles.materialMeta, { marginBottom: 4 }]}>
                      Uploaded:{' '}
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : 'N/A'}
                    </Text>
                    <Text style={[styles.materialMeta, { marginBottom: 8 }]}>
                      Avg. Rating: {item.average_rating} ({item.rating_count}{' '}
                      ratings)
                    </Text>
                    <View style={styles.materialActions}>
                      <Button
                        title="View Details"
                        onPress={() =>
                          navigation.navigate('MaterialDetail', {
                            materialId: item.id,
                          })
                        }
                        color={colors.secondary}
                      />
                      <Button
                        title="Download"
                        onPress={() => {
                          if (item.file) {
                            import('react-native').then(RN => {
                              RN.Linking.openURL(item.file);
                            });
                          }
                        }}
                        color={colors.primary}
                      />
                    </View>
                  </View>
                )}
                ListEmptyComponent={
                  <Text style={styles.noMaterials}>
                    No materials for this subject.
                  </Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
