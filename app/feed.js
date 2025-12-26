import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Feed() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Fetch user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          }
        } catch (error) {
          console.log('Error fetching user data:', error);
        }
      } else {
        router.replace('/login');
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Sample posts data
  const posts = [
    {
      id: 1,
      author: 'Campus Events',
      avatar: 'CE',
      department: 'Student Life',
      time: '2 hours ago',
      content: '🎉 Don\'t miss our Winter Festival this Friday! Food, music, and amazing performances await you at the main quad.',
      likes: 128,
      comments: 24,
      color: '#0EA5E9',
    },
    {
      id: 2,
      author: 'Dr. Sarah Johnson',
      avatar: 'SJ',
      department: 'Computer Science',
      time: '4 hours ago',
      content: 'Excited to announce that our AI Research Lab has received a $2M grant! Looking for motivated students to join our team. DM if interested.',
      likes: 256,
      comments: 45,
      color: '#8B5CF6',
    },
    {
      id: 3,
      author: 'Library Services',
      avatar: 'LS',
      department: 'Campus Resources',
      time: '6 hours ago',
      content: '📚 Extended hours during finals week! Open 24/7 from Dec 15-22. Free coffee at the study lounge!',
      likes: 89,
      comments: 12,
      color: '#10B981',
    },
  ];

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={['#0EA5E9', '#0284C7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          paddingTop: 50,
          paddingBottom: 20,
          paddingHorizontal: 20,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View 
              className="w-12 h-12 bg-white rounded-full items-center justify-center mr-3"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text className="text-sky-600 font-bold text-lg">
                {getInitials(userData?.name)}
              </Text>
            </View>
            <View>
              <Text className="text-sky-100 text-sm">{getGreeting()}</Text>
              <Text className="text-white font-bold text-lg">
                {userData?.name?.split(' ')[0] || 'User'}
              </Text>
            </View>
          </View>
          
          <View className="flex-row">
            <TouchableOpacity 
              className="w-10 h-10 bg-white/20 rounded-full items-center justify-center mr-2"
              activeOpacity={0.7}
            >
              <Ionicons name="search" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              className="w-10 h-10 bg-white/20 rounded-full items-center justify-center"
              activeOpacity={0.7}
            >
              <Ionicons name="notifications-outline" size={20} color="#fff" />
              <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full items-center justify-center">
                <Text className="text-white text-xs font-bold">3</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="flex-row mt-5">
          <TouchableOpacity 
            className="flex-1 bg-white/20 rounded-2xl py-3 mr-2 flex-row items-center justify-center"
            activeOpacity={0.7}
          >
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text className="text-white font-semibold ml-2">Create Post</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            className="flex-1 bg-white/20 rounded-2xl py-3 ml-2 flex-row items-center justify-center"
            activeOpacity={0.7}
          >
            <Ionicons name="people-outline" size={20} color="#fff" />
            <Text className="text-white font-semibold ml-2">My Network</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Feed Content */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0EA5E9" />
        }
      >
        {/* Stories Section */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          className="py-4 px-4"
        >
          <TouchableOpacity 
            className="items-center mr-4"
            activeOpacity={0.7}
          >
            <View className="w-16 h-16 bg-slate-200 rounded-full items-center justify-center border-2 border-dashed border-sky-400">
              <Ionicons name="add" size={24} color="#0EA5E9" />
            </View>
            <Text className="text-slate-600 text-xs mt-1 font-medium">Add Story</Text>
          </TouchableOpacity>
          
          {['Events', 'News', 'Sports', 'Clubs', 'Research'].map((story, index) => (
            <TouchableOpacity 
              key={index}
              className="items-center mr-4"
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={['#0EA5E9', '#8B5CF6']}
                className="w-16 h-16 rounded-full p-0.5"
              >
                <View className="w-full h-full bg-white rounded-full items-center justify-center">
                  <Text className="text-lg">📚</Text>
                </View>
              </LinearGradient>
              <Text className="text-slate-600 text-xs mt-1 font-medium">{story}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Posts */}
        <View className="px-4 pb-24">
          {posts.map((post) => (
            <View 
              key={post.id}
              className="bg-white rounded-3xl p-5 mb-4"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 4,
              }}
            >
              {/* Post Header */}
              <View className="flex-row items-center mb-4">
                <View 
                  className="w-12 h-12 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: post.color }}
                >
                  <Text className="text-white font-bold">{post.avatar}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-slate-800 font-bold text-base">{post.author}</Text>
                  <Text className="text-slate-500 text-sm">{post.department} • {post.time}</Text>
                </View>
                <TouchableOpacity className="p-2">
                  <Ionicons name="ellipsis-horizontal" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              {/* Post Content */}
              <Text className="text-slate-700 text-base leading-6 mb-4">
                {post.content}
              </Text>

              {/* Post Stats */}
              <View className="flex-row items-center justify-between py-3 border-t border-slate-100">
                <View className="flex-row items-center">
                  <View className="flex-row -space-x-1">
                    <View className="w-6 h-6 bg-sky-500 rounded-full items-center justify-center">
                      <Ionicons name="heart" size={12} color="#fff" />
                    </View>
                    <View className="w-6 h-6 bg-amber-500 rounded-full items-center justify-center -ml-1">
                      <Ionicons name="thumbs-up" size={12} color="#fff" />
                    </View>
                  </View>
                  <Text className="text-slate-500 text-sm ml-2">{post.likes} reactions</Text>
                </View>
                <Text className="text-slate-500 text-sm">{post.comments} comments</Text>
              </View>

              {/* Post Actions */}
              <View className="flex-row pt-3 border-t border-slate-100">
                <TouchableOpacity className="flex-1 flex-row items-center justify-center py-2" activeOpacity={0.7}>
                  <Ionicons name="heart-outline" size={20} color="#64748B" />
                  <Text className="text-slate-600 font-medium ml-2">Like</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 flex-row items-center justify-center py-2" activeOpacity={0.7}>
                  <Ionicons name="chatbubble-outline" size={20} color="#64748B" />
                  <Text className="text-slate-600 font-medium ml-2">Comment</Text>
                </TouchableOpacity>
                <TouchableOpacity className="flex-1 flex-row items-center justify-center py-2" activeOpacity={0.7}>
                  <Ionicons name="share-outline" size={20} color="#64748B" />
                  <Text className="text-slate-600 font-medium ml-2">Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-slate-200 rounded-2xl py-4 items-center mt-4"
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <View className="flex-row items-center">
              <Ionicons name="log-out-outline" size={20} color="#64748B" />
              <Text className="text-slate-600 font-semibold ml-2">Sign Out</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View 
        className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex-row py-3 px-6"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
          elevation: 16,
        }}
      >
        <TouchableOpacity className="flex-1 items-center" activeOpacity={0.7}>
          <Ionicons name="home" size={24} color="#0EA5E9" />
          <Text className="text-sky-500 text-xs font-semibold mt-1">Home</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 items-center" activeOpacity={0.7}>
          <Ionicons name="people-outline" size={24} color="#94A3B8" />
          <Text className="text-slate-400 text-xs mt-1">Network</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 items-center" activeOpacity={0.7}>
          <View className="w-12 h-12 bg-sky-500 rounded-full items-center justify-center -mt-6"
            style={{
              shadowColor: '#0EA5E9',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 items-center" activeOpacity={0.7}>
          <Ionicons name="chatbubbles-outline" size={24} color="#94A3B8" />
          <Text className="text-slate-400 text-xs mt-1">Messages</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 items-center" activeOpacity={0.7}>
          <Ionicons name="person-outline" size={24} color="#94A3B8" />
          <Text className="text-slate-400 text-xs mt-1">Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
