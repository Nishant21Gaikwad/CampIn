import { useState, useRef, useCallback } from 'react';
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
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

// InputField Component - Moved outside to prevent re-creation on each render
const InputField = ({ 
  icon, 
  label, 
  value, 
  onChangeText, 
  placeholder, 
  error, 
  isFocused,
  onFocus,
  onBlur,
  secureTextEntry, 
  showToggle, 
  showValue, 
  onToggle, 
  keyboardType, 
  autoCapitalize,
  editable,
  inputRef,
}) => (
  <View className="mb-4">
    <Text className="text-slate-600 font-semibold mb-2 text-xs tracking-widest uppercase">
      {label}
    </Text>
    <View 
      className={`flex-row items-center border-2 rounded-2xl px-4 ${
        error 
          ? 'border-red-400 bg-red-50' 
          : isFocused 
            ? 'border-emerald-500 bg-emerald-50' 
            : 'border-slate-200 bg-slate-50'
      }`}
    >
      <Ionicons 
        name={icon} 
        size={20} 
        color={error ? '#EF4444' : isFocused ? '#10B981' : '#94A3B8'} 
      />
      <TextInput
        ref={inputRef}
        className="flex-1 py-4 px-3 text-base text-slate-800"
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        secureTextEntry={secureTextEntry && !showValue}
        keyboardType={keyboardType || 'default'}
        autoCapitalize={autoCapitalize || 'none'}
        autoCorrect={false}
        editable={editable}
        blurOnSubmit={false}
      />
      {showToggle && (
        <TouchableOpacity onPress={onToggle} className="p-2">
          <Ionicons 
            name={showValue ? "eye-outline" : "eye-off-outline"} 
            size={20} 
            color="#94A3B8" 
          />
        </TouchableOpacity>
      )}
    </View>
    {error && (
      <View className="flex-row items-center mt-2">
        <Ionicons name="alert-circle" size={14} color="#EF4444" />
        <Text className="text-red-500 text-sm ml-1">{error}</Text>
      </View>
    )}
  </View>
);

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const buttonScale = useRef(new Animated.Value(1)).current;
  
  // Refs for inputs
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const departmentRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!department.trim()) {
      newErrors.department = 'Department is required';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getFirebaseErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/invalid-email':
        return 'Invalid email address format.';
      case 'auth/operation-not-allowed':
        return 'Email/password accounts are not enabled.';
      case 'auth/weak-password':
        return 'Password is too weak. Please choose a stronger password.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.';
      case 'auth/internal-error':
        return 'An internal error occurred. Please try again.';
      case 'auth/missing-email':
        return 'Please enter your email address.';
      case 'auth/missing-password':
        return 'Please enter a password.';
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

  const handleRegister = async () => {
    animateButton();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        userId: user.uid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        createdAt: serverTimestamp(),
      });

      // Sign out after registration so user can login
      await signOut(auth);
      
      Alert.alert(
        'Registration Successful! 🎉',
        'Your account has been created. Please login to continue.',
        [{ text: 'OK', onPress: () => router.replace('/login') }]
      );
    } catch (error) {
      const message = getFirebaseErrorMessage(error.code);
      Alert.alert('Registration Failed', message);
    } finally {
      setLoading(false);
    }
  };

  const clearError = useCallback((field) => {
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [errors]);

  const handleNameChange = useCallback((text) => {
    setName(text);
    if (errors.name) setErrors(prev => ({ ...prev, name: null }));
  }, [errors.name]);

  const handleEmailChange = useCallback((text) => {
    setEmail(text);
    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
  }, [errors.email]);

  const handleDepartmentChange = useCallback((text) => {
    setDepartment(text);
    if (errors.department) setErrors(prev => ({ ...prev, department: null }));
  }, [errors.department]);

  const handlePasswordChange = useCallback((text) => {
    setPassword(text);
    if (errors.password) setErrors(prev => ({ ...prev, password: null }));
  }, [errors.password]);

  const handleConfirmPasswordChange = useCallback((text) => {
    setConfirmPassword(text);
    if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: null }));
  }, [errors.confirmPassword]);

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar barStyle="light-content" />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={['#10B981', '#059669', '#047857']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 260,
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
          <View className="items-center pt-14 pb-6 px-6">
            <View 
              className="w-18 h-18 bg-white rounded-3xl items-center justify-center mb-3 p-4"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.15,
                shadowRadius: 16,
                elevation: 12,
              }}
            >
              <Ionicons name="person-add" size={32} color="#10B981" />
            </View>
            <Text className="text-2xl font-bold text-white tracking-tight">
              Create Account
            </Text>
            <Text className="text-emerald-100 mt-1 text-base">
              Join your campus community today
            </Text>
          </View>

          {/* Card */}
          <View className="flex-1 px-5 pt-2">
            <View 
              className="bg-white rounded-3xl px-6 py-6 mb-4"
              style={{
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.15,
                shadowRadius: 24,
                elevation: 16,
              }}
            >
              {/* Progress Indicator */}
              <View className="flex-row mb-6">
                <View className="flex-1 h-1 bg-emerald-500 rounded-full mr-1" />
                <View className="flex-1 h-1 bg-emerald-500 rounded-full mr-1" />
                <View className="flex-1 h-1 bg-slate-200 rounded-full mr-1" />
                <View className="flex-1 h-1 bg-slate-200 rounded-full" />
              </View>

              <InputField
                inputRef={nameRef}
                icon="person-outline"
                label="Full Name"
                value={name}
                onChangeText={handleNameChange}
                placeholder="John Doe"
                error={errors.name}
                isFocused={focusedField === 'name'}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
                autoCapitalize="words"
                editable={!loading}
              />

              <InputField
                inputRef={emailRef}
                icon="mail-outline"
                label="Email Address"
                value={email}
                onChangeText={handleEmailChange}
                placeholder="you@university.edu"
                error={errors.email}
                isFocused={focusedField === 'email'}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                keyboardType="email-address"
                editable={!loading}
              />

              <InputField
                inputRef={departmentRef}
                icon="school-outline"
                label="Department"
                value={department}
                onChangeText={handleDepartmentChange}
                placeholder="e.g., Computer Science"
                error={errors.department}
                isFocused={focusedField === 'department'}
                onFocus={() => setFocusedField('department')}
                onBlur={() => setFocusedField(null)}
                autoCapitalize="words"
                editable={!loading}
              />

              <InputField
                inputRef={passwordRef}
                icon="lock-closed-outline"
                label="Password"
                value={password}
                onChangeText={handlePasswordChange}
                placeholder="Min. 6 characters"
                error={errors.password}
                isFocused={focusedField === 'password'}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry
                showToggle
                showValue={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
                editable={!loading}
              />

              <InputField
                inputRef={confirmPasswordRef}
                icon="shield-checkmark-outline"
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={handleConfirmPasswordChange}
                placeholder="Re-enter your password"
                error={errors.confirmPassword}
                isFocused={focusedField === 'confirmPassword'}
                onFocus={() => setFocusedField('confirmPassword')}
                onBlur={() => setFocusedField(null)}
                secureTextEntry
                showToggle
                showValue={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                editable={!loading}
              />

              {/* Terms */}
              <Text className="text-slate-500 text-xs text-center mb-5 leading-5">
                By creating an account, you agree to our{' '}
                <Text className="text-emerald-600 font-semibold">Terms of Service</Text>
                {' '}and{' '}
                <Text className="text-emerald-600 font-semibold">Privacy Policy</Text>
              </Text>

              {/* Register Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  onPress={handleRegister}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={loading ? ['#6EE7B7', '#6EE7B7'] : ['#10B981', '#059669']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      borderRadius: 16,
                      paddingVertical: 16,
                      alignItems: 'center',
                      shadowColor: '#10B981',
                      shadowOffset: { width: 0, height: 8 },
                      shadowOpacity: 0.35,
                      shadowRadius: 12,
                      elevation: 8,
                    }}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <View className="flex-row items-center">
                        <Text className="text-white font-bold text-lg tracking-wide mr-2">
                          Create Account
                        </Text>
                        <Ionicons name="arrow-forward" size={20} color="#fff" />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </View>

            {/* Login Link */}
            <View className="flex-row justify-center pb-8">
              <Text className="text-slate-500 text-base">
                Already have an account?{' '}
              </Text>
              <Link href="/login" asChild>
                <TouchableOpacity disabled={loading}>
                  <Text className="text-emerald-600 font-bold text-base">
                    Sign In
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
