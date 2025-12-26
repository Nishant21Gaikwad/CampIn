import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { LinearGradient } from 'expo-linear-gradient';

export default function PrivacySettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    // Data & Security
    endToEndEncryption: true,
  });

  useEffect(() => {
    loadPrivacySettings();
  }, []);

  const loadPrivacySettings = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.privacySettings) {
          setSettings({ ...settings, ...userData.privacySettings });
        }
      }
    } catch (error) {
      console.error('Error loading privacy settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, 'users', user.uid), {
        privacySettings: settings,
        updatedAt: new Date(),
      });

      Alert.alert('Success', 'Privacy settings updated successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to update privacy settings');
    } finally {
      setSaving(false);
    }
  };

  const SettingItem = ({ icon, title, description, children }) => (
    <View className="bg-white mb-3 rounded-2xl p-4 border border-gray-100">
      <View className="flex-row items-start mb-3">
        <View className="w-10 h-10 rounded-xl bg-teal-50 items-center justify-center mr-3">
          <Ionicons name={icon} size={20} color="#0D9488" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-gray-900">{title}</Text>
          <Text className="text-sm text-gray-500 mt-1">{description}</Text>
        </View>
      </View>
      {children}
    </View>
  );

  const OptionButton = ({ label, selected, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      className={`px-4 py-2.5 rounded-xl mr-2 mb-2 ${
        selected ? 'bg-teal-500' : 'bg-gray-100'
      }`}
    >
      <Text
        className={`font-semibold text-sm ${
          selected ? 'text-white' : 'text-gray-600'
        }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const ToggleSwitch = ({ value, onValueChange, label }) => (
    <View className="flex-row items-center justify-between mt-2">
      <Text className="text-gray-700 flex-1">{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#D1D5DB', true: '#5EEAD4' }}
        thumbColor={value ? '#0D9488' : '#F3F4F6'}
      />
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#0D9488" />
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
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-white">Privacy Settings</Text>
        </View>
        <Text className="text-teal-100 text-sm">
          Control who sees your information and how your data is used
        </Text>
      </LinearGradient>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Data & Security */}
        <Text className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3 ml-1 mt-4">
          Data & Security
        </Text>
        <View>
          <SettingItem
            icon="shield-checkmark-outline"
            title="Encryption & Security"
            description="Protect your private conversations"
          >
            <ToggleSwitch
              label="End-to-end encryption for messages"
              value={settings.endToEndEncryption}
              onValueChange={(value) => setSettings({ ...settings, endToEndEncryption: value })}
            />
            <View className="bg-teal-50 p-3 rounded-xl mt-3">
              <Text className="text-teal-700 text-xs">
                🔒 When enabled, only you and the recipient can read messages
              </Text>
            </View>
          </SettingItem>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={saveSettings}
          disabled={saving}
          className="bg-teal-500 py-4 rounded-2xl items-center mb-8 mt-4"
          style={{
            shadowColor: '#0D9488',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
          }}
        >
          {saving ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Text className="text-white font-bold text-lg">Save Settings</Text>
              <Text className="text-teal-100 text-xs mt-1">Changes will apply immediately</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
