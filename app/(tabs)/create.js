import { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  StatusBar,
  Animated,
  Dimensions,
  Modal,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

const { width } = Dimensions.get('window');

// Post categories/topics
const POST_TOPICS = [
  { id: 'general', label: 'General', icon: 'chatbubble', color: '#6B7280' },
  { id: 'academic', label: 'Academic', icon: 'school', color: '#3B82F6' },
  { id: 'events', label: 'Events', icon: 'calendar', color: '#8B5CF6' },
  { id: 'sports', label: 'Sports', icon: 'football', color: '#10B981' },
  { id: 'clubs', label: 'Clubs', icon: 'people', color: '#F59E0B' },
  { id: 'help', label: 'Help', icon: 'help-circle', color: '#EF4444' },
];

// Mood/feeling options
const MOODS = [
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'excited', emoji: '🎉', label: 'Excited' },
  { id: 'proud', emoji: '🏆', label: 'Proud' },
  { id: 'grateful', emoji: '🙏', label: 'Grateful' },
  { id: 'motivated', emoji: '💪', label: 'Motivated' },
  { id: 'thinking', emoji: '🤔', label: 'Thinking' },
];

export default function CreatePost() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedMood, setSelectedMood] = useState(null);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const maxChars = 500;
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const inputRef = useRef(null);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            setUserData({ name: currentUser.displayName || 'Campus User' });
          }
        } catch (error) {
          console.log('Error fetching user data:', error);
          setUserData({ name: 'Campus User' });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Refetch user data when screen comes into focus to get latest photoURL
  useFocusEffect(
    useCallback(() => {
      const fetchUserData = async () => {
        const currentUser = auth.currentUser;
        if (currentUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
              setUserData(userDoc.data());
            }
          } catch (error) {
            console.log('Error refetching user data:', error);
          }
        }
      };
      fetchUserData();
    }, [])
  );

  const handleContentChange = (text) => {
    if (text.length <= maxChars) {
      setContent(text);
      setCharCount(text.length);
    }
  };

  const pickImage = async () => {
    if (images.length >= 4) {
      Alert.alert('Limit Reached', 'You can add up to 2 images per post.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3, // Lower quality to reduce size for Firestore
    });

    if (!result.canceled) {
      setImages(prev => [...prev, result.assets[0].uri]);
    }
  };

  const takePhoto = async () => {
    if (images.length >= 2) {
      Alert.alert('Limit Reached', 'You can add up to 2 images per post.');
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera permissions to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3, // Lower quality to reduce size for Firestore
    });

    if (!result.canceled) {
      setImages(prev => [...prev, result.assets[0].uri]);
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Convert image to Base64 for storing in Firestore
  const convertToBase64 = async (uri) => {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      return `data:image/jpeg;base64,${base64}`;
    } catch (error) {
      console.log('Error converting to base64:', error);
      return null;
    }
  };

  // Convert all images to Base64
  const processImages = async () => {
    const base64Images = [];
    for (let i = 0; i < images.length; i++) {
      const uri = images[i];
      try {
        console.log('Converting image', i + 1, 'to Base64...');
        const base64 = await convertToBase64(uri);
        if (base64) {
          base64Images.push(base64);
          console.log('Image', i + 1, 'converted successfully');
        }
      } catch (error) {
        console.log('Error processing image:', error);
      }
    }
    return base64Images;
  };

  const handlePost = async () => {
    if (!content.trim() && images.length === 0) {
      Alert.alert('Empty Post', 'Please write something or add an image.');
      return;
    }

    setLoading(true);

    try {
      let imageData = [];
      
      if (images.length > 0) {
        try {
          // Convert images to Base64 for Firestore storage
          imageData = await processImages();
          console.log('Processed', imageData.length, 'images');
        } catch (uploadError) {
          console.log('Image processing failed:', uploadError);
        }
      }

      await addDoc(collection(db, 'posts'), {
        authorId: user.uid,
        authorName: userData?.name || 'Anonymous',
        authorTitle: userData?.headline || userData?.department || 'Campus Member',
        authorAvatar: userData?.photoURL || null,
        content: content.trim(),
        images: imageData, // Base64 images stored directly
        imageUrl: imageData[0] || null, // For backward compatibility
        topic: selectedTopic,
        mood: selectedMood,
        likes: [],
        comments: [],
        shares: 0,
        createdAt: serverTimestamp(),
      });

      setShowSuccessModal(true);
      
      setTimeout(() => {
        setShowSuccessModal(false);
        router.replace('/(tabs)/home');
      }, 1500);
    } catch (error) {
      console.log('Error creating post:', error.code, error.message, error);
      Alert.alert('Error', `Failed to create post: ${error.message || 'Please try again.'}`);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const canPost = content.trim().length > 0 || images.length > 0;

  // Topic Pill Component
  const TopicPill = ({ topic }) => {
    const isSelected = selectedTopic === topic.id;
    return (
      <TouchableOpacity
        onPress={() => setSelectedTopic(isSelected ? null : topic.id)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          marginRight: 8,
          backgroundColor: isSelected ? topic.color : '#F3F4F6',
        }}
      >
        <Ionicons
          name={topic.icon}
          size={16}
          color={isSelected ? '#FFFFFF' : topic.color}
        />
        <Text
          style={{
            marginLeft: 6,
            fontWeight: '600',
            fontSize: 13,
            color: isSelected ? '#FFFFFF' : '#4B5563',
          }}
        >
          {topic.label}
        </Text>
      </TouchableOpacity>
    );
  };

  // Success Modal
  const SuccessModal = () => (
    <Modal visible={showSuccessModal} transparent animationType="fade">
      <View className="flex-1 bg-black/50 justify-center items-center">
        <View className="bg-white rounded-3xl p-8 items-center mx-8">
          <View className="w-20 h-20 bg-teal-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="checkmark-circle" size={48} color="#0D9488" />
          </View>
          <Text className="text-xl font-bold text-gray-900 mb-2">Posted Successfully!</Text>
          <Text className="text-gray-500 text-center">Your post is now live on the feed</Text>
        </View>
      </View>
    </Modal>
  );

  return (
    <Animated.View 
      className="flex-1 bg-gray-50"
      style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}
    >
      <StatusBar barStyle="dark-content" />
      <SuccessModal />
      
      {/* Header */}
      <View 
        className="bg-white pt-14 pb-4 px-5"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center"
          >
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
          
          <View className="flex-row items-center">
            <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
            <Text className="text-gray-500 text-sm">Draft saved</Text>
          </View>
          
          <TouchableOpacity
            onPress={handlePost}
            disabled={loading || !canPost}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={!canPost ? ['#E5E7EB', '#E5E7EB'] : ['#0D9488', '#0F766E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 25,
              }}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={{ color: canPost ? '#FFFFFF' : '#9CA3AF', fontWeight: 'bold', fontSize: 15 }}>
                  Post
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* User Info Card */}
          <View className="bg-white mx-4 mt-4 rounded-2xl p-4">
            <View className="flex-row items-center">
              {userData?.photoURL ? (
                <Image
                  source={{ uri: userData.photoURL }}
                  style={{ width: 56, height: 56, borderRadius: 28 }}
                />
              ) : (
                <LinearGradient
                  colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                  className="w-14 h-14 rounded-full items-center justify-center"
                >
                  <Text className="text-white font-bold text-xl">{getInitials(userData?.name)}</Text>
                </LinearGradient>
              )}
              <View className="ml-3 flex-1">
                <Text className="text-gray-900 font-bold text-lg">{userData?.name || 'User'}</Text>
                <View className="flex-row items-center mt-1">
                  <TouchableOpacity 
                    className="flex-row items-center bg-gray-100 rounded-full px-3 py-1"
                    onPress={() => {}}
                  >
                    <Ionicons name="earth" size={14} color="#6B7280" />
                    <Text className="text-gray-600 text-sm ml-1">Public</Text>
                    <Ionicons name="chevron-down" size={14} color="#6B7280" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                  
                  {selectedMood && (
                    <View className="flex-row items-center ml-2">
                      <Text className="text-lg">{MOODS.find(m => m.id === selectedMood)?.emoji}</Text>
                      <Text className="text-gray-500 text-sm ml-1">
                        Feeling {MOODS.find(m => m.id === selectedMood)?.label}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Content Input */}
          <View className="bg-white mx-4 mt-3 rounded-2xl p-4">
            <TextInput
              ref={inputRef}
              className="text-gray-800 text-lg leading-7"
              placeholder="What's on your mind? Share your campus experience..."
              placeholderTextColor="#9CA3AF"
              value={content}
              onChangeText={handleContentChange}
              multiline
              textAlignVertical="top"
              editable={!loading}
              style={{ minHeight: 120 }}
            />
            
            {/* Character Count */}
            <View className="flex-row items-center justify-end mt-2">
              <Text className={`text-sm ${charCount > maxChars * 0.9 ? 'text-amber-500' : 'text-gray-400'}`}>
                {charCount}/{maxChars}
              </Text>
            </View>
          </View>

          {/* Topic Selection */}
          <View className="mx-4 mt-3">
            <Text className="text-gray-700 font-semibold mb-3 ml-1">Add Topic (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {POST_TOPICS.map(topic => (
                <TopicPill key={topic.id} topic={topic} />
              ))}
            </ScrollView>
          </View>

          {/* Image Preview Grid */}
          {images.length > 0 && (
            <View className="mx-4 mt-4">
              <Text className="text-gray-700 font-semibold mb-3 ml-1">
                Photos ({images.length}/4)
              </Text>
              <View className="flex-row flex-wrap">
                {images.map((uri, index) => (
                  <View 
                    key={index} 
                    className="relative mr-2 mb-2"
                    style={{ width: (width - 48) / 2 - 4 }}
                  >
                    <Image
                      source={{ uri }}
                      className="rounded-2xl"
                      style={{ width: '100%', height: 150 }}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      onPress={() => removeImage(index)}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full items-center justify-center"
                    >
                      <Ionicons name="close" size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
                
                {/* Add More Button */}
                {images.length < 4 && (
                  <TouchableOpacity
                    onPress={pickImage}
                    className="rounded-2xl border-2 border-dashed border-gray-300 items-center justify-center"
                    style={{ width: (width - 48) / 2 - 4, height: 150 }}
                  >
                    <Ionicons name="add-circle-outline" size={32} color="#9CA3AF" />
                    <Text className="text-gray-400 text-sm mt-1">Add More</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Mood Picker */}
          {showMoodPicker && (
            <View className="bg-white mx-4 mt-3 rounded-2xl p-4">
              <Text className="text-gray-700 font-semibold mb-3">How are you feeling?</Text>
              <View className="flex-row flex-wrap">
                {MOODS.map(mood => (
                  <TouchableOpacity
                    key={mood.id}
                    onPress={() => {
                      setSelectedMood(mood.id === selectedMood ? null : mood.id);
                      setShowMoodPicker(false);
                    }}
                    className={`flex-row items-center px-4 py-2 rounded-full mr-2 mb-2 ${
                      selectedMood === mood.id ? 'bg-teal-100' : 'bg-gray-100'
                    }`}
                  >
                    <Text className="text-xl mr-2">{mood.emoji}</Text>
                    <Text className={`font-medium ${selectedMood === mood.id ? 'text-teal-700' : 'text-gray-600'}`}>
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <View className="h-32" />
        </ScrollView>

        {/* Bottom Actions Bar */}
        <View 
          className="bg-white px-5 py-4 border-t border-gray-100"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 5,
          }}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              onPress={pickImage}
              className="flex-row items-center bg-green-50 rounded-xl px-4 py-3 mr-3"
              activeOpacity={0.7}
            >
              <Ionicons name="image" size={22} color="#10B981" />
              <Text className="text-green-600 font-semibold ml-2">Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={takePhoto}
              className="flex-row items-center bg-blue-50 rounded-xl px-4 py-3 mr-3"
              activeOpacity={0.7}
            >
              <Ionicons name="camera" size={22} color="#3B82F6" />
              <Text className="text-blue-600 font-semibold ml-2">Camera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowMoodPicker(!showMoodPicker)}
              className={`flex-row items-center rounded-xl px-4 py-3 mr-3 ${
                showMoodPicker ? 'bg-amber-100' : 'bg-amber-50'
              }`}
              activeOpacity={0.7}
            >
              <Text className="text-xl">😊</Text>
              <Text className="text-amber-600 font-semibold ml-2">Feeling</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center bg-purple-50 rounded-xl px-4 py-3 mr-3"
              activeOpacity={0.7}
            >
              <Ionicons name="location" size={22} color="#8B5CF6" />
              <Text className="text-purple-600 font-semibold ml-2">Location</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center bg-pink-50 rounded-xl px-4 py-3 mr-3"
              activeOpacity={0.7}
            >
              <Ionicons name="pricetag" size={22} color="#EC4899" />
              <Text className="text-pink-600 font-semibold ml-2">Tag</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}
