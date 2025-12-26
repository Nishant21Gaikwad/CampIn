import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
  StatusBar,
} from 'react-native';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const buttonScale = useRef(new Animated.Value(1)).current;

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getFirebaseErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/invalid-email':
        return 'Invalid email address format.';
      case 'auth/user-disabled':
        return 'This account has been disabled.';
      case 'auth/user-not-found':
        return 'No account found with this email.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please try again.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/internal-error':
        return 'An internal error occurred. Please try again.';
      case 'auth/missing-password':
        return 'Please enter your password.';
      default:
        console.log('Firebase auth error:', errorCode);
        return 'An error occurred. Please try again.';
    }
  };

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.97,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleLogin = async () => {
    animateButton();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (error) {
      const message = getFirebaseErrorMessage(error.code);
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="light-content" />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={['#0EA5E9', '#0284C7', '#0369A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 280,
          borderBottomLeftRadius: 40,
          borderBottomRightRadius: 40,
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="items-center pt-16 pb-8 px-6">
            <View 
              className="w-20 h-20 bg-white rounded-3xl items-center justify-center mb-4"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <Text className="text-sky-500 text-4xl font-bold">C</Text>
            </View>
            <Text className="text-3xl font-bold text-white tracking-tight">
              CampIn
            </Text>
            <Text className="text-sky-100 mt-2 text-base">
              Your Campus Community
            </Text>
          </View>

          {/* Card */}
          <View className="flex-1 px-5 pt-2">
            <View 
              className="bg-white rounded-3xl px-6 py-8 mb-6"
              style={{
                shadowColor: '#0EA5E9',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.15,
                shadowRadius: 24,
                elevation: 16,
              }}
            >
              <Text className="text-2xl font-bold text-slate-800 mb-1">
                Welcome Back
              </Text>
              <Text className="text-slate-500 mb-8 text-base">
                Sign in to continue to your account
              </Text>

              {/* Email */}
              <View className="mb-5">
                <Text className="text-slate-600 font-semibold mb-2 text-xs tracking-widest uppercase">
                  Email Address
                </Text>
                <View 
                  className={`flex-row items-center border-2 rounded-2xl px-4 ${
                    errors.email 
                      ? 'border-red-400 bg-red-50' 
                      : focusedField === 'email' 
                        ? 'border-sky-500 bg-sky-50' 
                        : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <Ionicons 
                    name="mail-outline" 
                    size={20} 
                    color={errors.email ? '#EF4444' : focusedField === 'email' ? '#0EA5E9' : '#94A3B8'} 
                  />
                  <TextInput
                    className="flex-1 py-4 px-3 text-base text-slate-800"
                    placeholder="you@university.edu"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      if (errors.email) setErrors({ ...errors, email: null });
                    }}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                  />
                </View>
                {errors.email && (
                  <View className="flex-row items-center mt-2">
                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                    <Text className="text-red-500 text-sm ml-1">{errors.email}</Text>
                  </View>
                )}
              </View>

              {/* Password */}
              <View className="mb-4">
                <Text className="text-slate-600 font-semibold mb-2 text-xs tracking-widest uppercase">
                  Password
                </Text>
                <View 
                  className={`flex-row items-center border-2 rounded-2xl px-4 ${
                    errors.password 
                      ? 'border-red-400 bg-red-50' 
                      : focusedField === 'password' 
                        ? 'border-sky-500 bg-sky-50' 
                        : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <Ionicons 
                    name="lock-closed-outline" 
                    size={20} 
                    color={errors.password ? '#EF4444' : focusedField === 'password' ? '#0EA5E9' : '#94A3B8'} 
                  />
                  <TextInput
                    className="flex-1 py-4 px-3 text-base text-slate-800"
                    placeholder="Enter your password"
                    placeholderTextColor="#94A3B8"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      if (errors.password) setErrors({ ...errors, password: null });
                    }}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    secureTextEntry={!showPassword}
                    editable={!loading}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-2"
                  >
                    <Ionicons 
                      name={showPassword ? "eye-outline" : "eye-off-outline"} 
                      size={20} 
                      color="#94A3B8" 
                    />
                  </TouchableOpacity>
                </View>
                {errors.password && (
                  <View className="flex-row items-center mt-2">
                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                    <Text className="text-red-500 text-sm ml-1">{errors.password}</Text>
                  </View>
                )}
              </View>

              {/* Forgot Password */}
              <TouchableOpacity className="self-end mb-6">
                <Text className="text-sky-600 font-semibold text-sm">
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              {/* Login Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={loading ? ['#7DD3FC', '#7DD3FC'] : ['#0EA5E9', '#0284C7']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      borderRadius: 16,
                      paddingVertical: 16,
                      alignItems: 'center',
                      shadowColor: '#0EA5E9',
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.35,
                      shadowRadius: 12,
                      elevation: 8,
                    }}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text className="text-white font-bold text-lg tracking-wide">
                        Sign In
                      </Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              {/* Divider */}
              <View className="flex-row items-center my-8">
                <View className="flex-1 h-px bg-slate-200" />
                <Text className="mx-4 text-slate-400 font-medium text-sm">or continue with</Text>
                <View className="flex-1 h-px bg-slate-200" />
              </View>

              {/* Social Buttons */}
              <View className="flex-row justify-center">
                <TouchableOpacity 
                  className="w-16 h-14 bg-slate-50 rounded-2xl items-center justify-center border-2 border-slate-200 mx-2"
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-google" size={24} color="#EA4335" />
                </TouchableOpacity>
                <TouchableOpacity 
                  className="w-16 h-14 bg-slate-50 rounded-2xl items-center justify-center border-2 border-slate-200 mx-2"
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-apple" size={24} color="#000" />
                </TouchableOpacity>
                <TouchableOpacity 
                  className="w-16 h-14 bg-slate-50 rounded-2xl items-center justify-center border-2 border-slate-200 mx-2"
                  activeOpacity={0.7}
                >
                  <Ionicons name="logo-facebook" size={24} color="#1877F2" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Link */}
            <View className="flex-row justify-center pb-8">
              <Text className="text-slate-500 text-base">
                Don't have an account?{' '}
              </Text>
              <Link href="/register" asChild>
                <TouchableOpacity disabled={loading}>
                  <Text className="text-sky-600 font-bold text-base">
                    Sign Up
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
