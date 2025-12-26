import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { auth, db } from '../config/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

// Input Field Component - DEFINED OUTSIDE to prevent re-creation on render
const InputField = ({ label, value, onChangeText, placeholder, multiline = false, icon, keyboardType = 'default' }) => (
  <View className="mb-5">
    <Text className="text-gray-700 font-medium mb-2 ml-1">{label}</Text>
    <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-200 px-4">
      {icon && (
        <Ionicons name={icon} size={20} color="#9CA3AF" style={{ marginRight: 10 }} />
      )}
      <TextInput
        className={`flex-1 text-gray-800 text-base ${multiline ? 'py-4' : 'py-3.5'}`}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
        keyboardType={keyboardType}
        style={multiline ? { minHeight: 100 } : {}}
      />
    </View>
  </View>
);

// Section Header Component - DEFINED OUTSIDE
const SectionHeader = ({ title, icon, onAdd }) => (
  <View className="flex-row items-center justify-between mb-4 mt-6">
    <View className="flex-row items-center">
      <Ionicons name={icon} size={22} color="#0D9488" />
      <Text className="text-lg font-bold text-gray-800 ml-2">{title}</Text>
    </View>
    {onAdd && (
      <TouchableOpacity 
        onPress={onAdd}
        className="flex-row items-center bg-teal-50 px-3 py-1.5 rounded-full"
      >
        <Ionicons name="add" size={18} color="#0D9488" />
        <Text className="text-teal-600 font-medium ml-1">Add</Text>
      </TouchableOpacity>
    )}
  </View>
);

export default function EditProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Profile fields
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [photoURL, setPhotoURL] = useState(null);
  
  // Arrays
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [interests, setInterests] = useState([]);
  
  // Modals
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  
  // Experience form
  const [expTitle, setExpTitle] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDuration, setExpDuration] = useState('');
  const [expDescription, setExpDescription] = useState('');
  const [editingExpIndex, setEditingExpIndex] = useState(null);
  
  // Education form
  const [eduDegree, setEduDegree] = useState('');
  const [eduSchool, setEduSchool] = useState('');
  const [eduYear, setEduYear] = useState('');
  const [eduDescription, setEduDescription] = useState('');
  const [editingEduIndex, setEditingEduIndex] = useState(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        router.replace('/login');
        return;
      }

      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setName(data.name || currentUser.displayName || '');
        setHeadline(data.headline || '');
        setBio(data.bio || '');
        setDepartment(data.department || '');
        setYear(data.year || '');
        setLocation(data.location || '');
        setPhone(data.phone || '');
        setWebsite(data.website || '');
        setPhotoURL(data.photoURL || null);
        setSkills(data.skills || []);
        setExperience(data.experience || []);
        setEducation(data.education || []);
        setInterests(data.interests || []);
      } else {
        // Set defaults
        setName(currentUser.displayName || '');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const markChanged = () => {
    if (!hasChanges) setHasChanges(true);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant photo library access.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      try {
        const uri = result.assets[0].uri;
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: 'base64',
        });
        const photoData = `data:image/jpeg;base64,${base64}`;
        setPhotoURL(photoData);
        markChanged();
      } catch (error) {
        console.error('Error converting image:', error);
        Alert.alert('Error', 'Failed to process image');
      }
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Name is required');
      return;
    }

    setSaving(true);
    
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const profileData = {
        name: name.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        department: department.trim(),
        year: year.trim(),
        location: location.trim(),
        phone: phone.trim(),
        website: website.trim(),
        photoURL: photoURL,
        skills: skills,
        experience: experience,
        education: education,
        interests: interests,
        email: currentUser.email,
        updatedAt: new Date().toISOString(),
      };

      // Use setDoc with merge to create or update
      await setDoc(doc(db, 'users', currentUser.uid), profileData, { merge: true });
      
      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleBack = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to go back?',
        [
          { text: 'Stay', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  // Skill management
  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
      markChanged();
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
    markChanged();
  };

  // Interest management
  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest('');
      markChanged();
    }
  };

  const removeInterest = (interestToRemove) => {
    setInterests(interests.filter(i => i !== interestToRemove));
    markChanged();
  };

  // Experience management
  const openExperienceModal = (index = null) => {
    if (index !== null) {
      const exp = experience[index];
      setExpTitle(exp.title || '');
      setExpCompany(exp.company || '');
      setExpDuration(exp.duration || '');
      setExpDescription(exp.description || '');
      setEditingExpIndex(index);
    } else {
      setExpTitle('');
      setExpCompany('');
      setExpDuration('');
      setExpDescription('');
      setEditingExpIndex(null);
    }
    setShowExperienceModal(true);
  };

  const saveExperience = () => {
    if (!expTitle.trim() || !expCompany.trim()) {
      Alert.alert('Required', 'Title and company are required');
      return;
    }

    const newExp = {
      title: expTitle.trim(),
      company: expCompany.trim(),
      duration: expDuration.trim(),
      description: expDescription.trim(),
    };

    if (editingExpIndex !== null) {
      const updated = [...experience];
      updated[editingExpIndex] = newExp;
      setExperience(updated);
    } else {
      setExperience([...experience, newExp]);
    }

    setShowExperienceModal(false);
    markChanged();
  };

  const deleteExperience = (index) => {
    Alert.alert('Delete Experience', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive', 
        onPress: () => {
          setExperience(experience.filter((_, i) => i !== index));
          markChanged();
        }
      },
    ]);
  };

  // Education management
  const openEducationModal = (index = null) => {
    if (index !== null) {
      const edu = education[index];
      setEduDegree(edu.degree || '');
      setEduSchool(edu.school || '');
      setEduYear(edu.year || '');
      setEduDescription(edu.description || '');
      setEditingEduIndex(index);
    } else {
      setEduDegree('');
      setEduSchool('');
      setEduYear('');
      setEduDescription('');
      setEditingEduIndex(null);
    }
    setShowEducationModal(true);
  };

  const saveEducation = () => {
    if (!eduDegree.trim() || !eduSchool.trim()) {
      Alert.alert('Required', 'Degree and school are required');
      return;
    }

    const newEdu = {
      degree: eduDegree.trim(),
      school: eduSchool.trim(),
      year: eduYear.trim(),
      description: eduDescription.trim(),
    };

    if (editingEduIndex !== null) {
      const updated = [...education];
      updated[editingEduIndex] = newEdu;
      setEducation(updated);
    } else {
      setEducation([...education, newEdu]);
    }

    setShowEducationModal(false);
    markChanged();
  };

  const deleteEducation = (index) => {
    Alert.alert('Delete Education', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive', 
        onPress: () => {
          setEducation(education.filter((_, i) => i !== index));
          markChanged();
        }
      },
    ]);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Wrapper functions that call markChanged
  const handleNameChange = useCallback((text) => { setName(text); markChanged(); }, []);
  const handleHeadlineChange = useCallback((text) => { setHeadline(text); markChanged(); }, []);
  const handleBioChange = useCallback((text) => { setBio(text); markChanged(); }, []);
  const handleDepartmentChange = useCallback((text) => { setDepartment(text); markChanged(); }, []);
  const handleYearChange = useCallback((text) => { setYear(text); markChanged(); }, []);
  const handleLocationChange = useCallback((text) => { setLocation(text); markChanged(); }, []);
  const handlePhoneChange = useCallback((text) => { setPhone(text); markChanged(); }, []);
  const handleWebsiteChange = useCallback((text) => { setWebsite(text); markChanged(); }, []);

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="mt-4 text-gray-500">Loading profile...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={['#0D9488', '#0F766E']}
        className="pt-14 pb-5 px-5"
      >
        <View className="flex-row items-center justify-between">
          <TouchableOpacity 
            onPress={handleBack}
            className="w-10 h-10 rounded-full bg-white/20 justify-center items-center"
          >
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>
          
          <Text className="text-white text-xl font-bold">Edit Profile</Text>
          
          <TouchableOpacity 
            onPress={handleSave}
            disabled={saving}
            className={`px-5 py-2.5 rounded-full ${hasChanges ? 'bg-white' : 'bg-white/50'}`}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#0D9488" />
            ) : (
              <Text className={`font-bold ${hasChanges ? 'text-teal-600' : 'text-white'}`}>
                Save
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView 
        className="flex-1 px-5"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Profile Photo */}
        <View className="items-center py-6">
          <TouchableOpacity onPress={pickImage} className="relative">
            {photoURL ? (
              <Image
                source={{ uri: photoURL }}
                className="w-28 h-28 rounded-full"
              />
            ) : (
              <LinearGradient
                colors={['#5EEAD4', '#14B8A6', '#0D9488']}
                className="w-28 h-28 rounded-full justify-center items-center"
              >
                <Text className="text-3xl font-bold text-white">
                  {getInitials(name)}
                </Text>
              </LinearGradient>
            )}
            <View className="absolute bottom-0 right-0 bg-teal-500 w-9 h-9 rounded-full justify-center items-center border-3 border-white">
              <Ionicons name="camera" size={18} color="white" />
            </View>
          </TouchableOpacity>
          <Text className="text-gray-500 text-sm mt-2">Tap to change photo</Text>
        </View>

        {/* Basic Info Section */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
          <View className="flex-row items-center mb-4">
            <Ionicons name="person-outline" size={22} color="#0D9488" />
            <Text className="text-lg font-bold text-gray-800 ml-2">Basic Info</Text>
          </View>
          
          <InputField
            label="Full Name *"
            value={name}
            onChangeText={handleNameChange}
            placeholder="Enter your full name"
            icon="person"
          />
          
          <InputField
            label="Headline"
            value={headline}
            onChangeText={handleHeadlineChange}
            placeholder="e.g., Computer Science Student | Developer"
            icon="ribbon"
          />
          
          <InputField
            label="Bio"
            value={bio}
            onChangeText={handleBioChange}
            placeholder="Tell others about yourself..."
            multiline
          />
        </View>

        {/* Academic Info Section */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
          <View className="flex-row items-center mb-4">
            <Ionicons name="school-outline" size={22} color="#0D9488" />
            <Text className="text-lg font-bold text-gray-800 ml-2">Academic Info</Text>
          </View>
          
          <InputField
            label="Department"
            value={department}
            onChangeText={handleDepartmentChange}
            placeholder="e.g., Computer Science"
            icon="library"
          />
          
          <InputField
            label="Year"
            value={year}
            onChangeText={handleYearChange}
            placeholder="e.g., 3rd Year"
            icon="calendar"
          />
          
          <InputField
            label="Location"
            value={location}
            onChangeText={handleLocationChange}
            placeholder="e.g., Main Campus"
            icon="location"
          />
        </View>

        {/* Contact Info Section */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
          <View className="flex-row items-center mb-4">
            <Ionicons name="call-outline" size={22} color="#0D9488" />
            <Text className="text-lg font-bold text-gray-800 ml-2">Contact Info</Text>
          </View>
          
          <InputField
            label="Phone Number"
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder="Enter phone number"
            icon="call"
            keyboardType="phone-pad"
          />
          
          <InputField
            label="Website / Portfolio"
            value={website}
            onChangeText={handleWebsiteChange}
            placeholder="https://yourwebsite.com"
            icon="globe"
            keyboardType="url"
          />
        </View>

        {/* Skills Section */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
          <SectionHeader 
            title="Skills" 
            icon="star-outline" 
            onAdd={() => setShowSkillModal(true)} 
          />
          
          <View className="flex-row flex-wrap">
            {skills.length > 0 ? (
              skills.map((skill, index) => (
                <TouchableOpacity 
                  key={index}
                  onPress={() => removeSkill(skill)}
                  className="bg-teal-50 border border-teal-200 px-4 py-2 rounded-full mr-2 mb-2 flex-row items-center"
                >
                  <Text className="text-teal-700 font-medium text-sm">{skill}</Text>
                  <Ionicons name="close" size={16} color="#0D9488" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              ))
            ) : (
              <Text className="text-gray-400 italic">No skills added yet. Tap + to add.</Text>
            )}
          </View>
        </View>

        {/* Experience Section */}
        <View className="bg-white rounded-2xl p-5 mb-4 shadow-sm shadow-black/5">
          <SectionHeader 
            title="Experience" 
            icon="briefcase-outline" 
            onAdd={() => openExperienceModal()} 
          />
          
          {experience.length > 0 ? (
            experience.map((exp, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => openExperienceModal(index)}
                className="flex-row mb-4 bg-gray-50 rounded-xl p-4"
              >
                <View className="w-12 h-12 rounded-lg bg-teal-100 justify-center items-center mr-3">
                  <Ionicons name="briefcase" size={24} color="#0D9488" />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-gray-800">{exp.title}</Text>
                  <Text className="text-gray-600">{exp.company}</Text>
                  <Text className="text-gray-400 text-sm">{exp.duration}</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => deleteExperience(index)}
                  className="p-2"
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          ) : (
            <Text className="text-gray-400 italic">No experience added yet. Tap + to add.</Text>
          )}
        </View>

        {/* Education Section */}
        <View className="bg-white rounded-2xl p-5 mb-6 shadow-sm shadow-black/5">
          <SectionHeader 
            title="Education" 
            icon="school-outline" 
            onAdd={() => openEducationModal()} 
          />
          
          {education.length > 0 ? (
            education.map((edu, index) => (
              <TouchableOpacity 
                key={index}
                onPress={() => openEducationModal(index)}
                className="flex-row mb-4 bg-gray-50 rounded-xl p-4"
              >
                <View className="w-12 h-12 rounded-lg bg-purple-100 justify-center items-center mr-3">
                  <Ionicons name="school" size={24} color="#8B5CF6" />
                </View>
                <View className="flex-1">
                  <Text className="font-bold text-gray-800">{edu.degree}</Text>
                  <Text className="text-gray-600">{edu.school}</Text>
                  <Text className="text-gray-400 text-sm">{edu.year}</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => deleteEducation(index)}
                  className="p-2"
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          ) : (
            <Text className="text-gray-400 italic">No education added yet. Tap + to add.</Text>
          )}
        </View>

        {/* Interests Section */}
        <View className="bg-white rounded-2xl p-5 mb-6 shadow-sm shadow-black/5">
          <SectionHeader 
            title="Interests" 
            icon="heart-outline" 
            onAdd={() => setShowInterestModal(true)} 
          />
          
          <View className="flex-row flex-wrap">
            {interests.length > 0 ? (
              interests.map((interest, index) => (
                <TouchableOpacity 
                  key={index}
                  onPress={() => removeInterest(interest)}
                  className="bg-pink-50 border border-pink-200 px-4 py-2 rounded-full mr-2 mb-2 flex-row items-center"
                >
                  <Text className="text-pink-700 font-medium text-sm">{interest}</Text>
                  <Ionicons name="close" size={16} color="#EC4899" style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              ))
            ) : (
              <Text className="text-gray-400 italic">No interests added yet. Tap + to add.</Text>
            )}
          </View>
        </View>

        <View className="h-10" />
      </ScrollView>

      {/* Skill Modal */}
      <Modal
        visible={showSkillModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSkillModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-gray-800">Add Skill</Text>
              <TouchableOpacity onPress={() => setShowSkillModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-200 px-4 mb-4">
              <TextInput
                className="flex-1 py-4 text-base text-gray-800"
                value={newSkill}
                onChangeText={setNewSkill}
                placeholder="Enter a skill (e.g., JavaScript)"
                placeholderTextColor="#9CA3AF"
                autoFocus
              />
            </View>
            
            <TouchableOpacity 
              onPress={() => { addSkill(); setShowSkillModal(false); }}
              className="bg-teal-500 py-4 rounded-xl"
            >
              <Text className="text-white font-bold text-center text-lg">Add Skill</Text>
            </TouchableOpacity>
            
            <View className="h-8" />
          </View>
        </View>
      </Modal>

      {/* Experience Modal */}
      <Modal
        visible={showExperienceModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowExperienceModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-gray-800">
                {editingExpIndex !== null ? 'Edit Experience' : 'Add Experience'}
              </Text>
              <TouchableOpacity onPress={() => setShowExperienceModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField
                label="Title *"
                value={expTitle}
                onChangeText={setExpTitle}
                placeholder="e.g., Software Developer Intern"
              />
              
              <InputField
                label="Company / Organization *"
                value={expCompany}
                onChangeText={setExpCompany}
                placeholder="e.g., Tech Company"
              />
              
              <InputField
                label="Duration"
                value={expDuration}
                onChangeText={setExpDuration}
                placeholder="e.g., Jan 2024 - Present"
              />
              
              <InputField
                label="Description"
                value={expDescription}
                onChangeText={setExpDescription}
                placeholder="Describe your role and achievements..."
                multiline
              />
              
              <TouchableOpacity 
                onPress={saveExperience}
                className="bg-teal-500 py-4 rounded-xl mb-4"
              >
                <Text className="text-white font-bold text-center text-lg">
                  {editingExpIndex !== null ? 'Save Changes' : 'Add Experience'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
            
            <View className="h-4" />
          </View>
        </View>
      </Modal>

      {/* Education Modal */}
      <Modal
        visible={showEducationModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEducationModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-gray-800">
                {editingEduIndex !== null ? 'Edit Education' : 'Add Education'}
              </Text>
              <TouchableOpacity onPress={() => setShowEducationModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField
                label="Degree *"
                value={eduDegree}
                onChangeText={setEduDegree}
                placeholder="e.g., Bachelor of Technology"
              />
              
              <InputField
                label="School / University *"
                value={eduSchool}
                onChangeText={setEduSchool}
                placeholder="e.g., State University"
              />
              
              <InputField
                label="Year"
                value={eduYear}
                onChangeText={setEduYear}
                placeholder="e.g., 2022 - 2026"
              />
              
              <InputField
                label="Description"
                value={eduDescription}
                onChangeText={setEduDescription}
                placeholder="Major, achievements, activities..."
                multiline
              />
              
              <TouchableOpacity 
                onPress={saveEducation}
                className="bg-teal-500 py-4 rounded-xl mb-4"
              >
                <Text className="text-white font-bold text-center text-lg">
                  {editingEduIndex !== null ? 'Save Changes' : 'Add Education'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
            
            <View className="h-4" />
          </View>
        </View>
      </Modal>

      {/* Interest Modal */}
      <Modal
        visible={showInterestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowInterestModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-gray-800">Add Interest</Text>
              <TouchableOpacity onPress={() => setShowInterestModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <View className="flex-row items-center bg-gray-50 rounded-xl border border-gray-200 px-4 mb-4">
              <TextInput
                className="flex-1 py-4 text-base text-gray-800"
                value={newInterest}
                onChangeText={setNewInterest}
                placeholder="Enter an interest (e.g., Technology, Music)"
                placeholderTextColor="#9CA3AF"
                autoFocus
              />
            </View>
            
            <TouchableOpacity 
              onPress={() => { addInterest(); setShowInterestModal(false); }}
              className="bg-teal-500 py-4 rounded-xl"
            >
              <Text className="text-white font-bold text-center text-lg">Add Interest</Text>
            </TouchableOpacity>
            
            <View className="h-8" />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
