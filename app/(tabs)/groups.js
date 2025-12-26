import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { 
  collection, 
  query, 
  getDocs, 
  doc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  where,
  orderBy,
} from 'firebase/firestore';

export default function GroupsScreen() {
  const [groups, setGroups] = useState([]);
  const [filteredGroups, setFilteredGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userGroups, setUserGroups] = useState([]);

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    filterGroups();
  }, [groups, activeFilter, searchQuery]);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      
      // Fetch all groups
      const groupsQuery = query(
        collection(db, 'groups'),
        orderBy('memberCount', 'desc')
      );
      const groupsSnapshot = await getDocs(groupsQuery);
      const groupsData = groupsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      
      setGroups(groupsData);

      // Get user's joined groups
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userJoinedGroups = groupsData
          .filter(g => g.members?.includes(currentUser.uid))
          .map(g => g.id);
        setUserGroups(userJoinedGroups);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      // Set sample data for demo
      setSampleGroups();
    } finally {
      setLoading(false);
    }
  };

  const setSampleGroups = () => {
    const sampleData = [
      {
        id: '1',
        name: 'Computer Science Club',
        description: 'For CS enthusiasts to discuss tech, coding, and career opportunities.',
        type: 'club',
        coverImage: null,
        memberCount: 234,
        members: [],
        category: 'Technology',
      },
      {
        id: '2',
        name: 'Photography Society',
        description: 'Capture moments, share tips, and explore the art of photography.',
        type: 'club',
        coverImage: null,
        memberCount: 156,
        members: [],
        category: 'Arts',
      },
      {
        id: '3',
        name: 'Department of Engineering',
        description: 'Official group for all engineering students.',
        type: 'department',
        coverImage: null,
        memberCount: 512,
        members: [],
        category: 'Academic',
      },
      {
        id: '4',
        name: 'Business School',
        description: 'Connect with fellow business students and entrepreneurs.',
        type: 'department',
        coverImage: null,
        memberCount: 389,
        members: [],
        category: 'Academic',
      },
      {
        id: '5',
        name: 'Music & Arts Club',
        description: 'Express yourself through music, painting, and performing arts.',
        type: 'club',
        coverImage: null,
        memberCount: 178,
        members: [],
        category: 'Arts',
      },
      {
        id: '6',
        name: 'Sports & Fitness',
        description: 'Stay active! Join us for sports events and fitness activities.',
        type: 'club',
        coverImage: null,
        memberCount: 423,
        members: [],
        category: 'Sports',
      },
    ];
    setGroups(sampleData);
  };

  const filterGroups = () => {
    let filtered = [...groups];

    // Apply type filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(g => g.type === activeFilter);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        g => g.name.toLowerCase().includes(query) || 
             g.description?.toLowerCase().includes(query)
      );
    }

    setFilteredGroups(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  };

  const handleJoinLeave = async (groupId, isJoined) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Error', 'Please login to join groups');
      return;
    }

    try {
      const groupRef = doc(db, 'groups', groupId);
      
      if (isJoined) {
        // Leave group
        await updateDoc(groupRef, {
          members: arrayRemove(currentUser.uid),
          memberCount: groups.find(g => g.id === groupId)?.memberCount - 1 || 0,
        });
        setUserGroups(prev => prev.filter(id => id !== groupId));
      } else {
        // Join group
        await updateDoc(groupRef, {
          members: arrayUnion(currentUser.uid),
          memberCount: (groups.find(g => g.id === groupId)?.memberCount || 0) + 1,
        });
        setUserGroups(prev => [...prev, groupId]);
      }

      // Update local state
      setGroups(prev => prev.map(g => {
        if (g.id === groupId) {
          return {
            ...g,
            memberCount: isJoined ? g.memberCount - 1 : g.memberCount + 1,
          };
        }
        return g;
      }));
    } catch (error) {
      console.error('Error updating group:', error);
      // For demo, just update UI
      if (isJoined) {
        setUserGroups(prev => prev.filter(id => id !== groupId));
      } else {
        setUserGroups(prev => [...prev, groupId]);
      }
    }
  };

  const FilterButton = ({ label, value }) => (
    <TouchableOpacity
      className={`px-5 py-2.5 rounded-full mr-2 ${
        activeFilter === value ? 'bg-teal-500' : 'bg-white border border-gray-200'
      }`}
      onPress={() => setActiveFilter(value)}
    >
      <Text className={`font-medium ${
        activeFilter === value ? 'text-white' : 'text-gray-600'
      }`}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const GroupCard = ({ group }) => {
    const isJoined = userGroups.includes(group.id);
    const typeColors = {
      club: { bg: 'bg-purple-100', text: 'text-purple-600', icon: 'people' },
      department: { bg: 'bg-blue-100', text: 'text-blue-600', icon: 'school' },
    };
    const colors = typeColors[group.type] || typeColors.club;

    return (
      <TouchableOpacity
        className="bg-white rounded-2xl shadow-sm shadow-black/5 mb-4 overflow-hidden"
        activeOpacity={0.8}
        onPress={() => router.push(`/group/${group.id}`)}
      >
        {/* Cover Image or Gradient */}
        {group.coverImage ? (
          <Image
            source={{ uri: group.coverImage }}
            className="w-full h-28"
            resizeMode="cover"
          />
        ) : (
          <LinearGradient
            colors={group.type === 'club' 
              ? ['#A78BFA', '#8B5CF6', '#7C3AED']
              : ['#60A5FA', '#3B82F6', '#2563EB']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-full h-28 justify-center items-center"
          >
            <Ionicons 
              name={colors.icon} 
              size={40} 
              color="rgba(255,255,255,0.4)" 
            />
          </LinearGradient>
        )}

        <View className="p-4">
          {/* Type Badge */}
          <View className={`self-start px-3 py-1 rounded-full ${colors.bg} mb-2`}>
            <Text className={`text-xs font-medium capitalize ${colors.text}`}>
              {group.type}
            </Text>
          </View>

          {/* Name & Description */}
          <Text className="text-lg font-bold text-gray-800 mb-1">
            {group.name}
          </Text>
          <Text className="text-gray-500 text-sm mb-3" numberOfLines={2}>
            {group.description}
          </Text>

          {/* Footer */}
          <View className="flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="people-outline" size={16} color="#6B7280" />
              <Text className="text-gray-500 text-sm ml-1.5">
                {group.memberCount} members
              </Text>
            </View>

            <TouchableOpacity
              className={`px-5 py-2 rounded-full ${
                isJoined ? 'bg-gray-100' : 'bg-teal-500'
              }`}
              onPress={() => handleJoinLeave(group.id, isJoined)}
            >
              <Text className={`font-medium ${
                isJoined ? 'text-gray-600' : 'text-white'
              }`}>
                {isJoined ? 'Joined' : 'Join'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="mt-4 text-gray-500">Loading groups...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#0D9488', '#0F766E', '#115E59']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="pt-14 pb-6 px-5"
      >
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-2xl font-bold text-white">Groups</Text>
          <TouchableOpacity 
            className="w-10 h-10 rounded-full bg-white/20 justify-center items-center"
            onPress={() => router.push('/create-group')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-white/20 rounded-xl px-4 py-3">
          <Ionicons name="search" size={20} color="rgba(255,255,255,0.7)" />
          <TextInput
            className="flex-1 ml-3 text-white text-base"
            placeholder="Search groups..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* Filter Buttons */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        className="py-4 px-4"
        contentContainerStyle={{ paddingRight: 16 }}
      >
        <FilterButton label="All" value="all" />
        <FilterButton label="Clubs" value="club" />
        <FilterButton label="Departments" value="department" />
      </ScrollView>

      {/* Groups List */}
      <ScrollView
        className="flex-1 px-4"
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
        {/* Joined Groups Section */}
        {userGroups.length > 0 && activeFilter === 'all' && (
          <>
            <Text className="text-lg font-bold text-gray-800 mb-3">
              Your Groups
            </Text>
            {filteredGroups
              .filter(g => userGroups.includes(g.id))
              .map(group => (
                <GroupCard key={group.id} group={group} />
              ))}
            
            <Text className="text-lg font-bold text-gray-800 mt-4 mb-3">
              Discover Groups
            </Text>
          </>
        )}

        {/* All/Filtered Groups */}
        {filteredGroups
          .filter(g => activeFilter !== 'all' || !userGroups.includes(g.id))
          .map(group => (
            <GroupCard key={group.id} group={group} />
          ))}

        {filteredGroups.length === 0 && (
          <View className="py-12 items-center">
            <View className="w-20 h-20 rounded-full bg-gray-100 justify-center items-center mb-4">
              <Ionicons name="people-outline" size={32} color="#9CA3AF" />
            </View>
            <Text className="text-lg font-semibold text-gray-700">
              No Groups Found
            </Text>
            <Text className="text-gray-500 text-center mt-2">
              {searchQuery 
                ? 'Try a different search term'
                : 'Be the first to create a group!'}
            </Text>
          </View>
        )}

        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
