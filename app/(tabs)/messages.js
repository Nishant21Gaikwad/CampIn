import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { auth, db } from '../../config/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc,
  getDoc,
  getDocs,
} from 'firebase/firestore';

export default function MessagesScreen() {
  const [conversations, setConversations] = useState([]);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const currentUser = auth.currentUser;

  // Fetch connected users
  const fetchConnectedUsers = async () => {
    if (!currentUser) return [];
    
    try {
      const connectionsRef = collection(db, 'connections');
      
      // Get connections where current user is sender (accepted)
      const sentQuery = query(
        connectionsRef, 
        where('senderId', '==', currentUser.uid),
        where('status', '==', 'accepted')
      );
      
      // Get connections where current user is receiver (accepted)
      const receivedQuery = query(
        connectionsRef,
        where('receiverId', '==', currentUser.uid),
        where('status', '==', 'accepted')
      );
      
      const [sentSnapshot, receivedSnapshot] = await Promise.all([
        getDocs(sentQuery),
        getDocs(receivedQuery)
      ]);
      
      const connectedUserIds = new Set();
      
      sentSnapshot.docs.forEach(docSnap => {
        connectedUserIds.add(docSnap.data().receiverId);
      });
      
      receivedSnapshot.docs.forEach(docSnap => {
        connectedUserIds.add(docSnap.data().senderId);
      });
      
      // Fetch user data for connected users
      const usersData = [];
      for (const userId of connectedUserIds) {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          usersData.push({ id: userId, ...userDoc.data() });
        }
      }
      
      setConnectedUsers(usersData);
      return usersData;
    } catch (error) {
      console.log('Error fetching connected users:', error);
      return [];
    }
  };

  // Listen for chats
  useFocusEffect(
    useCallback(() => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      
      let isMounted = true;

      // First fetch connected users
      fetchConnectedUsers();

      // Listen for chats where current user is a participant
      const chatsRef = collection(db, 'chats');
      const q = query(
        chatsRef,
        where('participants', 'array-contains', currentUser.uid)
      );

      const unsubscribe = onSnapshot(q, async (snapshot) => {
        if (!isMounted) return;
        
        const chatsData = [];
        
        for (const chatDoc of snapshot.docs) {
          const chatData = chatDoc.data();
          const otherUserId = chatData.participants.find(id => id !== currentUser.uid);
          
          if (otherUserId) {
            // Fetch other user's data
            try {
              const userDocRef = doc(db, 'users', otherUserId);
              const userDoc = await getDoc(userDocRef);
              
              if (userDoc.exists()) {
                const userData = userDoc.data();
                chatsData.push({
                  id: chatDoc.id,
                  oderId: otherUserId,
                  name: userData.fullName || userData.name || userData.email?.split('@')[0] || 'User',
                  avatar: userData.profilePhoto || userData.photoURL || null,
                  lastMessage: chatData.lastMessage || 'Start a conversation',
                  time: chatData.lastMessageTime,
                  unread: chatData.lastSenderId !== currentUser.uid && !chatData.lastMessageRead ? 1 : 0,
                });
              }
            } catch (err) {
              console.log('Error fetching user for chat:', err);
            }
          }
        }
        
        // Sort by lastMessageTime descending
        chatsData.sort((a, b) => {
          const timeA = a.time?.seconds || 0;
          const timeB = b.time?.seconds || 0;
          return timeB - timeA;
        });
        
        if (isMounted) {
          setConversations(chatsData);
          setLoading(false);
          setRefreshing(false);
        }
      }, (error) => {
        console.log('Chats listener error:', error);
        if (isMounted) {
          setLoading(false);
          setRefreshing(false);
        }
      });

      return () => {
        isMounted = false;
        unsubscribe();
      };
    }, [currentUser])
  );

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    const now = new Date();
    const diff = now - date;
    
    // Less than 1 minute
    if (diff < 60000) return 'Just now';
    // Less than 1 hour
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    // Less than 24 hours
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    // Less than 7 days
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d`;
    // More than 7 days
    return date.toLocaleDateString();
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchConnectedUsers();
  };

  const openChat = (conversation) => {
    router.push({
      pathname: '/chat',
      params: { 
        oderId: conversation.oderId, 
        chatName: conversation.name,
        chatAvatar: conversation.avatar || '',
      }
    });
  };

  const startNewChat = (user) => {
    router.push({
      pathname: '/chat',
      params: { 
        oderId: user.id, 
        chatName: user.fullName || user.name || 'User',
        chatAvatar: user.profilePhoto || user.photoURL || '',
      }
    });
  };

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const ConversationItem = ({ conversation, onPress }) => (
    <TouchableOpacity 
      className="flex-row items-center px-4 py-3 bg-white"
      onPress={() => onPress(conversation)}
      activeOpacity={0.7}
    >
      {/* Avatar */}
      {conversation.avatar ? (
        <Image 
          source={{ uri: conversation.avatar }} 
          className="w-14 h-14 rounded-full"
        />
      ) : (
        <LinearGradient
          colors={['#5EEAD4', '#14B8A6', '#0D9488']}
          style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text className="text-white font-bold text-xl">{getInitials(conversation.name)}</Text>
        </LinearGradient>
      )}
      
      {/* Content */}
      <View className="flex-1 ml-3">
        <View className="flex-row items-center justify-between">
          <Text className={`text-base ${conversation.unread > 0 ? 'font-bold text-gray-900' : 'font-semibold text-gray-800'}`}>
            {conversation.name}
          </Text>
          <Text className={`text-xs ${conversation.unread > 0 ? 'text-teal-500 font-semibold' : 'text-gray-400'}`}>
            {formatTime(conversation.time)}
          </Text>
        </View>
        <View className="flex-row items-center justify-between mt-0.5">
          <Text 
            className={`text-sm flex-1 mr-2 ${conversation.unread > 0 ? 'text-gray-700 font-medium' : 'text-gray-500'}`}
            numberOfLines={1}
          >
            {conversation.lastMessage}
          </Text>
          {conversation.unread > 0 && (
            <View className="bg-teal-500 rounded-full w-5 h-5 items-center justify-center">
              <Text className="text-white text-xs font-bold">{conversation.unread}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <LinearGradient
        colors={['#0D9488', '#0F766E']}
        className="pt-14 pb-4 px-4"
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-white text-2xl font-bold">Messages</Text>
          <TouchableOpacity className="w-10 h-10 rounded-full bg-white/20 items-center justify-center">
            <Ionicons name="create-outline" size={22} color="white" />
          </TouchableOpacity>
        </View>
        
        {/* Search Bar */}
        <View className="flex-row items-center bg-white/20 rounded-xl px-3 py-2.5">
          <Ionicons name="search" size={20} color="rgba(255,255,255,0.7)" />
          <TextInput 
            className="flex-1 text-white ml-2 text-base"
            placeholder="Search conversations..."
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

      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0D9488']} />
        }
      >
        {/* Online Connected Users */}
        {connectedUsers.length > 0 && (
          <View className="py-3">
            <Text className="px-4 text-gray-500 text-xs font-semibold mb-2">CONNECTED</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
              {connectedUsers.slice(0, 10).map((user, index) => (
                <TouchableOpacity 
                  key={user.id || index}
                  className="items-center mr-4"
                  onPress={() => startNewChat(user)}
                >
                  <View className="relative">
                    {user.profilePhoto || user.photoURL ? (
                      <Image 
                        source={{ uri: user.profilePhoto || user.photoURL }} 
                        className="w-14 h-14 rounded-full border-2 border-teal-500"
                      />
                    ) : (
                      <LinearGradient
                        colors={['#5EEAD4', '#14B8A6']}
                        style={{ width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#14B8A6', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Text className="text-white font-bold text-lg">
                          {getInitials(user.fullName || user.name)}
                        </Text>
                      </LinearGradient>
                    )}
                    <View className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
                  </View>
                  <Text className="text-gray-600 text-xs mt-1.5 font-medium" numberOfLines={1}>
                    {(user.fullName || user.name || 'User').split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Conversations */}
        <View className="bg-white rounded-t-3xl mt-2 flex-1 min-h-[300px]">
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100">
            <Text className="text-gray-900 font-bold text-lg">Recent Chats</Text>
            <TouchableOpacity>
              <Text className="text-teal-500 font-semibold text-sm">See All</Text>
            </TouchableOpacity>
          </View>

          {filteredConversations.length === 0 ? (
            <View className="items-center justify-center py-16">
              <View className="w-20 h-20 rounded-full bg-teal-100 items-center justify-center mb-4">
                <Ionicons name="chatbubbles-outline" size={40} color="#0D9488" />
              </View>
              <Text className="text-gray-800 font-semibold text-lg">No conversations yet</Text>
              <Text className="text-gray-500 text-sm mt-1 text-center px-8">
                Connect with people and start messaging your campus network
              </Text>
              <TouchableOpacity 
                className="mt-6 bg-teal-500 px-6 py-3 rounded-full"
                onPress={() => router.push('/(tabs)/network')}
              >
                <Text className="text-white font-semibold">Find Connections</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredConversations.map((conversation, index) => (
              <View key={conversation.id || index}>
                <ConversationItem 
                  conversation={conversation} 
                  onPress={openChat}
                />
                {index < filteredConversations.length - 1 && (
                  <View className="h-px bg-gray-100 ml-[76px]" />
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}
