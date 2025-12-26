import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, limit } from 'firebase/firestore';
import { useCallback } from 'react';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      setUser(currentUser);
      fetchUserData(currentUser.uid);
    }
  }, []);

  // Refetch data when screen comes into focus (after editing)
  useFocusEffect(
    useCallback(() => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        fetchUserData(currentUser.uid);
      }
    }, [])
  );

  const fetchUserData = async (userId) => {
    try {
      setLoading(true);
      
      // Fetch user profile
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      } else {
        setUserData({
          name: auth.currentUser?.displayName || 'Campus User',
          email: auth.currentUser?.email,
          photoURL: null,
          coverURL: null,
          headline: 'Student at University',
          bio: 'Passionate about learning and growing. Open to new opportunities and connections.',
          department: 'Computer Science',
          year: '3rd Year',
          location: 'Campus, University',
          connections: 127,
          skills: ['Leadership', 'Communication', 'Problem Solving', 'Teamwork'],
          experience: [],
          education: [],
        });
      }

      // Fetch user's posts (simplified query without orderBy to avoid index requirement)
      try {
        const postsQuery = query(
          collection(db, 'posts'),
          where('userId', '==', userId),
          limit(5)
        );
        const postsSnapshot = await getDocs(postsQuery);
        const posts = postsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUserPosts(posts);
      } catch (e) {
        console.log('Posts query error:', e);
        setUserPosts([]);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Set demo data
      setUserData({
        name: 'John Doe',
        email: auth.currentUser?.email || 'john@university.edu',
        photoURL: null,
        coverURL: null,
        headline: 'Computer Science Student | Aspiring Software Engineer',
        bio: 'Passionate about technology and innovation. Currently exploring AI/ML and full-stack development. Always eager to learn and collaborate on exciting projects.',
        department: 'Computer Science',
        year: '3rd Year',
        location: 'Main Campus, University',
        connections: 127,
        skills: ['JavaScript', 'React Native', 'Python', 'Machine Learning', 'Leadership'],
        experience: [
          { title: 'Tech Lead', company: 'Coding Club', duration: '2024 - Present' },
          { title: 'Intern', company: 'Tech Startup', duration: 'Summer 2024' },
        ],
        education: [
          { degree: 'B.Tech Computer Science', school: 'University', year: '2022 - 2026' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (user) {
      await fetchUserData(user.uid);
    }
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace('/login');
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Section Component
  const ProfileSection = ({ title, icon, children, onAdd }) => (
    <View className="bg-white mt-2 px-5 py-4">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <Ionicons name={icon} size={20} color="#0D9488" />
          <Text className="text-lg font-bold text-gray-800 ml-2">{title}</Text>
        </View>
        {onAdd && (
          <TouchableOpacity 
            onPress={onAdd}
            className="w-8 h-8 rounded-full bg-gray-100 justify-center items-center"
          >
            <Ionicons name="add" size={20} color="#0D9488" />
          </TouchableOpacity>
        )}
      </View>
      {children}
    </View>
  );

  // Skill Badge Component
  const SkillBadge = ({ skill }) => (
    <View className="bg-teal-50 border border-teal-200 px-4 py-2 rounded-full mr-2 mb-2">
      <Text className="text-teal-700 font-medium text-sm">{skill}</Text>
    </View>
  );

  // Experience Item Component
  const ExperienceItem = ({ item }) => (
    <View className="flex-row mb-4">
      <View className="w-12 h-12 rounded-lg bg-gray-100 justify-center items-center mr-3">
        <Ionicons name="briefcase" size={24} color="#6B7280" />
      </View>
      <View className="flex-1">
        <Text className="font-bold text-gray-800">{item.title}</Text>
        <Text className="text-gray-600">{item.company}</Text>
        <Text className="text-gray-400 text-sm">{item.duration}</Text>
      </View>
    </View>
  );

  // Education Item Component
  const EducationItem = ({ item }) => (
    <View className="flex-row mb-4">
      <View className="w-12 h-12 rounded-lg bg-gray-100 justify-center items-center mr-3">
        <Ionicons name="school" size={24} color="#6B7280" />
      </View>
      <View className="flex-1">
        <Text className="font-bold text-gray-800">{item.degree}</Text>
        <Text className="text-gray-600">{item.school}</Text>
        <Text className="text-gray-400 text-sm">{item.year}</Text>
      </View>
    </View>
  );

  // Activity Post Component
  const ActivityPost = ({ post }) => (
    <View className="bg-gray-50 rounded-xl p-4 mb-3">
      <Text className="text-gray-700 text-sm" numberOfLines={3}>{post.content}</Text>
      <View className="flex-row items-center mt-3">
        <View className="flex-row items-center mr-4">
          <Ionicons name="heart" size={14} color="#EF4444" />
          <Text className="text-gray-500 text-xs ml-1">{post.likes?.length || 0}</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="chatbubble" size={14} color="#6B7280" />
          <Text className="text-gray-500 text-xs ml-1">{post.comments?.length || 0}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-gray-100 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="mt-4 text-gray-500">Loading profile...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      <StatusBar barStyle="light-content" />
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#0D9488"
            colors={['#0D9488']}
          />
        }
      >
        {/* Cover Photo & Profile Header */}
        <View className="bg-white pb-5">
          {/* Cover Photo */}
          <View className="relative">
            {userData?.coverURL ? (
              <Image
                source={{ uri: userData.coverURL }}
                style={{ width: width, height: 140 }}
                resizeMode="cover"
              />
            ) : (
              <LinearGradient
                colors={['#0D9488', '#0F766E', '#115E59', '#134E4A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: width, height: 140 }}
              />
            )}
            
            {/* Top Actions */}
            <View className="absolute top-12 left-0 right-0 flex-row justify-between px-4">
              <TouchableOpacity 
                onPress={() => router.back()}
                className="w-10 h-10 rounded-full bg-black/30 justify-center items-center"
              >
                <Ionicons name="arrow-back" size={22} color="white" />
              </TouchableOpacity>
              <View className="flex-row">
                <TouchableOpacity 
                  className="w-10 h-10 rounded-full bg-black/30 justify-center items-center mr-2"
                >
                  <Ionicons name="settings-outline" size={22} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Edit Cover Button */}
            <TouchableOpacity className="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-lg">
              <Ionicons name="camera" size={18} color="#0D9488" />
            </TouchableOpacity>
          </View>

          {/* Profile Photo - Overlapping */}
          <View className="px-5 -mt-16 flex-row justify-between items-end">
            <View className="relative">
              {userData?.photoURL ? (
                <Image
                  source={{ uri: userData.photoURL }}
                  className="w-32 h-32 rounded-full border-4 border-white"
                  style={{ backgroundColor: '#E5E7EB' }}
                />
              ) : (
                <LinearGradient
                  colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                  className="w-32 h-32 rounded-full border-4 border-white justify-center items-center"
                >
                  <Text className="text-4xl font-bold text-white">
                    {getInitials(userData?.name)}
                  </Text>
                </LinearGradient>
              )}
              
              {/* Edit Photo Button */}
              <TouchableOpacity 
                className="absolute bottom-0 right-0 bg-teal-500 w-9 h-9 rounded-full justify-center items-center border-3 border-white"
              >
                <Ionicons name="camera" size={16} color="white" />
              </TouchableOpacity>

              {/* Online Indicator */}
              <View className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
            </View>

            {/* Edit Button */}
            <View className="flex-row mb-2">
              <TouchableOpacity 
                className="bg-teal-500 px-6 py-2.5 rounded-full"
                onPress={() => router.push('/edit-profile')}
              >
                <Text className="text-white font-semibold">Edit Profile</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Name & Headline */}
          <View className="px-5 mt-4">
            <Text className="text-2xl font-bold text-gray-900">
              {userData?.name || 'Campus User'}
            </Text>
            <Text className="text-base text-gray-600 mt-1">
              {userData?.headline || `${userData?.department || 'Student'} | ${userData?.year || ''}`}
            </Text>
            
            {/* Location & Department */}
            <View className="flex-row items-center mt-2 flex-wrap">
              {userData?.location && (
                <View className="flex-row items-center mr-4">
                  <Ionicons name="location-outline" size={16} color="#6B7280" />
                  <Text className="text-gray-500 text-sm ml-1">
                    {userData.location}
                  </Text>
                </View>
              )}
              {userData?.department && (
                <View className="flex-row items-center">
                  <Ionicons name="school-outline" size={16} color="#6B7280" />
                  <Text className="text-gray-500 text-sm ml-1">
                    {userData.department}
                  </Text>
                </View>
              )}
            </View>

            {/* Contact Info */}
            {(userData?.phone || userData?.website) && (
              <View className="flex-row items-center mt-2 flex-wrap">
                {userData?.phone && (
                  <View className="flex-row items-center mr-4">
                    <Ionicons name="call-outline" size={14} color="#0D9488" />
                    <Text className="text-teal-600 text-sm ml-1">{userData.phone}</Text>
                  </View>
                )}
                {userData?.website && (
                  <View className="flex-row items-center">
                    <Ionicons name="globe-outline" size={14} color="#0D9488" />
                    <Text className="text-teal-600 text-sm ml-1" numberOfLines={1}>{userData.website}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Connections */}
            <TouchableOpacity 
              className="flex-row items-center mt-3"
              onPress={() => router.push('/(tabs)/network')}
            >
              <Text className="text-teal-600 font-semibold">
                {Array.isArray(userData?.connections) 
                  ? userData.connections.length 
                  : (userData?.connections || 0)} connections
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#0D9488" />
            </TouchableOpacity>
          </View>

        </View>

        {/* About Section */}
        <ProfileSection title="About" icon="information-circle-outline" onAdd={() => router.push('/edit-profile')}>
          <Text className="text-gray-600 leading-6">
            {userData?.bio || 'No bio added yet. Tap + to add your professional summary.'}
          </Text>
        </ProfileSection>

        {/* Skills Section */}
        <ProfileSection title="Skills" icon="star-outline" onAdd={() => router.push('/edit-profile')}>
          <View className="flex-row flex-wrap">
            {(userData?.skills && userData.skills.length > 0) ? (
              userData.skills.map((skill, index) => (
                <SkillBadge key={index} skill={skill} />
              ))
            ) : (
              <Text className="text-gray-400 italic">No skills added yet</Text>
            )}
          </View>
        </ProfileSection>

        {/* Experience Section */}
        <ProfileSection title="Experience" icon="briefcase-outline" onAdd={() => router.push('/edit-profile')}>
          {userData?.experience?.length > 0 ? (
            userData.experience.map((exp, index) => (
              <ExperienceItem key={index} item={exp} />
            ))
          ) : (
            <TouchableOpacity 
              className="flex-row items-center py-4"
              onPress={() => router.push('/edit-profile')}
            >
              <View className="w-12 h-12 rounded-lg bg-teal-50 justify-center items-center mr-3">
                <Ionicons name="add" size={24} color="#0D9488" />
              </View>
              <Text className="text-teal-600 font-medium">Add experience</Text>
            </TouchableOpacity>
          )}
        </ProfileSection>

        {/* Education Section */}
        <ProfileSection title="Education" icon="school-outline" onAdd={() => router.push('/edit-profile')}>
          {userData?.education?.length > 0 ? (
            userData.education.map((edu, index) => (
              <EducationItem key={index} item={edu} />
            ))
          ) : (
            <TouchableOpacity 
              className="flex-row items-center py-4"
              onPress={() => router.push('/edit-profile')}
            >
              <View className="w-12 h-12 rounded-lg bg-teal-50 justify-center items-center mr-3">
                <Ionicons name="add" size={24} color="#0D9488" />
              </View>
              <Text className="text-teal-600 font-medium">Add education</Text>
            </TouchableOpacity>
          )}
        </ProfileSection>



        {/* Interests Section */}
        <View className="bg-white mt-2 px-5 py-4">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center">
              <Ionicons name="heart-outline" size={20} color="#0D9488" />
              <Text className="text-lg font-bold text-gray-800 ml-2">Interests</Text>
            </View>
            <TouchableOpacity 
              onPress={() => router.push('/edit-profile')}
              className="w-8 h-8 rounded-full bg-gray-100 justify-center items-center"
            >
              <Ionicons name="add" size={20} color="#0D9488" />
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {(userData?.interests && userData.interests.length > 0 ? userData.interests : ['Technology', 'Startups', 'Design', 'Innovation', 'AI/ML']).map((interest, index) => (
              <TouchableOpacity 
                key={index}
                className="mr-3 bg-gray-100 rounded-xl overflow-hidden"
                style={{ width: 140 }}
              >
                <LinearGradient
                  colors={[
                    ['#60A5FA', '#3B82F6'],
                    ['#A78BFA', '#8B5CF6'],
                    ['#F472B6', '#EC4899'],
                    ['#34D399', '#10B981'],
                    ['#FBBF24', '#F59E0B'],
                  ][index % 5]}
                  className="h-16 justify-center items-center"
                >
                  <Text className="text-white font-bold">{interest}</Text>
                </LinearGradient>
                <View className="p-2">
                  <Text className="text-gray-500 text-xs text-center">
                    {Math.floor(Math.random() * 5000) + 1000} followers
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Settings & Sign Out Section */}
        <View className="bg-white mt-2 px-5 py-4 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="settings-outline" size={20} color="#0D9488" />
            <Text className="text-lg font-bold text-gray-800 ml-2">Settings</Text>
          </View>

          {/* Settings Options */}
          <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 rounded-full bg-gray-100 justify-center items-center mr-3">
              <Ionicons name="notifications-outline" size={20} color="#6B7280" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-medium">Notifications</Text>
              <Text className="text-gray-400 text-sm">Manage your notification preferences</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/privacy-settings')}
            className="flex-row items-center py-3 border-b border-gray-100"
          >
            <View className="w-10 h-10 rounded-full bg-gray-100 justify-center items-center mr-3">
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-medium">Privacy & Security</Text>
              <Text className="text-gray-400 text-sm">Control your privacy settings & encryption</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-100">
            <View className="w-10 h-10 rounded-full bg-gray-100 justify-center items-center mr-3">
              <Ionicons name="help-circle-outline" size={20} color="#6B7280" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-800 font-medium">Help & Support</Text>
              <Text className="text-gray-400 text-sm">Get help with CampIn</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Sign Out Button */}
          <TouchableOpacity 
            onPress={handleLogout}
            className="flex-row items-center py-3 mt-2"
          >
            <View className="w-10 h-10 rounded-full bg-red-50 justify-center items-center mr-3">
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            </View>
            <View className="flex-1">
              <Text className="text-red-500 font-semibold">Sign Out</Text>
              <Text className="text-gray-400 text-sm">Sign out of your account</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}
