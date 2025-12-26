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
import { router, useLocalSearchParams } from 'expo-router';
import { auth, db } from '../config/firebase';
import { doc, getDoc, collection, query, where, getDocs, limit, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const { width } = Dimensions.get('window');

export default function ViewProfileScreen() {
  const { userId, userName, userAvatar } = useLocalSearchParams();
  const [profileData, setProfileData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [currentUserData, setCurrentUserData] = useState(null);

  useEffect(() => {
    fetchProfileData();
    checkConnectionStatus();
  }, [userId]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      
      if (!userId) {
        setProfileData({
          fullName: userName || 'User',
          profilePhoto: userAvatar || null,
          headline: 'Campus Member',
        });
        setLoading(false);
        return;
      }

      // Fetch profile data
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setProfileData(userDoc.data());
      } else {
        setProfileData({
          fullName: userName || 'User',
          profilePhoto: userAvatar || null,
          headline: 'Campus Member',
        });
      }

      // Fetch user's posts
      try {
        const postsQuery = query(
          collection(db, 'posts'),
          where('authorId', '==', userId),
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
      console.error('Error fetching profile:', error);
      setProfileData({
        fullName: userName || 'User',
        profilePhoto: userAvatar || null,
        headline: 'Campus Member',
      });
    } finally {
      setLoading(false);
    }
  };

  const checkConnectionStatus = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !userId) return;

      const currentUserDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (currentUserDoc.exists()) {
        const data = currentUserDoc.data();
        setCurrentUserData(data);
        const connections = data.connections || [];
        const sentRequests = data.sentRequests || [];
        
        setIsConnected(connections.includes(userId));
        setIsPending(sentRequests.includes(userId));
      }
    } catch (error) {
      console.log('Error checking connection:', error);
    }
  };

  const handleConnect = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser || !userId) return;

      // Add to current user's sent requests
      const currentUserRef = doc(db, 'users', currentUser.uid);
      await updateDoc(currentUserRef, {
        sentRequests: arrayUnion(userId)
      });

      // Add to target user's pending requests
      const targetUserRef = doc(db, 'users', userId);
      await updateDoc(targetUserRef, {
        pendingRequests: arrayUnion(currentUser.uid)
      });

      setIsPending(true);
      Alert.alert('Request Sent', 'Connection request sent successfully!');
    } catch (error) {
      console.log('Error sending request:', error);
      Alert.alert('Error', 'Failed to send connection request');
    }
  };

  const handleRemoveConnection = async () => {
    Alert.alert(
      'Remove Connection',
      `Are you sure you want to remove ${profileData?.fullName || userName} from your connections?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const currentUser = auth.currentUser;
              if (!currentUser || !userId) return;

              // Remove from current user's connections
              const currentUserRef = doc(db, 'users', currentUser.uid);
              await updateDoc(currentUserRef, {
                connections: arrayRemove(userId)
              });

              // Remove from target user's connections
              const targetUserRef = doc(db, 'users', userId);
              await updateDoc(targetUserRef, {
                connections: arrayRemove(currentUser.uid)
              });

              setIsConnected(false);
              Alert.alert('Removed', 'Connection removed successfully');
            } catch (error) {
              console.log('Error removing connection:', error);
              Alert.alert('Error', 'Failed to remove connection');
            }
          },
        },
      ]
    );
  };

  const handleMessage = () => {
    router.push({
      pathname: '/chat',
      params: {
        oderId: userId,
        chatName: profileData?.fullName || profileData?.name || userName || 'User',
        chatAvatar: profileData?.profilePhoto || profileData?.photoURL || userAvatar || '',
      }
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfileData();
    await checkConnectionStatus();
    setRefreshing(false);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Section Component
  const ProfileSection = ({ title, icon, children }) => (
    <View className="bg-white mt-2 px-5 py-4">
      <View className="flex-row items-center mb-4">
        <Ionicons name={icon} size={20} color="#0D9488" />
        <Text className="text-lg font-bold text-gray-800 ml-2">{title}</Text>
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
          <Ionicons name="thumbs-up" size={14} color="#0D9488" />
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

  const displayName = profileData?.fullName || profileData?.name || userName || 'User';
  const displayPhoto = profileData?.profilePhoto || profileData?.photoURL || userAvatar;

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
            {profileData?.coverURL ? (
              <Image
                source={{ uri: profileData.coverURL }}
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
            
            {/* Back Button */}
            <View className="absolute top-12 left-0 right-0 flex-row justify-between px-4">
              <TouchableOpacity 
                onPress={() => router.back()}
                className="w-10 h-10 rounded-full bg-black/30 justify-center items-center"
              >
                <Ionicons name="arrow-back" size={22} color="white" />
              </TouchableOpacity>
              <TouchableOpacity 
                className="w-10 h-10 rounded-full bg-black/30 justify-center items-center"
              >
                <Ionicons name="ellipsis-horizontal" size={22} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Profile Photo - Overlapping */}
          <View className="px-5 -mt-16 flex-row justify-between items-end">
            <View className="relative">
              {displayPhoto ? (
                <Image
                  source={{ uri: displayPhoto }}
                  className="w-32 h-32 rounded-full border-4 border-white"
                  style={{ backgroundColor: '#E5E7EB' }}
                />
              ) : (
                <LinearGradient
                  colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                  className="w-32 h-32 rounded-full border-4 border-white justify-center items-center"
                >
                  <Text className="text-4xl font-bold text-white">
                    {getInitials(displayName)}
                  </Text>
                </LinearGradient>
              )}
              
              {/* Online Indicator */}
              <View className="absolute top-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
            </View>

            {/* Action Buttons */}
            <View className="flex-row mb-2">
              {isConnected ? (
                <>
                  <TouchableOpacity 
                    className="bg-teal-500 px-5 py-2.5 rounded-full mr-2"
                    onPress={handleMessage}
                  >
                    <Ionicons name="chatbubble" size={18} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    className="bg-gray-200 px-5 py-2.5 rounded-full"
                    onPress={handleRemoveConnection}
                  >
                    <Text className="text-gray-700 font-semibold">Connected</Text>
                  </TouchableOpacity>
                </>
              ) : isPending ? (
                <View className="bg-gray-200 px-6 py-2.5 rounded-full">
                  <Text className="text-gray-600 font-semibold">Pending</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  className="bg-teal-500 px-6 py-2.5 rounded-full"
                  onPress={handleConnect}
                >
                  <Text className="text-white font-semibold">Connect</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Name & Headline */}
          <View className="px-5 mt-4">
            <Text className="text-2xl font-bold text-gray-900">
              {displayName}
            </Text>
            <Text className="text-base text-gray-600 mt-1">
              {profileData?.headline || `${profileData?.department || 'Student'} | ${profileData?.year || ''}`}
            </Text>
            
            {/* Location & Department */}
            <View className="flex-row items-center mt-2 flex-wrap">
              {profileData?.location && (
                <View className="flex-row items-center mr-4">
                  <Ionicons name="location-outline" size={16} color="#6B7280" />
                  <Text className="text-gray-500 text-sm ml-1">
                    {profileData.location}
                  </Text>
                </View>
              )}
              {profileData?.department && (
                <View className="flex-row items-center">
                  <Ionicons name="school-outline" size={16} color="#6B7280" />
                  <Text className="text-gray-500 text-sm ml-1">
                    {profileData.department}
                  </Text>
                </View>
              )}
            </View>

            {/* Contact Info - Only show if connected */}
            {isConnected && (profileData?.phone || profileData?.email) && (
              <View className="flex-row items-center mt-2 flex-wrap">
                {profileData?.email && (
                  <View className="flex-row items-center mr-4">
                    <Ionicons name="mail-outline" size={14} color="#0D9488" />
                    <Text className="text-teal-600 text-sm ml-1">{profileData.email}</Text>
                  </View>
                )}
                {profileData?.phone && (
                  <View className="flex-row items-center">
                    <Ionicons name="call-outline" size={14} color="#0D9488" />
                    <Text className="text-teal-600 text-sm ml-1">{profileData.phone}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Connections */}
            <View className="flex-row items-center mt-3">
              <Ionicons name="people" size={16} color="#0D9488" />
              <Text className="text-teal-600 font-semibold ml-1">
                {Array.isArray(profileData?.connections) 
                  ? profileData.connections.length 
                  : (profileData?.connections || 0)} connections
              </Text>
              {isConnected && (
                <View className="flex-row items-center ml-3 bg-teal-50 px-2 py-1 rounded-full">
                  <Ionicons name="checkmark-circle" size={14} color="#0D9488" />
                  <Text className="text-teal-600 text-xs ml-1">1st degree</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* About Section */}
        <ProfileSection title="About" icon="information-circle-outline">
          <Text className="text-gray-600 leading-6">
            {profileData?.bio || 'No bio available.'}
          </Text>
        </ProfileSection>

        {/* Skills Section */}
        {profileData?.skills && profileData.skills.length > 0 && (
          <ProfileSection title="Skills" icon="star-outline">
            <View className="flex-row flex-wrap">
              {profileData.skills.map((skill, index) => (
                <SkillBadge key={index} skill={skill} />
              ))}
            </View>
          </ProfileSection>
        )}

        {/* Experience Section */}
        {profileData?.experience && profileData.experience.length > 0 && (
          <ProfileSection title="Experience" icon="briefcase-outline">
            {profileData.experience.map((exp, index) => (
              <ExperienceItem key={index} item={exp} />
            ))}
          </ProfileSection>
        )}

        {/* Education Section */}
        {profileData?.education && profileData.education.length > 0 && (
          <ProfileSection title="Education" icon="school-outline">
            {profileData.education.map((edu, index) => (
              <EducationItem key={index} item={edu} />
            ))}
          </ProfileSection>
        )}

        {/* Interests Section */}
        {profileData?.interests && profileData.interests.length > 0 && (
          <View className="bg-white mt-2 px-5 py-4">
            <View className="flex-row items-center mb-4">
              <Ionicons name="heart-outline" size={20} color="#0D9488" />
              <Text className="text-lg font-bold text-gray-800 ml-2">Interests</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {profileData.interests.map((interest, index) => (
                <View 
                  key={index}
                  className="mr-3 bg-gray-100 rounded-xl overflow-hidden"
                  style={{ width: 120 }}
                >
                  <LinearGradient
                    colors={[
                      ['#60A5FA', '#3B82F6'],
                      ['#A78BFA', '#8B5CF6'],
                      ['#F472B6', '#EC4899'],
                      ['#34D399', '#10B981'],
                      ['#FBBF24', '#F59E0B'],
                    ][index % 5]}
                    className="h-14 justify-center items-center"
                  >
                    <Text className="text-white font-bold text-sm">{interest}</Text>
                  </LinearGradient>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recent Activity */}
        {userPosts.length > 0 && (
          <ProfileSection title="Recent Activity" icon="time-outline">
            {userPosts.map((post, index) => (
              <ActivityPost key={index} post={post} />
            ))}
          </ProfileSection>
        )}

        {/* Bottom Spacing */}
        <View className="h-6" />

      </ScrollView>
    </View>
  );
}
