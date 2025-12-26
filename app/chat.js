import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { auth, db } from '../config/firebase';
import { encryptChatMessage, decryptChatMessage } from '../utils/encryption';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  Timestamp,
  doc,
  updateDoc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

export default function ChatScreen() {
  const { oderId, chatName, chatAvatar } = useLocalSearchParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherUserData, setOtherUserData] = useState(null);
  const flatListRef = useRef(null);
  const currentUser = auth.currentUser;
  const isTyping = useRef(false);

  // Generate consistent chat ID
  const getChatId = () => {
    const ids = [currentUser?.uid, oderId].sort();
    return `${ids[0]}_${ids[1]}`;
  };

  useEffect(() => {
    if (!currentUser || !oderId) return;
    
    let isMounted = true;

    const chatId = getChatId();

    // Fetch other user data
    const fetchOtherUser = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', oderId));
        if (userDoc.exists() && isMounted) {
          setOtherUserData(userDoc.data());
        }
      } catch (err) {
        console.log('Error fetching user:', err);
      }
    };
    fetchOtherUser();

    // Create chat document if it doesn't exist
    const initializeChat = async () => {
      try {
        const chatRef = doc(db, 'chats', chatId);
        const chatDoc = await getDoc(chatRef);
        
        if (!chatDoc.exists()) {
          await setDoc(chatRef, {
            participants: [currentUser.uid, oderId],
            createdAt: serverTimestamp(),
            lastMessage: '',
            lastMessageTime: serverTimestamp(),
          });
        }
      } catch (err) {
        console.log('Error initializing chat:', err);
      }
    };
    initializeChat();

    // Listen for messages
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!isMounted) return;
      
      const messagesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      
      setMessages(messagesList);
      setLoading(false);
      
      // Only scroll when not typing
      if (!isTyping.current && messagesList.length > 0) {
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 150);
      }
    }, (error) => {
      console.log('Messages listener error:', error);
      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [currentUser, oderId]);

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);
    isTyping.current = false; // Reset typing flag

    const chatId = getChatId();

    try {
      // Encrypt message before sending (end-to-end encryption)
      const encryptedText = await encryptChatMessage(messageText, currentUser.uid, oderId);

      // Add message to subcollection
      const messagesRef = collection(db, 'chats', chatId, 'messages');
      await addDoc(messagesRef, {
        text: encryptedText, // Store encrypted message
        senderId: currentUser.uid,
        senderName: currentUser.displayName || currentUser.email?.split('@')[0],
        createdAt: Timestamp.now(),
        read: false,
        encrypted: true, // Flag to indicate encryption
      });

      // Update chat metadata (preview uses encrypted text for security)
      const chatRef = doc(db, 'chats', chatId);
      await updateDoc(chatRef, {
        lastMessage: '🔒 Encrypted message', // Don't show actual content in preview
        lastMessageTime: serverTimestamp(),
        lastSenderId: currentUser.uid,
      });
    } catch (error) {
      console.log('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDateHeader = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const displayName = otherUserData?.fullName || otherUserData?.name || chatName || 'User';
  const displayAvatar = otherUserData?.profilePhoto || otherUserData?.photoURL || chatAvatar;

  // Render each item in the FlatList
  const renderItem = useCallback(({ item }) => {
    if (item.type === 'date') {
      return (
        <View className="items-center my-4">
          <View className="bg-gray-200 px-4 py-1.5 rounded-full">
            <Text className="text-gray-500 text-xs font-medium">{item.date}</Text>
          </View>
        </View>
      );
    }
    return (
      <MessageBubble 
        message={item} 
        isOwn={item.senderId === currentUser?.uid}
        displayName={displayName}
        displayAvatar={displayAvatar}
        currentUserId={currentUser?.uid}
        otherId={oderId}
      />
    );
  }, [displayName, displayAvatar, currentUser, oderId]);

  // Key extractor for FlatList
  const keyExtractor = useCallback((item) => item.id, []);

  // Group messages by date - memoize to prevent recalculation on every render
  const groupedMessages = useMemo(() => {
    const groups = [];
    let currentDate = null;

    messages.forEach((msg, index) => {
      const msgDate = formatDateHeader(msg.createdAt);
      if (msgDate !== currentDate) {
        currentDate = msgDate;
        groups.push({ type: 'date', date: msgDate, id: `date_${index}` });
      }
      groups.push({ type: 'message', ...msg });
    });

    return groups;
  }, [messages]);

  const MessageBubble = React.memo(({ message, isOwn, displayName, displayAvatar, currentUserId, otherId }) => {
    const [decryptedText, setDecryptedText] = useState(message.text);
    const [decrypting, setDecrypting] = useState(message.encrypted || false);

    useEffect(() => {
      let isMounted = true;
      const decrypt = async () => {
        if (message.encrypted && message.text) {
          try {
            const senderId = message.senderId;
            const receiverId = isOwn ? otherId : currentUserId;
            const decrypted = await decryptChatMessage(message.text, senderId, receiverId);
            if (isMounted) {
              setDecryptedText(decrypted);
              setDecrypting(false);
            }
          } catch (error) {
            console.log('Decryption error:', error);
            if (isMounted) {
              setDecryptedText('🔒 [Encrypted message]');
              setDecrypting(false);
            }
          }
        }
      };
      decrypt();
      return () => { isMounted = false; };
    }, [message.id]);

    return (
      <View className={`flex-row ${isOwn ? 'justify-end' : 'justify-start'} mb-2 px-4`}>
        {!isOwn && (
          displayAvatar ? (
            <Image source={{ uri: displayAvatar }} className="w-8 h-8 rounded-full mr-2 mt-1" />
          ) : (
            <LinearGradient
              colors={['#5EEAD4', '#14B8A6', '#0D9488']}
              style={{ width: 32, height: 32, borderRadius: 16, marginRight: 8, marginTop: 4, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text className="text-white font-bold text-xs">{getInitials(displayName)}</Text>
            </LinearGradient>
          )
        )}
        <View 
          className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
            isOwn 
              ? 'bg-teal-500 rounded-br-md' 
              : 'bg-white rounded-bl-md border border-gray-100'
          }`}
          style={isOwn ? {} : { elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 }}
        >
          {decrypting ? (
            <ActivityIndicator size="small" color={isOwn ? 'white' : '#0D9488'} />
          ) : (
            <>
              <Text className={`text-[15px] ${isOwn ? 'text-white' : 'text-gray-800'}`}>
                {decryptedText}
              </Text>
              <View className="flex-row items-center justify-between mt-1">
                <Text className={`text-[10px] ${isOwn ? 'text-teal-100' : 'text-gray-400'}`}>
                  {formatTime(message.createdAt)}
                </Text>
                {message.encrypted && (
                  <View className="ml-2">
                    <Ionicons name="shield-checkmark" size={10} color={isOwn ? '#99F6E4' : '#0D9488'} />
                  </View>
                )}
              </View>
            </>
          )}
        </View>
      </View>
    );
  }, (prevProps, nextProps) => {
    // Only re-render if message content or isOwn changes
    return prevProps.message.id === nextProps.message.id && 
           prevProps.isOwn === nextProps.isOwn &&
           prevProps.message.text === nextProps.message.text;
  });

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header - Fixed at top */}
      <LinearGradient
        colors={['#0D9488', '#0F766E']}
        className="pt-14 pb-4 px-4"
      >
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-white/20 items-center justify-center mr-3"
          >
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            className="flex-row items-center flex-1"
            onPress={() => router.push({
              pathname: '/view-profile',
              params: { userId: oderId, userName: displayName, userAvatar: displayAvatar || '' }
            })}
          >
            {displayAvatar ? (
              <Image source={{ uri: displayAvatar }} className="w-11 h-11 rounded-full border-2 border-white/30" />
            ) : (
              <LinearGradient
                colors={['#5EEAD4', '#99F6E4']}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' }}
              >
                <Text className="text-teal-700 font-bold text-lg">{getInitials(displayName)}</Text>
              </LinearGradient>
            )}
            <View className="ml-3">
              <Text className="text-white font-bold text-lg">{displayName}</Text>
              <View className="flex-row items-center">
                <View className="w-2 h-2 bg-green-400 rounded-full mr-1.5" />
                <Text className="text-teal-100 text-xs">Online</Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity className="w-10 h-10 rounded-full bg-white/20 items-center justify-center ml-2">
            <Ionicons name="call" size={20} color="white" />
          </TouchableOpacity>
          <TouchableOpacity className="w-10 h-10 rounded-full bg-white/20 items-center justify-center ml-2">
            <Ionicons name="videocam" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Chat Area with Keyboard Handling */}
      <KeyboardAvoidingView 
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={groupedMessages}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              <View className="w-20 h-20 rounded-full bg-teal-100 items-center justify-center mb-4">
                <Ionicons name="chatbubbles" size={40} color="#0D9488" />
              </View>
              <Text className="text-gray-500 font-medium">No messages yet</Text>
              <Text className="text-gray-400 text-sm mt-1">Say hi to start the conversation!</Text>
            </View>
          }
          keyboardShouldPersistTaps="handled"
          maintainVisibleContentPosition={{
            minIndexForVisible: 0,
          }}
        />

      {/* Input Area */}
      <View className="bg-white border-t border-gray-100 px-4 py-3" style={{ paddingBottom: Platform.OS === 'ios' ? 30 : 16 }}>
        <View className="flex-row items-end">
          <TouchableOpacity className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-2">
            <Ionicons name="add" size={24} color="#6B7280" />
          </TouchableOpacity>
          
          <View className="flex-1 flex-row items-end bg-gray-100 rounded-3xl px-4 py-1">
            <TextInput
              className="flex-1 text-gray-800 text-base py-2.5 max-h-24"
              placeholder="Type a message..."
              placeholderTextColor="#9CA3AF"
              value={newMessage}
              onChangeText={(text) => {
                setNewMessage(text);
                isTyping.current = true;
              }}
              onBlur={() => {
                isTyping.current = false;
              }}
              multiline
            />
            <TouchableOpacity className="p-2">
              <Ionicons name="happy-outline" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            className="w-11 h-11 rounded-full items-center justify-center ml-2"
            style={{ backgroundColor: newMessage.trim() ? '#0D9488' : '#E5E7EB' }}
            onPress={sendMessage}
            disabled={!newMessage.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="send" size={18} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </View>
      </KeyboardAvoidingView>
    </View>
  );
}
