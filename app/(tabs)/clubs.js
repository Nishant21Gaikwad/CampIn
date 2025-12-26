import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

// Sample clubs data
const CLUBS = [
  {
    id: '1',
    name: 'Coding Club',
    description: 'Learn programming, build innovative projects, and participate in hackathons with fellow developers.',
    category: 'Technology',
    memberCount: 156,
    icon: '💻',
    gradient: ['#3B82F6', '#1D4ED8'],
    nextEvent: 'Hackathon 2025 - Jan 15',
    isVerified: true,
  },
  {
    id: '2',
    name: 'Photography Society',
    description: 'Capture moments, master photography techniques, and explore visual storytelling through lens.',
    category: 'Arts',
    memberCount: 89,
    icon: '📷',
    gradient: ['#EC4899', '#BE185D'],
    nextEvent: 'Photo Walk - Dec 10',
    isVerified: true,
  },
  {
    id: '3',
    name: 'Debate Club',
    description: 'Sharpen your critical thinking and public speaking skills through structured debates and discussions.',
    category: 'Academic',
    memberCount: 67,
    icon: '🎤',
    gradient: ['#8B5CF6', '#6D28D9'],
    nextEvent: 'Model UN - Dec 20',
    isVerified: false,
  },
  {
    id: '4',
    name: 'Sports Association',
    description: 'Join us for various sports activities, inter-college tournaments, and fitness training sessions.',
    category: 'Sports',
    memberCount: 234,
    icon: '⚽',
    gradient: ['#10B981', '#047857'],
    nextEvent: 'Football Match - Dec 8',
    isVerified: true,
  },
  {
    id: '5',
    name: 'Music Band',
    description: 'Musicians unite! Practice together, perform at events, and create original compositions.',
    category: 'Arts',
    memberCount: 45,
    icon: '🎸',
    gradient: ['#F59E0B', '#D97706'],
    nextEvent: 'Open Mic Night - Dec 12',
    isVerified: false,
  },
  {
    id: '6',
    name: 'Entrepreneurship Cell',
    description: 'Turn your ideas into reality. Network with entrepreneurs, attend workshops, and pitch to investors.',
    category: 'Business',
    memberCount: 112,
    icon: '💼',
    gradient: ['#6366F1', '#4338CA'],
    nextEvent: 'Startup Weekend - Jan 5',
    isVerified: true,
  },
  {
    id: '7',
    name: 'Environmental Club',
    description: 'Making our campus greener through tree plantation, recycling drives, and awareness campaigns.',
    category: 'Social',
    memberCount: 78,
    icon: '🌱',
    gradient: ['#22C55E', '#15803D'],
    nextEvent: 'Campus Cleanup - Dec 9',
    isVerified: false,
  },
  {
    id: '8',
    name: 'Gaming Society',
    description: 'Casual gaming sessions, esports tournaments, game development workshops, and LAN parties.',
    category: 'Technology',
    memberCount: 198,
    icon: '🎮',
    gradient: ['#EF4444', '#B91C1C'],
    nextEvent: 'Esports Tournament - Dec 15',
    isVerified: true,
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'apps-outline' },
  { id: 'Technology', label: 'Tech', icon: 'code-slash-outline' },
  { id: 'Arts', label: 'Arts', icon: 'color-palette-outline' },
  { id: 'Sports', label: 'Sports', icon: 'football-outline' },
  { id: 'Academic', label: 'Academic', icon: 'school-outline' },
  { id: 'Business', label: 'Business', icon: 'briefcase-outline' },
  { id: 'Social', label: 'Social', icon: 'people-outline' },
];

export default function ClubsScreen() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [joinedClubs, setJoinedClubs] = useState(['1', '4']); // Demo: already joined some clubs
  const [refreshing, setRefreshing] = useState(false);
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

  const filteredClubs = CLUBS.filter(club => {
    const matchesCategory = activeCategory === 'all' || club.category === activeCategory;
    const matchesSearch = club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         club.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const myClubs = filteredClubs.filter(c => joinedClubs.includes(c.id));
  const exploreClubs = filteredClubs.filter(c => !joinedClubs.includes(c.id));

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const toggleJoin = (clubId) => {
    setJoinedClubs(prev =>
      prev.includes(clubId) ? prev.filter(id => id !== clubId) : [...prev, clubId]
    );
  };

  // Category Filter Button
  const CategoryButton = ({ category }) => {
    const isActive = activeCategory === category.id;
    return (
      <TouchableOpacity
        onPress={() => setActiveCategory(category.id)}
        className="mr-2"
        style={{
          backgroundColor: isActive ? '#0D9488' : '#FFFFFF',
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 25,
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: isActive ? 0 : 1,
          borderColor: '#E5E7EB',
          elevation: isActive ? 4 : 1,
          shadowColor: isActive ? '#0D9488' : '#000',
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
            marginLeft: 5,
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

  // Club Card Component
  const ClubCard = ({ club, isJoined }) => {
    return (
      <View
        className="bg-white rounded-3xl mb-4 overflow-hidden"
        style={{
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        }}
      >
        {/* Header with gradient and icon */}
        <LinearGradient
          colors={club.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-5 pt-5 pb-12"
        >
          <View className="flex-row items-start justify-between">
            <View
              className="w-14 h-14 rounded-2xl bg-white/20 items-center justify-center"
            >
              <Text className="text-3xl">{club.icon}</Text>
            </View>
            {club.isVerified && (
              <View className="flex-row items-center bg-white/20 px-2.5 py-1 rounded-full">
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                <Text className="text-white text-xs font-semibold ml-1">Verified</Text>
              </View>
            )}
          </View>
        </LinearGradient>

        {/* Content Section */}
        <View className="px-5 pt-4 pb-5 -mt-6">
          {/* White card overlay */}
          <View className="bg-white rounded-2xl p-4 -mt-4" style={{ elevation: 2 }}>
            {/* Category & Members */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="bg-gray-100 px-3 py-1 rounded-full">
                <Text className="text-xs font-semibold text-gray-600">{club.category}</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="people" size={16} color="#0D9488" />
                <Text className="text-teal-600 font-bold ml-1">{club.memberCount}</Text>
                <Text className="text-gray-400 ml-1">members</Text>
              </View>
            </View>

            {/* Club Name */}
            <Text className="text-xl font-bold text-gray-900 mb-2">{club.name}</Text>

            {/* Description */}
            <Text className="text-gray-500 text-sm leading-5 mb-4" numberOfLines={2}>
              {club.description}
            </Text>

            {/* Next Event */}
            {club.nextEvent && (
              <View className="flex-row items-center bg-teal-50 rounded-xl px-3 py-2.5 mb-4">
                <View className="w-8 h-8 rounded-full bg-teal-100 items-center justify-center">
                  <Ionicons name="calendar-outline" size={16} color="#0D9488" />
                </View>
                <View className="ml-2.5 flex-1">
                  <Text className="text-xs text-teal-600 font-medium">Next Event</Text>
                  <Text className="text-sm text-gray-800 font-semibold">{club.nextEvent}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#0D9488" />
              </View>
            )}

            {/* Join/Leave Button */}
            <TouchableOpacity
              onPress={() => toggleJoin(club.id)}
              style={{
                backgroundColor: isJoined ? '#F3F4F6' : '#0D9488',
                borderRadius: 16,
                paddingVertical: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons
                name={isJoined ? 'checkmark-circle' : 'add-circle'}
                size={20}
                color={isJoined ? '#6B7280' : '#FFFFFF'}
              />
              <Text
                style={{
                  marginLeft: 6,
                  fontWeight: '700',
                  fontSize: 15,
                  color: isJoined ? '#6B7280' : '#FFFFFF',
                }}
              >
                {isJoined ? 'Joined' : 'Join Club'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // Section Header Component
  const SectionHeader = ({ title, count, icon }) => (
    <View className="flex-row items-center px-5 mb-4 mt-6">
      <View className="w-10 h-10 rounded-xl bg-teal-50 items-center justify-center">
        <Ionicons name={icon} size={20} color="#0D9488" />
      </View>
      <View className="ml-3 flex-1">
        <Text className="text-lg font-bold text-gray-900 uppercase tracking-wide">{title}</Text>
        <Text className="text-gray-400 text-sm">{count} clubs</Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#0D9488', '#0F766E']}
        className="pt-14 pb-5 px-5"
      >
        <View className="flex-row items-center justify-between mb-4">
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
            <Text className="text-white text-xl font-bold">Campus Clubs</Text>
            <Text className="text-teal-100 text-xs">Discover and join communities</Text>
          </View>
          
          <TouchableOpacity
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          className="flex-row items-center bg-white rounded-2xl px-4"
          style={{ elevation: 4 }}
        >
          <Ionicons name="search-outline" size={20} color="#9CA3AF" />
          <TextInput
            className="flex-1 py-3.5 px-3 text-base text-gray-800"
            placeholder="Search clubs..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9CA3AF" />
            </TouchableOpacity>
          )}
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

      {/* Clubs List */}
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
        {/* My Clubs Section */}
        {myClubs.length > 0 && activeCategory === 'all' && (
          <>
            <SectionHeader title="My Clubs" count={myClubs.length} icon="heart" />
            <View className="px-4">
              {myClubs.map(club => (
                <ClubCard key={club.id} club={club} isJoined={true} />
              ))}
            </View>
          </>
        )}

        {/* Explore Section */}
        {exploreClubs.length > 0 && (
          <>
            <SectionHeader
              title={myClubs.length > 0 && activeCategory === 'all' ? 'Explore More' : 'All Clubs'}
              count={exploreClubs.length}
              icon="compass"
            />
            <View className="px-4">
              {exploreClubs.map(club => (
                <ClubCard key={club.id} club={club} isJoined={false} />
              ))}
            </View>
          </>
        )}

        {/* Empty State */}
        {filteredClubs.length === 0 && (
          <View className="py-16 items-center">
            <View className="w-24 h-24 rounded-full bg-gray-100 items-center justify-center mb-4">
              <Ionicons name="search-outline" size={40} color="#9CA3AF" />
            </View>
            <Text className="text-xl font-bold text-gray-700">No Clubs Found</Text>
            <Text className="text-gray-400 text-center mt-2 px-8">
              {searchQuery
                ? 'Try a different search term'
                : 'No clubs available in this category'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
