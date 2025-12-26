import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Sample announcement data
const ANNOUNCEMENTS = [
  {
    id: '1',
    title: 'Annual Campus Fest 2025',
    content: 'Get ready for the biggest event of the year! Join us for 3 days of music, art, food, and fun. Registration opens next Monday. Early bird discounts available!',
    category: 'Events',
    author: 'Student Council',
    authorRole: 'Official',
    timeAgo: '2 hours ago',
    priority: 'high',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600',
    likes: 234,
    comments: 45,
    pinned: true,
  },
  {
    id: '2',
    title: 'Extended Library Hours During Finals',
    content: 'The central library will remain open 24/7 from Dec 1-15 to support students during final examinations. Free coffee and snacks will be provided from 10 PM onwards.',
    category: 'Academic',
    author: 'Library Administration',
    authorRole: 'Staff',
    timeAgo: '5 hours ago',
    priority: 'high',
    likes: 189,
    comments: 23,
    pinned: true,
  },
  {
    id: '3',
    title: 'New Healthy Menu at Campus Cafeteria',
    content: 'Exciting news! We\'re introducing 15 new healthy meal options including vegan, keto, and gluten-free choices. Come try them out starting this Monday!',
    category: 'General',
    author: 'Food Services',
    authorRole: 'Staff',
    timeAgo: '1 day ago',
    priority: 'normal',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600',
    likes: 156,
    comments: 67,
    pinned: false,
  },
  {
    id: '4',
    title: 'Merit Scholarship Applications Now Open',
    content: 'Applications for the 2025 Merit Scholarship program are now open. Eligible students can apply through the student portal. Application deadline: December 20th.',
    category: 'Academic',
    author: 'Financial Aid Office',
    authorRole: 'Official',
    timeAgo: '2 days ago',
    priority: 'high',
    likes: 312,
    comments: 89,
    pinned: false,
  },
  {
    id: '5',
    title: 'Inter-College Sports Championship',
    content: 'Cheer for our teams as they compete in the regional sports championship! Matches scheduled at the main stadium this weekend. Free entry for all students.',
    category: 'Sports',
    author: 'Sports Committee',
    authorRole: 'Club',
    timeAgo: '3 days ago',
    priority: 'normal',
    image: 'https://images.unsplash.com/photo-1461896836934-gy-of-athletes?w=600',
    likes: 198,
    comments: 34,
    pinned: false,
  },
  {
    id: '6',
    title: 'Campus WiFi Network Maintenance',
    content: 'Scheduled maintenance will be performed on campus WiFi networks this Saturday from 2 AM to 6 AM. Please save your work and plan accordingly.',
    category: 'General',
    author: 'IT Department',
    authorRole: 'Staff',
    timeAgo: '4 days ago',
    priority: 'normal',
    likes: 87,
    comments: 12,
    pinned: false,
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'grid-outline', color: '#0D9488' },
  { id: 'Events', label: 'Events', icon: 'calendar-outline', color: '#8B5CF6' },
  { id: 'Academic', label: 'Academic', icon: 'school-outline', color: '#3B82F6' },
  { id: 'Sports', label: 'Sports', icon: 'football-outline', color: '#10B981' },
  { id: 'General', label: 'General', icon: 'information-circle-outline', color: '#F59E0B' },
];

export default function AnnouncementsScreen() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [likedPosts, setLikedPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            setUserData({ name: currentUser.displayName || 'User' });
          }
        } catch (error) {
          setUserData({ name: 'User' });
        }
      }
    };
    fetchUserData();
  }, []);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const filteredAnnouncements = activeCategory === 'all'
    ? ANNOUNCEMENTS
    : ANNOUNCEMENTS.filter(a => a.category === activeCategory);

  const pinnedAnnouncements = filteredAnnouncements.filter(a => a.pinned);
  const regularAnnouncements = filteredAnnouncements.filter(a => !a.pinned);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const toggleLike = (id) => {
    setLikedPosts(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const toggleSave = (id) => {
    setSavedPosts(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const getCategoryStyle = (category) => {
    switch (category) {
      case 'Events': return { bg: '#F3E8FF', text: '#7C3AED', gradient: ['#A78BFA', '#7C3AED'] };
      case 'Academic': return { bg: '#DBEAFE', text: '#2563EB', gradient: ['#60A5FA', '#2563EB'] };
      case 'Sports': return { bg: '#D1FAE5', text: '#059669', gradient: ['#34D399', '#059669'] };
      case 'General': return { bg: '#FEF3C7', text: '#D97706', gradient: ['#FBBF24', '#D97706'] };
      default: return { bg: '#F3F4F6', text: '#6B7280', gradient: ['#9CA3AF', '#6B7280'] };
    }
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Official': return { bg: '#0D9488', text: '#FFFFFF' };
      case 'Staff': return { bg: '#6366F1', text: '#FFFFFF' };
      case 'Club': return { bg: '#EC4899', text: '#FFFFFF' };
      default: return { bg: '#9CA3AF', text: '#FFFFFF' };
    }
  };

  // Category Filter Button
  const CategoryButton = ({ category }) => {
    const isActive = activeCategory === category.id;
    return (
      <TouchableOpacity
        onPress={() => setActiveCategory(category.id)}
        className="mr-3"
        style={{
          backgroundColor: isActive ? category.color : '#FFFFFF',
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 25,
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: isActive ? 0 : 1,
          borderColor: '#E5E7EB',
          elevation: isActive ? 4 : 1,
          shadowColor: isActive ? category.color : '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isActive ? 0.3 : 0.05,
          shadowRadius: 4,
        }}
      >
        <Ionicons
          name={category.icon}
          size={16}
          color={isActive ? '#FFFFFF' : '#6B7280'}
        />
        <Text
          style={{
            marginLeft: 6,
            fontWeight: '600',
            color: isActive ? '#FFFFFF' : '#4B5563',
            fontSize: 13,
          }}
        >
          {category.label}
        </Text>
      </TouchableOpacity>
    );
  };

  // Announcement Card Component
  const AnnouncementCard = ({ item, isPinned }) => {
    const categoryStyle = getCategoryStyle(item.category);
    const roleBadge = getRoleBadgeStyle(item.authorRole);
    const isLiked = likedPosts.includes(item.id);
    const isSaved = savedPosts.includes(item.id);

    return (
      <View
        className="bg-white rounded-3xl mx-4 mb-4 overflow-hidden"
        style={{
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        }}
      >
        {/* Priority/Pinned Indicator */}
        {(item.priority === 'high' || isPinned) && (
          <LinearGradient
            colors={isPinned ? ['#0D9488', '#0F766E'] : ['#EF4444', '#DC2626']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="flex-row items-center justify-center py-2"
          >
            <Ionicons
              name={isPinned ? 'pin' : 'alert-circle'}
              size={14}
              color="#FFFFFF"
            />
            <Text className="text-white text-xs font-semibold ml-1.5">
              {isPinned ? 'Pinned Announcement' : 'Important'}
            </Text>
          </LinearGradient>
        )}

        {/* Header Section */}
        <View className="p-4 pb-3">
          <View className="flex-row items-start">
            {/* Author Avatar */}
            <LinearGradient
              colors={categoryStyle.gradient}
              className="w-12 h-12 rounded-xl items-center justify-center"
            >
              <Text className="text-white font-bold text-lg">
                {item.author.charAt(0)}
              </Text>
            </LinearGradient>

            {/* Author Info */}
            <View className="flex-1 ml-3">
              <View className="flex-row items-center flex-wrap">
                <Text className="font-bold text-gray-900 text-base">{item.author}</Text>
                <View
                  className="ml-2 px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: roleBadge.bg }}
                >
                  <Text className="text-xs font-semibold" style={{ color: roleBadge.text }}>
                    {item.authorRole}
                  </Text>
                </View>
              </View>
              <Text className="text-gray-400 text-sm mt-0.5">{item.timeAgo}</Text>
            </View>

            {/* Category Badge */}
            <View
              className="px-3 py-1.5 rounded-full"
              style={{ backgroundColor: categoryStyle.bg }}
            >
              <Text className="text-xs font-bold" style={{ color: categoryStyle.text }}>
                {item.category}
              </Text>
            </View>
          </View>
        </View>

        {/* Content Section */}
        <View className="px-4 pb-3">
          <Text className="text-xl font-bold text-gray-900 mb-2 leading-7">
            {item.title}
          </Text>
          <Text className="text-gray-600 text-base leading-6">
            {item.content}
          </Text>
        </View>

        {/* Image Section */}
        {item.image && (
          <View className="mx-4 mb-3 rounded-2xl overflow-hidden">
            <Image
              source={{ uri: item.image }}
              className="w-full h-48"
              resizeMode="cover"
            />
          </View>
        )}

        {/* Divider */}
        <View className="h-px bg-gray-100 mx-4" />

        {/* Actions Section */}
        <View className="flex-row items-center justify-between px-4 py-3">
          <View className="flex-row items-center">
            {/* Like Button */}
            <TouchableOpacity
              onPress={() => toggleLike(item.id)}
              className="flex-row items-center mr-5"
            >
              <View
                className="w-9 h-9 rounded-full items-center justify-center"
                style={{ backgroundColor: isLiked ? '#FEE2E2' : '#F3F4F6' }}
              >
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={18}
                  color={isLiked ? '#EF4444' : '#6B7280'}
                />
              </View>
              <Text className={`ml-2 font-semibold ${isLiked ? 'text-red-500' : 'text-gray-500'}`}>
                {item.likes + (isLiked ? 1 : 0)}
              </Text>
            </TouchableOpacity>

            {/* Comment Button */}
            <TouchableOpacity className="flex-row items-center mr-5">
              <View className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center">
                <Ionicons name="chatbubble-outline" size={17} color="#6B7280" />
              </View>
              <Text className="ml-2 font-semibold text-gray-500">{item.comments}</Text>
            </TouchableOpacity>

            {/* Share Button */}
            <TouchableOpacity>
              <View className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center">
                <Ionicons name="share-social-outline" size={17} color="#6B7280" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Save Button */}
          <TouchableOpacity onPress={() => toggleSave(item.id)}>
            <View
              className="w-9 h-9 rounded-full items-center justify-center"
              style={{ backgroundColor: isSaved ? '#CCFBF1' : '#F3F4F6' }}
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isSaved ? '#0D9488' : '#6B7280'}
              />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#0D9488', '#0F766E']}
        className="pt-14 pb-5 px-5"
      >
        <View className="flex-row items-center justify-between">
          {/* Profile Avatar */}
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/profile')}
            className="mr-3"
          >
            {userData?.photoURL ? (
              <Image
                source={{ uri: userData.photoURL }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.3)',
                }}
              />
            ) : (
              <LinearGradient
                colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.3)',
                }}
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>
                  {getInitials(userData?.name)}
                </Text>
              </LinearGradient>
            )}
          </TouchableOpacity>
          
          <View className="flex-1">
            <Text className="text-white text-xl font-bold">Announcements</Text>
            <Text className="text-teal-100 text-xs">Stay updated with campus news</Text>
          </View>
          
          <View className="flex-row">
            <TouchableOpacity
              className="w-10 h-10 rounded-full items-center justify-center mr-2"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="search-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
            >
              <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
              <View className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Category Filters */}
      <View className="bg-white py-4 border-b border-gray-100">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          {CATEGORIES.map(category => (
            <CategoryButton key={category.id} category={category} />
          ))}
        </ScrollView>
      </View>

      {/* Stats Bar */}
      <View className="flex-row items-center justify-between px-5 py-3 bg-white border-b border-gray-50">
        <Text className="text-gray-500">
          Showing <Text className="font-bold text-gray-800">{filteredAnnouncements.length}</Text> announcements
        </Text>
        <TouchableOpacity className="flex-row items-center">
          <Ionicons name="options-outline" size={18} color="#0D9488" />
          <Text className="text-teal-600 ml-1.5 font-semibold">Sort</Text>
        </TouchableOpacity>
      </View>

      {/* Announcements List */}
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
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
      >
        {/* Pinned Section */}
        {pinnedAnnouncements.length > 0 && (
          <View className="mb-2">
            {pinnedAnnouncements.map(item => (
              <AnnouncementCard key={item.id} item={item} isPinned={true} />
            ))}
          </View>
        )}

        {/* Regular Announcements */}
        {regularAnnouncements.map(item => (
          <AnnouncementCard key={item.id} item={item} isPinned={false} />
        ))}

        {filteredAnnouncements.length === 0 && (
          <View className="py-16 items-center">
            <View className="w-24 h-24 rounded-full bg-gray-100 items-center justify-center mb-4">
              <Ionicons name="megaphone-outline" size={40} color="#9CA3AF" />
            </View>
            <Text className="text-xl font-bold text-gray-700">No Announcements</Text>
            <Text className="text-gray-400 text-center mt-2 px-8">
              There are no announcements in this category yet
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
