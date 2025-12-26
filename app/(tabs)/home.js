import { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  TextInput,
  Share,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, query, orderBy, limit, getDocs, onSnapshot, updateDoc, arrayUnion, arrayRemove, Timestamp, where } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Sample posts data with rich content
const SAMPLE_POSTS = [
  {
    id: '1',
    content: 'Just finished my final project presentation! 🎉 Huge thanks to my amazing team for all the late nights and hard work. We built an AI-powered campus navigation app that helps new students find their way around. So proud of what we accomplished together!',
    userId: 'user1',
    userName: 'Sarah Mitchell',
    userTitle: 'Computer Science • 3rd Year',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    createdAt: { seconds: Date.now() / 1000 - 1800 },
    likes: ['user2', 'user3', 'user4', 'user5', 'user6'],
    comments: [
      { id: 'c1', user: 'Alex Chen', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', text: 'Congratulations! Your presentation was amazing! 🎊', time: '25m ago' },
      { id: 'c2', user: 'Jordan Lee', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100', text: 'The navigation feature is so innovative!', time: '20m ago' },
    ],
    images: ['https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600'],
    topic: 'academic',
    mood: { emoji: '🏆', label: 'Proud' },
    isVerified: true,
  },
  {
    id: '2',
    content: '📚 Study tip: The library\'s 3rd floor has the quietest study pods. Perfect for exam prep! Also discovered they have free coffee after 8 PM during finals week. You\'re welcome! ☕',
    userId: 'user2',
    userName: 'Marcus Chen',
    userTitle: 'Library Ambassador',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    createdAt: { seconds: Date.now() / 1000 - 7200 },
    likes: ['user1', 'user3', 'user7', 'user8'],
    comments: [
      { id: 'c3', user: 'Emma Wilson', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100', text: 'This is a lifesaver! Thanks for sharing! 📖', time: '1h ago' },
    ],
    images: [],
    topic: 'help',
    isVerified: false,
  },
  {
    id: '3',
    content: 'What an incredible turnout at the Annual Sports Meet! 🏆 Our basketball team took home the championship after an intense final. The energy in the stadium was absolutely electric! Next up: Inter-University Championships!',
    userId: 'user3',
    userName: 'Jordan Williams',
    userTitle: 'Sports Committee Head',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    createdAt: { seconds: Date.now() / 1000 - 18000 },
    likes: ['user1', 'user2', 'user4', 'user5', 'user6', 'user7', 'user8', 'user9'],
    comments: [
      { id: 'c4', user: 'Mike Thompson', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100', text: 'Go team! 🏀 Best game ever!', time: '4h ago' },
      { id: 'c5', user: 'Lisa Park', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100', text: 'The atmosphere was incredible!', time: '3h ago' },
      { id: 'c6', user: 'Tom Anderson', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100', text: 'Champions! 🎉', time: '2h ago' },
    ],
    images: ['https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600'],
    topic: 'sports',
    mood: { emoji: '🎉', label: 'Excited' },
    isVerified: true,
  },
  {
    id: '4',
    content: 'Excited to announce that I\'ll be interning at Google this summer! 🚀 Can\'t thank my professors and the career center enough for all their guidance. Dreams do come true with hard work and persistence!',
    userId: 'user4',
    userName: 'Emily Rodriguez',
    userTitle: 'Software Engineering • 4th Year',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    createdAt: { seconds: Date.now() / 1000 - 43200 },
    likes: ['user1', 'user2', 'user3', 'user5', 'user6', 'user7', 'user8', 'user9', 'user10', 'user11', 'user12'],
    comments: [
      { id: 'c7', user: 'Prof. Smith', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100', text: 'Well deserved! You worked so hard for this! 👏', time: '10h ago' },
      { id: 'c8', user: 'Career Center', avatar: null, text: 'So proud of you! Congratulations! 🎊', time: '9h ago' },
    ],
    images: [],
    topic: 'academic',
    mood: { emoji: '🙏', label: 'Grateful' },
    isVerified: false,
  },
  {
    id: '5',
    content: 'The new campus cafeteria menu is actually amazing! 🍜 Tried the vegan Buddha bowl today and it was chef\'s kiss. Finally healthy options that actually taste good! Props to the food services team.',
    userId: 'user5',
    userName: 'Aisha Patel',
    userTitle: 'Nutrition Club • President',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    createdAt: { seconds: Date.now() / 1000 - 86400 },
    likes: ['user1', 'user3', 'user6'],
    comments: [],
    images: ['https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600'],
    topic: 'general',
    mood: { emoji: '😊', label: 'Happy' },
    isVerified: true,
  },
];

// Quick action stories/highlights with content
const STORIES = [
  { 
    id: '1', 
    name: 'Campus Fest', 
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800',
    hasNew: true, 
    views: '2.3k',
    content: '🎉 Campus Festival 2024 is here! Join us for amazing performances, food stalls, and games. December 25-27 at the Main Ground!',
    postedBy: 'Student Council',
    time: '2h ago'
  },
  { 
    id: '2', 
    name: 'Library', 
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=800',
    hasNew: true, 
    views: '1.8k',
    content: '📚 Extended library hours during finals week! Open 24/7 from Dec 20-30. Free coffee available after 10 PM.',
    postedBy: 'Library Services',
    time: '4h ago'
  },
  { 
    id: '3', 
    name: 'Sports Day', 
    image: 'https://images.unsplash.com/photo-1461896836934-afa09e7fde8d?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1461896836934-afa09e7fde8d?w=800',
    hasNew: true, 
    views: '956',
    content: '🏆 Annual Sports Meet Results! Basketball: Team Alpha wins! Football: Team Sigma champions! Swimming: New records set!',
    postedBy: 'Sports Committee',
    time: '6h ago'
  },
  { 
    id: '4', 
    name: 'Tech Club', 
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
    hasNew: true, 
    views: '1.2k',
    content: '💻 Workshop Alert! Learn React Native & Build Your First App. This Saturday 2 PM at Tech Lab. Register now - Limited seats!',
    postedBy: 'Tech Club',
    time: '8h ago'
  },
  { 
    id: '5', 
    name: 'Art Show', 
    image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    hasNew: false, 
    views: '678',
    content: '🎨 Student Art Exhibition! Featuring 50+ artworks from talented students. Gallery Hall, Dec 22-24. Don\'t miss it!',
    postedBy: 'Art Society',
    time: '1d ago'
  },
  { 
    id: '6', 
    name: 'Hackathon', 
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800',
    hasNew: true, 
    views: '3.1k',
    content: '🚀 24-Hour Hackathon coming up! Theme: Sustainable Campus. Prizes worth $5000. Form your teams now!',
    postedBy: 'Innovation Hub',
    time: '3h ago'
  },
  { 
    id: '7', 
    name: 'Music Fest', 
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
    hasNew: true, 
    views: '2.8k',
    content: '🎵 Live Music Night! Featuring campus bands and special guest DJ. Open air amphitheater, 7 PM tonight!',
    postedBy: 'Music Club',
    time: '5h ago'
  },
  { 
    id: '8', 
    name: 'Debate Club', 
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800',
    hasNew: false, 
    views: '445',
    content: '🎤 Inter-college Debate Competition results! Our team secured 2nd place. Congrats to all participants!',
    postedBy: 'Debate Society',
    time: '2d ago'
  },
  { 
    id: '9', 
    name: 'Cafeteria', 
    image: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=800',
    hasNew: true, 
    views: '1.5k',
    content: '🍕 New menu items available! Try our special holiday combo - Pizza + Drink + Dessert for just $8!',
    postedBy: 'Campus Cafeteria',
    time: '1h ago'
  },
  { 
    id: '10', 
    name: 'Gym', 
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=150', 
    fullImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
    hasNew: false, 
    views: '892',
    content: '💪 Fitness Challenge Week! Join our 7-day workout challenge and win exciting prizes. Starts Monday!',
    postedBy: 'Fitness Center',
    time: '12h ago'
  },
];

// Comments Modal Component - OUTSIDE main component to prevent keyboard dismissal
const CommentsModal = ({ 
  visible, 
  onClose, 
  selectedPost, 
  newComment, 
  onCommentChange, 
  userAvatar,
  getInitials,
  userName,
  onSubmitComment,
  isSubmitting
}) => {
  const formatCommentTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    if (typeof timestamp === 'string') return timestamp;
    
    const seconds = timestamp.seconds || timestamp / 1000;
    const date = new Date(seconds * 1000);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={0}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl" style={{ maxHeight: '85%' }}>
            {/* Modal Header - Sleek design */}
            <View className="items-center pt-3 pb-2">
              <View className="w-10 h-1 bg-gray-300 rounded-full" />
            </View>
            <View className="flex-row items-center justify-between px-5 pb-3 border-b border-gray-100">
              <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-full bg-teal-100 items-center justify-center mr-2">
                  <Ionicons name="chatbubbles" size={16} color="#0D9488" />
                </View>
                <Text className="text-lg font-bold text-gray-900">
                  Comments
                </Text>
                <View className="bg-teal-500 px-2 py-0.5 rounded-full ml-2">
                  <Text className="text-white text-xs font-bold">{selectedPost?.comments?.length || 0}</Text>
                </View>
              </View>
              <TouchableOpacity 
                onPress={onClose}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              >
                <Ionicons name="close" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Comments List */}
            <ScrollView 
              className="px-4 py-3" 
              style={{ maxHeight: 350 }}
              keyboardShouldPersistTaps="always"
              keyboardDismissMode="none"
              showsVerticalScrollIndicator={false}
            >
            {selectedPost?.comments?.length > 0 ? (
              [...selectedPost.comments].reverse().map((comment, index) => (
                <View key={comment.id || index} className="flex-row mb-4">
                  {comment.avatar ? (
                    <Image
                      source={{ uri: comment.avatar }}
                      className="w-9 h-9 rounded-full"
                    />
                  ) : (
                    <LinearGradient
                      colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                      style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text className="text-white font-bold text-sm">{comment.user?.charAt(0) || comment.userName?.charAt(0) || '?'}</Text>
                    </LinearGradient>
                  )}
                  <View className="flex-1 ml-2.5">
                    <View className="bg-gray-50 rounded-2xl px-3.5 py-2.5 border border-gray-100">
                      <View className="flex-row items-center justify-between">
                        <Text className="font-semibold text-gray-900 text-sm">{comment.user || comment.userName}</Text>
                        <Text className="text-gray-400 text-[10px]">{formatCommentTime(comment.time || comment.createdAt)}</Text>
                      </View>
                      <Text className="text-gray-700 mt-1 text-[13px] leading-5">{comment.text}</Text>
                    </View>
                    <View className="flex-row items-center mt-1.5 ml-1">
                      <TouchableOpacity className="flex-row items-center mr-4">
                        <Ionicons name="thumbs-up-outline" size={14} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs ml-1">Like</Text>
                      </TouchableOpacity>
                      <TouchableOpacity className="flex-row items-center">
                        <Ionicons name="arrow-undo-outline" size={14} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs ml-1">Reply</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className="py-10 items-center">
                <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
                  <Ionicons name="chatbubble-outline" size={32} color="#D1D5DB" />
                </View>
                <Text className="text-gray-500 font-medium">No comments yet</Text>
                <Text className="text-gray-400 text-sm mt-1">Start the conversation!</Text>
              </View>
            )}
          </ScrollView>

          {/* Comment Input - Enhanced */}
          <View className="px-4 py-3 border-t border-gray-100 bg-gray-50">
            <View className="flex-row items-center">
              {userAvatar ? (
                <Image source={{ uri: userAvatar }} className="w-9 h-9 rounded-full" />
              ) : (
                <LinearGradient
                  colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                  style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text className="text-white font-bold text-sm">{getInitials ? getInitials(userName) : '?'}</Text>
                </LinearGradient>
              )}
              <View className="flex-1 flex-row items-center bg-white rounded-full ml-2.5 px-4 border border-gray-200">
                <TextInput
                  className="flex-1 py-2.5 text-gray-800 text-sm"
                  placeholder="Add a comment..."
                  placeholderTextColor="#9CA3AF"
                  value={newComment}
                  onChangeText={onCommentChange}
                  autoCorrect={false}
                  editable={!isSubmitting}
                  multiline
                  maxLength={500}
                />
              </View>
              <TouchableOpacity 
                className="ml-2 w-9 h-9 rounded-full items-center justify-center"
                style={{ backgroundColor: newComment?.trim() ? '#0D9488' : '#E5E7EB' }}
                onPress={onSubmitComment}
                disabled={!newComment?.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Ionicons name="arrow-up" size={18} color="white" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default function Home() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [likedPosts, setLikedPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);
  const [showStory, setShowStory] = useState(false);
  const [userConnections, setUserConnections] = useState([]);
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  
  const scrollY = useRef(new Animated.Value(0)).current;

  // Listen for unread messages
  useEffect(() => {
    if (!auth.currentUser) return;
    
    let isMounted = true;

    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('participants', 'array-contains', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!isMounted) return;
      let hasUnread = false;
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        // Check if last message was not from current user and not read
        if (data.lastSenderId && data.lastSenderId !== auth.currentUser.uid && !data.lastMessageRead) {
          hasUnread = true;
        }
      });
      setHasUnreadMessages(hasUnread);
    }, (error) => {
      console.log('Unread messages listener error:', error);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [user]);

  // Fetch posts from Firestore
  const fetchPosts = useCallback(async () => {
    try {
      // Check if user is authenticated
      if (!auth.currentUser) {
        console.log('User not authenticated, showing sample posts');
        setPosts(SAMPLE_POSTS);
        return;
      }

      const postsQuery = query(
        collection(db, 'posts'),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      
      const snapshot = await getDocs(postsQuery);
      const firestorePosts = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          content: data.content || '',
          userId: data.authorId,
          userName: data.authorName || 'Anonymous',
          userTitle: data.authorTitle || 'Campus Member',
          userAvatar: data.authorAvatar || null,
          createdAt: data.createdAt,
          likes: data.likes || [],
          comments: data.comments || [],
          images: data.images || [],
          topic: data.topic || 'general',
          mood: data.mood || null,
          isVerified: false,
          shares: data.shares || 0,
        };
      });

      // Combine Firestore posts with sample posts
      // Real posts appear first, then sample posts
      if (firestorePosts.length > 0) {
        setPosts([...firestorePosts, ...SAMPLE_POSTS]);
      } else {
        setPosts(SAMPLE_POSTS);
      }
    } catch (error) {
      console.log('Error fetching posts:', error.code || error.message);
      // Fall back to sample posts on error
      setPosts(SAMPLE_POSTS);
    }
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            setUserData({
              name: currentUser.displayName || 'Campus User',
              photoURL: null,
            });
          }
        } catch (error) {
          console.log('Error fetching user data:', error);
          setUserData({ name: 'Campus User', photoURL: null });
        }
        
        // Fetch posts after auth
        await fetchPosts();
        setLoading(false);
      } else {
        router.replace('/login');
      }
    });

    return () => unsubscribeAuth();
  }, [fetchPosts]);

  // Refetch user data when screen comes into focus (after profile edit)
  useFocusEffect(
    useCallback(() => {
      const fetchUserData = async () => {
        const currentUser = auth.currentUser;
        if (currentUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
            if (userDoc.exists()) {
              const data = userDoc.data();
              setUserData(data);
              setUserConnections(data.connections || []);
            }
          } catch (error) {
            console.log('Error refetching user data:', error);
          }
        }
      };
      fetchUserData();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  }, [fetchPosts]);

  const toggleLike = (postId, currentLikes = []) => {
    const userId = user?.uid;
    if (!userId) return;
    
    const isCurrentlyLiked = likedPosts.includes(postId) || currentLikes.includes(userId);
    
    // Optimistically update UI IMMEDIATELY
    setLikedPosts(prev =>
      isCurrentlyLiked ? prev.filter(id => id !== postId) : [...prev, postId]
    );
    
    // Update local posts state for immediate feedback
    setPosts(prevPosts => 
      prevPosts.map(p => {
        if (p.id === postId) {
          const newLikes = isCurrentlyLiked 
            ? (p.likes || []).filter(id => id !== userId)
            : [...(p.likes || []), userId];
          return { ...p, likes: newLikes };
        }
        return p;
      })
    );
    
    // Check if it's a sample post - fire and forget for real posts
    const isSamplePost = postId.match(/^[0-9]$/);
    
    if (!isSamplePost) {
      // Fire and forget - don't await
      const postRef = doc(db, 'posts', postId);
      const updateFn = isCurrentlyLiked 
        ? updateDoc(postRef, { likes: arrayRemove(userId) })
        : updateDoc(postRef, { likes: arrayUnion(userId) });
      
      updateFn.catch(err => console.log('Like sync error:', err));
    }
  };

  const toggleSave = (postId) => {
    setSavedPosts(prev =>
      prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
    );
  };

  const handleShare = async (post) => {
    try {
      await Share.share({
        message: `Check out this post from ${post.userName} on CampIn:\n\n"${post.content.substring(0, 100)}..."`,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const openComments = (post) => {
    setSelectedPost(post);
    setShowComments(true);
  };

  // Submit comment - INSTANT with fire-and-forget
  const submitComment = () => {
    if (!newComment.trim() || !selectedPost) return;
    
    const commentText = newComment.trim();
    setNewComment(''); // Clear immediately
    
    const commentData = {
      id: `comment_${Date.now()}`,
      userId: user?.uid,
      userName: userData?.fullName || userData?.name || user?.email?.split('@')[0] || 'Anonymous',
      user: userData?.fullName || userData?.name || user?.email?.split('@')[0] || 'Anonymous',
      avatar: userData?.profilePhoto || userData?.photoURL || null,
      text: commentText,
      createdAt: Timestamp.now(),
      time: 'Just now'
    };
    
    // Optimistic update - show comment immediately
    const updatedPost = {
      ...selectedPost,
      comments: [...(selectedPost.comments || []), commentData]
    };
    setSelectedPost(updatedPost);
    setPosts(prevPosts => 
      prevPosts.map(p => p.id === selectedPost.id ? updatedPost : p)
    );
    
    // Fire and forget - sync to Firebase in background
    const isSamplePost = selectedPost.id.match(/^[0-9]$/) || selectedPost.userId?.startsWith('user');
    
    if (!isSamplePost) {
      const postRef = doc(db, 'posts', selectedPost.id);
      updateDoc(postRef, {
        comments: arrayUnion(commentData)
      }).catch(err => console.log('Comment sync error:', err));
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const seconds = timestamp.seconds || timestamp / 1000;
    const date = new Date(seconds * 1000);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  const formatNumber = (num) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  const getTopicStyle = (topic) => {
    const styles = {
      academic: { bg: '#DBEAFE', text: '#2563EB', label: 'Academic' },
      sports: { bg: '#D1FAE5', text: '#059669', label: 'Sports' },
      events: { bg: '#F3E8FF', text: '#7C3AED', label: 'Events' },
      clubs: { bg: '#FEF3C7', text: '#D97706', label: 'Clubs' },
      help: { bg: '#FEE2E2', text: '#DC2626', label: 'Help' },
      general: { bg: '#F3F4F6', text: '#6B7280', label: 'General' },
    };
    return styles[topic] || styles.general;
  };

  // View other user's profile
  const viewUserProfile = (post) => {
    // Don't navigate if it's the current user's post
    if (post.userId === user?.uid) {
      router.push('/(tabs)/profile');
      return;
    }
    
    // Check if connected with this user
    const isConnected = userConnections.includes(post.userId);
    
    // For sample posts (userId starts with 'user'), allow viewing
    const isSamplePost = post.userId?.startsWith('user');
    
    if (isConnected || isSamplePost) {
      router.push({
        pathname: '/view-profile',
        params: {
          userId: post.userId,
          userName: post.userName,
          userAvatar: post.userAvatar || '',
        }
      });
    } else {
      Alert.alert(
        'Not Connected',
        `You need to be connected with ${post.userName} to view their profile. Send a connection request from the Network tab.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Go to Network', 
            onPress: () => router.push('/(tabs)/network') 
          }
        ]
      );
    }
  };

  // Profile Avatar Component
  const ProfileAvatar = ({ size = 40, onPress, showBorder = false }) => (
    <TouchableOpacity onPress={onPress || (() => router.push('/(tabs)/profile'))}>
      {userData?.photoURL ? (
        <Image
          source={{ uri: userData.photoURL }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: showBorder ? 2 : 0,
            borderColor: '#0D9488',
          }}
        />
      ) : (
        <LinearGradient
          colors={['#5EEAD4', '#14B8A6', '#0D9488']}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: showBorder ? 2 : 0,
            borderColor: '#FFFFFF',
          }}
        >
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: size * 0.35 }}>
            {getInitials(userData?.name)}
          </Text>
        </LinearGradient>
      )}
    </TouchableOpacity>
  );

  // Open Story
  const openStory = (story) => {
    setSelectedStory(story);
    setShowStory(true);
  };

  // Story Item Component
  const StoryItem = ({ story }) => (
    <TouchableOpacity className="items-center mr-3" onPress={() => openStory(story)}>
      {story.isAdd ? (
        <View className="relative">
          <ProfileAvatar size={72} showBorder />
          <View className="absolute bottom-0 right-0 w-7 h-7 bg-teal-500 rounded-full items-center justify-center border-2 border-white">
            <Ionicons name="add" size={18} color="white" />
          </View>
        </View>
      ) : (
        <View>
          <LinearGradient
            colors={story.hasNew ? ['#0D9488', '#14B8A6', '#5EEAD4'] : ['#D1D5DB', '#D1D5DB']}
            style={{ padding: 2.5, borderRadius: 40 }}
          >
            <Image
              source={{ uri: story.image }}
              style={{
                width: 68,
                height: 68,
                borderRadius: 34,
                borderWidth: 3,
                borderColor: 'white',
              }}
            />
          </LinearGradient>
          {story.hasNew && (
            <View className="absolute -bottom-1 left-1/2 -ml-3 bg-teal-500 px-1.5 py-0.5 rounded-full">
              <Text className="text-white text-[9px] font-bold">NEW</Text>
            </View>
          )}
        </View>
      )}
      <Text className="text-xs text-gray-600 mt-2 font-medium" numberOfLines={1} style={{ maxWidth: 72 }}>
        {story.name}
      </Text>
    </TouchableOpacity>
  );

  // Story Modal Component
  const StoryModal = () => (
    <Modal
      visible={showStory}
      animationType="fade"
      transparent={false}
      onRequestClose={() => setShowStory(false)}
    >
      <View className="flex-1 bg-black">
        <StatusBar barStyle="light-content" />
        
        {/* Story Image */}
        <Image
          source={{ uri: selectedStory?.fullImage || selectedStory?.image }}
          style={{ width: '100%', height: '100%', position: 'absolute' }}
          resizeMode="cover"
        />
        
        {/* Overlay Gradient */}
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'transparent', 'transparent', 'rgba(0,0,0,0.8)']}
          style={{ position: 'absolute', width: '100%', height: '100%' }}
        />
        
        {/* Progress Bar */}
        <View className="absolute top-14 left-4 right-4">
          <View className="h-1 bg-white/30 rounded-full overflow-hidden">
            <View className="h-full w-1/2 bg-white rounded-full" />
          </View>
        </View>
        
        {/* Header */}
        <View className="absolute top-20 left-0 right-0 px-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <Image
                source={{ uri: selectedStory?.image }}
                style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: 'white' }}
              />
              <View className="ml-3 flex-1">
                <Text className="text-white font-bold text-base">{selectedStory?.name}</Text>
                <Text className="text-white/70 text-sm">{selectedStory?.postedBy} • {selectedStory?.time}</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => setShowStory(false)}
              className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Content */}
        <View className="absolute bottom-32 left-0 right-0 px-6">
          <Text className="text-white text-xl font-medium leading-7">
            {selectedStory?.content}
          </Text>
          
          <View className="flex-row items-center mt-4">
            <Ionicons name="eye" size={18} color="rgba(255,255,255,0.7)" />
            <Text className="text-white/70 ml-2">{selectedStory?.views} views</Text>
          </View>
        </View>
        
        {/* Bottom Actions */}
        <View className="absolute bottom-10 left-0 right-0 px-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 bg-white/20 rounded-full px-5 py-3">
              <TextInput
                placeholder="Send a message..."
                placeholderTextColor="rgba(255,255,255,0.6)"
                className="flex-1 text-white text-base"
              />
            </View>
            <TouchableOpacity className="ml-3 w-12 h-12 bg-white/20 rounded-full items-center justify-center">
              <Ionicons name="heart-outline" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity className="ml-2 w-12 h-12 bg-white/20 rounded-full items-center justify-center">
              <Ionicons name="paper-plane-outline" size={22} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // Post Card Component with enhanced UX
  const PostCard = ({ post, index }) => {
    const userId = user?.uid;
    const isLikedInArray = post.likes?.includes(userId);
    const isLikedLocally = likedPosts.includes(post.id);
    const isLiked = isLikedInArray || isLikedLocally;
    const isSaved = savedPosts.includes(post.id);
    
    // Calculate total likes properly
    const baseLikes = post.likes?.length || 0;
    const totalLikes = baseLikes;
    const totalComments = post.comments?.length || 0;
    const topicStyle = getTopicStyle(post.topic);
    
    const likeScale = useRef(new Animated.Value(1)).current;

    const animateLike = () => {
      Animated.sequence([
        Animated.timing(likeScale, { toValue: 1.3, duration: 100, useNativeDriver: true }),
        Animated.timing(likeScale, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      toggleLike(post.id, post.likes);
    };

    return (
      <Animated.View
        className="bg-white rounded-3xl mb-4 overflow-hidden"
        style={{
          elevation: 4,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
        }}
      >
        {/* Post Header */}
        <View className="flex-row items-center p-4">
          <TouchableOpacity className="relative" onPress={() => viewUserProfile(post)}>
            {post.userAvatar ? (
              <Image source={{ uri: post.userAvatar }} className="w-12 h-12 rounded-full" />
            ) : (
              <LinearGradient
                colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                className="w-12 h-12 rounded-full items-center justify-center"
              >
                <Text className="text-lg font-bold text-white">{getInitials(post.userName)}</Text>
              </LinearGradient>
            )}
            {post.isVerified && (
              <View className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-teal-500 rounded-full items-center justify-center border-2 border-white">
                <Ionicons name="checkmark" size={10} color="white" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity className="flex-1 ml-3" onPress={() => viewUserProfile(post)}>
            <View className="flex-row items-center">
              <Text className="font-bold text-gray-900">{post.userName}</Text>
              {post.mood && (
                <Text className="text-gray-500 text-sm ml-2">
                  is feeling {post.mood.emoji} {post.mood.label}
                </Text>
              )}
            </View>
            <View className="flex-row items-center mt-0.5">
              <Text className="text-gray-400 text-sm">{post.userTitle}</Text>
              <View className="w-1 h-1 bg-gray-300 rounded-full mx-2" />
              <Text className="text-gray-400 text-sm">{formatTime(post.createdAt)}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity className="p-2">
            <Ionicons name="ellipsis-horizontal" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Topic Badge */}
        {post.topic && (
          <View className="px-4 pb-2">
            <View
              className="self-start px-3 py-1 rounded-full"
              style={{ backgroundColor: topicStyle.bg }}
            >
              <Text className="text-xs font-semibold" style={{ color: topicStyle.text }}>
                {topicStyle.label}
              </Text>
            </View>
          </View>
        )}

        {/* Post Content */}
        <View className="px-4 pb-3">
          <Text className="text-gray-800 text-[15px] leading-6">{post.content}</Text>
        </View>

        {/* Post Images */}
        {post.images && post.images.length > 0 && (
          <TouchableOpacity activeOpacity={0.95}>
            <Image
              source={{ uri: post.images[0] }}
              className="w-full"
              style={{ height: 280 }}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}

        {/* Engagement Stats Bar */}
        <View className="flex-row items-center justify-between px-4 py-2.5 border-b border-gray-50">
          <TouchableOpacity className="flex-row items-center" onPress={animateLike}>
            <View className={`w-6 h-6 rounded-full items-center justify-center ${isLiked ? 'bg-teal-500' : 'bg-gray-300'}`}>
              <Ionicons name="thumbs-up" size={12} color="white" />
            </View>
            <Text className={`text-sm ml-2 ${isLiked ? 'text-teal-600 font-semibold' : 'text-gray-500'}`}>
              {totalLikes > 0 ? formatNumber(totalLikes) : 'Be first to like'}
            </Text>
          </TouchableOpacity>
          
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => openComments(post)}>
              <Text className="text-gray-400 text-sm">{totalComments} comments</Text>
            </TouchableOpacity>
            <Text className="text-gray-300 mx-2">•</Text>
            <Text className="text-gray-400 text-sm">{post.shares || 0} shares</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row items-center px-2 py-1">
          <TouchableOpacity
            onPress={animateLike}
            className="flex-1 flex-row items-center justify-center py-3"
            activeOpacity={0.7}
          >
            <Animated.View style={{ transform: [{ scale: likeScale }] }}>
              <Ionicons
                name={isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                size={22}
                color={isLiked ? '#0D9488' : '#6B7280'}
              />
            </Animated.View>
            <Text className={`ml-2 font-semibold ${isLiked ? 'text-teal-600' : 'text-gray-500'}`}>
              Like
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openComments(post)}
            className="flex-1 flex-row items-center justify-center py-3"
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-outline" size={20} color="#6B7280" />
            <Text className="ml-2 text-gray-500 font-semibold">Comment</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleShare(post)}
            className="flex-1 flex-row items-center justify-center py-3"
            activeOpacity={0.7}
          >
            <Ionicons name="share-social-outline" size={20} color="#6B7280" />
            <Text className="ml-2 text-gray-500 font-semibold">Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => toggleSave(post.id)}
            className="px-4 py-3"
            activeOpacity={0.7}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isSaved ? '#0D9488' : '#6B7280'}
            />
          </TouchableOpacity>
        </View>

        {/* Quick Comment Preview */}
        {post.comments && post.comments.length > 0 && (
          <TouchableOpacity
            onPress={() => openComments(post)}
            className="flex-row items-center px-4 py-3 bg-gray-50"
          >
            {post.comments[0].avatar ? (
              <Image source={{ uri: post.comments[0].avatar }} className="w-8 h-8 rounded-full" />
            ) : (
              <View className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center">
                <Text className="text-gray-500 text-xs font-bold">{post.comments[0].user?.charAt(0)}</Text>
              </View>
            )}
            <View className="flex-1 ml-2">
              <Text className="text-gray-800" numberOfLines={1}>
                <Text className="font-semibold">{post.comments[0].user}</Text>
                {' '}{post.comments[0].text}
              </Text>
            </View>
            {post.comments.length > 1 && (
              <Text className="text-teal-600 text-sm font-medium">
                +{post.comments.length - 1} more
              </Text>
            )}
          </TouchableOpacity>
        )}
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="text-gray-500 mt-4">Loading your feed...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />

      {/* Comments Modal */}
      <CommentsModal 
        visible={showComments}
        onClose={() => setShowComments(false)}
        selectedPost={selectedPost}
        newComment={newComment}
        onCommentChange={setNewComment}
        userAvatar={userData?.profilePhoto}
        getInitials={getInitials}
        userName={userData?.fullName || user?.email}
        onSubmitComment={submitComment}
        isSubmitting={isSubmitting}
      />

      {/* Story Modal */}
      <StoryModal />

      {/* Header */}
      <View className="bg-white pt-14 pb-3 px-5 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <ProfileAvatar size={44} />
            <View className="ml-3">
              <Text className="text-gray-400 text-xs">Welcome back,</Text>
              <Text className="text-gray-900 font-bold text-lg">
                {userData?.name?.split(' ')[0] || 'User'} 👋
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center relative"
            onPress={() => router.push('/(tabs)/messages')}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={22} color="#4B5563" />
            {hasUnreadMessages && (
              <View className="absolute top-1 right-1 w-3 h-3 bg-teal-500 rounded-full border-2 border-white" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Feed Content */}
      <Animated.ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#0D9488"
            colors={['#0D9488']}
          />
        }
      >
        {/* Stories Section */}
        <View className="bg-white py-4 mb-2">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            {STORIES.map(story => (
              <StoryItem key={story.id} story={story} />
            ))}
          </ScrollView>
        </View>

        {/* Create Post Card */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/create')}
          className="bg-white mx-4 mt-2 rounded-3xl overflow-hidden"
          style={{
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
          }}
          activeOpacity={0.8}
        >
          <View className="flex-row items-center p-4">
            <ProfileAvatar size={44} onPress={() => router.push('/(tabs)/create')} />
            <View className="flex-1 ml-3 bg-gray-100 rounded-full py-3.5 px-5">
              <Text className="text-gray-400">What's happening on campus? ✨</Text>
            </View>
          </View>
          <View className="flex-row items-center justify-around py-3 border-t border-gray-50 bg-gray-50/50">
            <TouchableOpacity 
              className="flex-row items-center py-1 px-3 rounded-full"
              onPress={() => router.push('/(tabs)/create')}
            >
              <Ionicons name="image-outline" size={20} color="#10B981" />
              <Text className="ml-2 text-gray-600 font-medium">Photo</Text>
            </TouchableOpacity>
            <View className="w-px h-5 bg-gray-200" />
            <TouchableOpacity 
              className="flex-row items-center py-1 px-3 rounded-full"
              onPress={() => router.push('/(tabs)/create')}
            >
              <Ionicons name="videocam-outline" size={20} color="#3B82F6" />
              <Text className="ml-2 text-gray-600 font-medium">Video</Text>
            </TouchableOpacity>
            <View className="w-px h-5 bg-gray-200" />
            <TouchableOpacity 
              className="flex-row items-center py-1 px-3 rounded-full"
              onPress={() => router.push('/(tabs)/create')}
            >
              <Ionicons name="calendar-outline" size={20} color="#F59E0B" />
              <Text className="ml-2 text-gray-600 font-medium">Event</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {/* Posts */}
        <View className="px-4 pt-4">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} index={index} />
          ))}
        </View>

        {/* End of feed message */}
        <View className="items-center py-8 mb-16">
          <View className="w-12 h-12 bg-teal-100 rounded-full items-center justify-center mb-3">
            <Ionicons name="checkmark-circle" size={28} color="#0D9488" />
          </View>
          <Text className="text-gray-500 font-medium">You're all caught up!</Text>
          <Text className="text-gray-400 text-sm mt-1">Check back later for new posts</Text>
        </View>

        <View className="h-8" />
      </Animated.ScrollView>
    </View>
  );
}
