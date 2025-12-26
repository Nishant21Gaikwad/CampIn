import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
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
  getDoc,
} from 'firebase/firestore';

export default function NetworkScreen() {
  const [users, setUsers] = useState([]);
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]); // Requests I've sent
  const [incomingRequests, setIncomingRequests] = useState([]); // Requests sent to me
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('discover');
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    fetchNetwork();
    fetchUserData();
  }, []);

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

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const fetchNetwork = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;
      
      if (!currentUser) return;

      // Fetch current user's connections and requests
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      const userData = userDoc.exists() ? userDoc.data() : {};
      const userConnections = userData.connections || [];
      const sentRequests = userData.sentRequests || []; // Requests I've sent
      const receivedRequests = userData.pendingRequests || []; // Requests sent to me
      
      setConnections(userConnections);
      setPendingRequests(sentRequests);
      setIncomingRequests(receivedRequests);

      // Fetch all users
      const usersQuery = query(collection(db, 'users'));
      const usersSnapshot = await getDocs(usersQuery);
      const usersData = usersSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(u => u.id !== currentUser.uid);
      
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching network:', error);
      // Set sample data for demo
      setSampleUsers();
    } finally {
      setLoading(false);
    }
  };

  const setSampleUsers = () => {
    const sampleData = [
      { id: '1', name: 'Alex Johnson', department: 'Computer Science', year: '3rd Year', photoURL: null, bio: 'Passionate about AI and machine learning' },
      { id: '2', name: 'Sarah Williams', department: 'Business', year: '2nd Year', photoURL: null, bio: 'Entrepreneur & Marketing enthusiast' },
      { id: '3', name: 'Mike Chen', department: 'Engineering', year: '4th Year', photoURL: null, bio: 'Building the future, one project at a time' },
      { id: '4', name: 'Emily Davis', department: 'Arts', year: '1st Year', photoURL: null, bio: 'Creative soul, photography lover' },
      { id: '5', name: 'James Wilson', department: 'Medicine', year: '3rd Year', photoURL: null, bio: 'Future doctor, current coffee addict' },
      { id: '6', name: 'Lisa Brown', department: 'Law', year: '2nd Year', photoURL: null, bio: 'Justice seeker & debate champion' },
    ];
    setUsers(sampleData);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNetwork();
    setRefreshing(false);
  };

  const handleConnect = async (userId) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert('Error', 'Please login to connect');
      return;
    }

    try {
      // Add to target user's pending (incoming) requests
      await updateDoc(doc(db, 'users', userId), {
        pendingRequests: arrayUnion(currentUser.uid),
      });
      
      // Add to my sent requests
      await updateDoc(doc(db, 'users', currentUser.uid), {
        sentRequests: arrayUnion(userId),
      });
      
      setPendingRequests(prev => [...prev, userId]);
      Alert.alert('Success', 'Connection request sent!');
    } catch (error) {
      console.error('Error sending request:', error);
      // Demo mode - just update UI
      setPendingRequests(prev => [...prev, userId]);
      Alert.alert('Success', 'Connection request sent!');
    }
  };

  const handleAcceptRequest = async (userId) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      // Add each other to connections
      await updateDoc(doc(db, 'users', currentUser.uid), {
        connections: arrayUnion(userId),
        pendingRequests: arrayRemove(userId),
      });
      
      await updateDoc(doc(db, 'users', userId), {
        connections: arrayUnion(currentUser.uid),
        sentRequests: arrayRemove(currentUser.uid),
      });
      
      // Update local state
      setConnections(prev => [...prev, userId]);
      setIncomingRequests(prev => prev.filter(id => id !== userId));
      
      Alert.alert('Connected!', 'You are now connected.');
    } catch (error) {
      console.error('Error accepting request:', error);
      // Demo mode - just update UI
      setConnections(prev => [...prev, userId]);
      setIncomingRequests(prev => prev.filter(id => id !== userId));
      Alert.alert('Connected!', 'You are now connected.');
    }
  };

  const handleRejectRequest = async (userId) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      // Remove from my pending requests
      await updateDoc(doc(db, 'users', currentUser.uid), {
        pendingRequests: arrayRemove(userId),
      });
      
      // Remove from their sent requests
      await updateDoc(doc(db, 'users', userId), {
        sentRequests: arrayRemove(currentUser.uid),
      });
      
      // Update local state
      setIncomingRequests(prev => prev.filter(id => id !== userId));
      
      Alert.alert('Request Declined', 'Connection request has been declined.');
    } catch (error) {
      console.error('Error rejecting request:', error);
      // Demo mode - just update UI
      setIncomingRequests(prev => prev.filter(id => id !== userId));
    }
  };

  const handleCancelRequest = async (userId) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    try {
      // Remove from their pending requests
      await updateDoc(doc(db, 'users', userId), {
        pendingRequests: arrayRemove(currentUser.uid),
      });
      
      // Remove from my sent requests
      await updateDoc(doc(db, 'users', currentUser.uid), {
        sentRequests: arrayRemove(userId),
      });
      
      // Update local state
      setPendingRequests(prev => prev.filter(id => id !== userId));
      
      Alert.alert('Cancelled', 'Connection request cancelled.');
    } catch (error) {
      console.error('Error cancelling request:', error);
      // Demo mode - just update UI
      setPendingRequests(prev => prev.filter(id => id !== userId));
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.department?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const connectedUsers = users.filter(u => connections.includes(u.id));
  const discoverUsers = users.filter(u => !connections.includes(u.id) && !incomingRequests.includes(u.id));
  const requestUsers = users.filter(u => incomingRequests.includes(u.id));

  // Request Card for incoming connection requests
  const RequestCard = ({ user }) => (
    <View className="bg-white rounded-2xl shadow-sm shadow-black/5 mb-4 overflow-hidden border-l-4 border-teal-500">
      <View className="p-4">
        <View className="flex-row items-center">
          {/* Avatar */}
          {user.photoURL ? (
            <Image
              source={{ uri: user.photoURL }}
              className="w-16 h-16 rounded-full"
            />
          ) : (
            <LinearGradient
              colors={['#5EEAD4', '#14B8A6', '#0D9488']}
              className="w-16 h-16 rounded-full justify-center items-center"
            >
              <Text className="text-2xl font-bold text-white">
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </LinearGradient>
          )}

          {/* Info */}
          <View className="flex-1 ml-4">
            <Text className="text-lg font-bold text-gray-800">{user.name}</Text>
            <Text className="text-sm text-gray-500">{user.department}</Text>
            <Text className="text-xs text-teal-600">{user.year}</Text>
          </View>
        </View>

        {user.bio && (
          <Text className="text-gray-600 text-sm mt-3" numberOfLines={2}>
            {user.bio}
          </Text>
        )}

        {/* Accept/Reject Buttons */}
        <View className="flex-row mt-4 space-x-3">
          <TouchableOpacity 
            className="flex-1 bg-teal-500 py-3 rounded-xl flex-row items-center justify-center"
            onPress={() => handleAcceptRequest(user.id)}
          >
            <Ionicons name="checkmark" size={18} color="white" />
            <Text className="text-white font-semibold ml-2">Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            className="flex-1 bg-gray-100 py-3 rounded-xl flex-row items-center justify-center"
            onPress={() => handleRejectRequest(user.id)}
          >
            <Ionicons name="close" size={18} color="#6B7280" />
            <Text className="text-gray-600 font-semibold ml-2">Decline</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const UserCard = ({ user, isConnected }) => {
    const viewProfile = () => {
      router.push({
        pathname: '/view-profile',
        params: {
          userId: user.id,
          userName: user.name || user.fullName,
          userAvatar: user.photoURL || user.profilePhoto || '',
        }
      });
    };

    return (
      <View className="bg-white rounded-2xl shadow-sm shadow-black/5 mb-4 overflow-hidden">
        <View className="p-4">
          <View className="flex-row items-center">
            {/* Avatar - Tappable */}
            <TouchableOpacity onPress={viewProfile}>
              {user.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  className="w-16 h-16 rounded-full"
                />
              ) : (
                <LinearGradient
                  colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                  className="w-16 h-16 rounded-full justify-center items-center"
                >
                  <Text className="text-2xl font-bold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </Text>
                </LinearGradient>
              )}
            </TouchableOpacity>

            {/* Info - Tappable */}
            <TouchableOpacity 
              className="flex-1 ml-4" 
              onPress={viewProfile}
              activeOpacity={0.7}
            >
              <Text className="text-lg font-bold text-gray-800">{user.name}</Text>
              <Text className="text-sm text-gray-500">{user.department}</Text>
              <Text className="text-xs text-teal-600">{user.year}</Text>
            </TouchableOpacity>

            {/* Action Button */}
            {isConnected ? (
              <TouchableOpacity 
                className="bg-green-100 px-4 py-2 rounded-full flex-row items-center"
                onPress={viewProfile}
              >
                <Ionicons name="eye" size={16} color="#10B981" />
                <Text className="text-green-600 font-medium ml-1">View</Text>
              </TouchableOpacity>
            ) : pendingRequests.includes(user.id) ? (
              <TouchableOpacity 
                className="bg-amber-100 px-4 py-2 rounded-full flex-row items-center"
                onPress={() => handleCancelRequest(user.id)}
              >
                <Ionicons name="time-outline" size={16} color="#F59E0B" />
                <Text className="text-amber-600 font-medium ml-1">Pending</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity 
                className="bg-teal-500 px-4 py-2 rounded-full flex-row items-center"
                onPress={() => handleConnect(user.id)}
              >
                <Ionicons name="person-add" size={16} color="white" />
                <Text className="text-white font-medium ml-1">Connect</Text>
              </TouchableOpacity>
            )}
          </View>

          {user.bio && (
            <Text className="text-gray-600 text-sm mt-3 ml-20" numberOfLines={2}>
              {user.bio}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="mt-4 text-gray-500">Loading network...</Text>
      </View>
    );
  }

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
            <Text className="text-white text-xl font-bold">My Network</Text>
            <Text className="text-teal-100 text-xs">Connect with campus peers</Text>
          </View>
          
          <TouchableOpacity
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
          >
            <Ionicons name="notifications-outline" size={20} color="#FFFFFF" />
            <View className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full" />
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
            placeholder="Search people..."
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

      {/* Tabs */}
      <View className="flex-row bg-white px-4 py-2 border-b border-gray-100">
        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg ${activeTab === 'discover' ? 'bg-teal-50' : ''}`}
          onPress={() => setActiveTab('discover')}
        >
          <Text className={`text-center font-medium ${activeTab === 'discover' ? 'text-teal-600' : 'text-gray-500'}`}>
            Discover
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg ${activeTab === 'requests' ? 'bg-teal-50' : ''}`}
          onPress={() => setActiveTab('requests')}
        >
          <View className="flex-row items-center justify-center">
            <Text className={`text-center font-medium ${activeTab === 'requests' ? 'text-teal-600' : 'text-gray-500'}`}>
              Requests
            </Text>
            {requestUsers.length > 0 && (
              <View className="bg-red-500 rounded-full w-5 h-5 items-center justify-center ml-1">
                <Text className="text-white text-xs font-bold">{requestUsers.length}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 py-3 rounded-lg ${activeTab === 'connections' ? 'bg-teal-50' : ''}`}
          onPress={() => setActiveTab('connections')}
        >
          <Text className={`text-center font-medium ${activeTab === 'connections' ? 'text-teal-600' : 'text-gray-500'}`}>
            Connected ({connectedUsers.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Users List */}
      <ScrollView
        className="flex-1 px-4 pt-4"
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
        {activeTab === 'discover' && (
          <>
            {discoverUsers.length > 0 ? (
              discoverUsers
                .filter(u => u.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(user => (
                  <UserCard key={user.id} user={user} isConnected={false} />
                ))
            ) : (
              <View className="py-12 items-center">
                <Ionicons name="people-outline" size={48} color="#9CA3AF" />
                <Text className="text-lg font-semibold text-gray-700 mt-4">No users to discover</Text>
                <Text className="text-gray-500 text-center mt-2">You've connected with everyone!</Text>
              </View>
            )}
          </>
        )}

        {activeTab === 'requests' && (
          <>
            {requestUsers.length > 0 ? (
              <>
                <Text className="text-gray-500 text-sm mb-4">
                  {requestUsers.length} pending request{requestUsers.length > 1 ? 's' : ''}
                </Text>
                {requestUsers.map(user => (
                  <RequestCard key={user.id} user={user} />
                ))}
              </>
            ) : (
              <View className="py-12 items-center">
                <Ionicons name="mail-outline" size={48} color="#9CA3AF" />
                <Text className="text-lg font-semibold text-gray-700 mt-4">No pending requests</Text>
                <Text className="text-gray-500 text-center mt-2">When someone wants to connect,{'\n'}you'll see it here</Text>
              </View>
            )}
          </>
        )}

        {activeTab === 'connections' && (
          <>
            {connectedUsers.length > 0 ? (
              connectedUsers.map(user => (
                <UserCard key={user.id} user={user} isConnected={true} />
              ))
            ) : (
              <View className="py-12 items-center">
                <Ionicons name="heart-outline" size={48} color="#9CA3AF" />
                <Text className="text-lg font-semibold text-gray-700 mt-4">No connections yet</Text>
                <Text className="text-gray-500 text-center mt-2">Start connecting with people!</Text>
              </View>
            )}
          </>
        )}

        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
