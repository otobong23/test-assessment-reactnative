import React, { FC, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Appearance,
  Modal
} from 'react-native';
import { generateHealthReportPDF } from '@/lib/pdfGenerator';
import { mockHealthData } from '@/constants/PDF_MockData';
import Ionicons from '@expo/vector-icons/Ionicons';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useFitbitApi } from "@/hooks/useFitbitApi";
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { showToast } from '@/lib/Toast';
import Toast from 'react-native-toast-message';
import { useRouter } from 'expo-router';

// Icons using emoji for React Native compatibility
const Icons = (size: number = 20, color: string = '#3B82F6') => ({
  Settings: <Ionicons name="settings-sharp" size={size} color={color} />,
  Activity: <AntDesign name="barschart" size={size} color={color} />,
  Heart: <FontAwesome5 name="heart" size={size} color={color} />,
  Brain: <MaterialCommunityIcons name="brain" size={size} color={color} />,
  Smartphone: <Feather name="smartphone" size={size} color={color} />,
  Download: <Feather name="download-cloud" size={size} color={color} />,
  Bell: <Feather name="bell" size={size} color={color} />,
  Shield: <Feather name="shield" size={size} color={color} />,
  Moon: <Ionicons name="moon" size={size} color={color} />,
  Sun: <Ionicons name="sunny" size={size} color={color} />,
  ArrowRight: <FontAwesome6 name="arrow-right-long" size={size} color={color} />,
  CheckMark: <Ionicons name="checkmark-sharp" size={size} color={color} />,
  file: <Feather name="file-text" size={size} color={color} />,
  warning: <Ionicons name="warning" size={size} color={color} />,
  logout: <Feather name="log-out" size={size} color={color} />
});

const Settings = () => {
  const router = useRouter()
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [dataSharing, setDataSharing] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const { removeStoredTokens } = useFitbitApi();

  // Theme colors based on dark mode
  const theme = {
    background: darkMode ? 'bg-gray-900' : 'bg-gray-50',
    cardBackground: darkMode ? 'bg-gray-800' : 'bg-white',
    headerBackground: darkMode ? 'bg-gray-800' : 'bg-white',
    primaryText: darkMode ? 'text-white' : 'text-gray-900',
    secondaryText: darkMode ? 'text-gray-300' : 'text-gray-500',
    metricBackground: darkMode ? 'bg-gray-700' : 'bg-gray-50',
    border: darkMode ? 'border-gray-700' : 'border-gray-200',
    divider: darkMode ? 'bg-gray-700' : 'bg-gray-200',
    iconColor: darkMode ? '#E5E7EB' : '#6B7280',
    primaryIconColor: darkMode ? '#60A5FA' : '#3B82F6'
  };

  // Initialize dark mode state based on current system appearance
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedMode = await AsyncStorage.getItem('darkMode');
        if (savedMode !== null) {
          setDarkMode(JSON.parse(savedMode));
        } else {
          // Fallback to system theme
          setDarkMode(Appearance.getColorScheme() === 'dark');
        }
      } catch (error) {
        setDarkMode(Appearance.getColorScheme() === 'dark');
      }
    };
    loadThemePreference();
  }, []);

  const toggleLightDarkMode = async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    await AsyncStorage.setItem('darkMode', JSON.stringify(newMode));
    showToast({
      type: 'success',
      text1: 'Theme changed',
      text2: `Switched to ${newMode ? 'dark' : 'light'} mode successfully`
    });
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [savedDataShareMode, savedNotificationMode] = await Promise.all([
          AsyncStorage.getItem('dataSharing'),
          AsyncStorage.getItem('notifications'),
        ])
        if (savedDataShareMode && savedNotificationMode) {
          setDataSharing(JSON.parse(savedDataShareMode))
          setNotifications(JSON.parse(savedNotificationMode))
        }
        loadData()
      } catch (e) {
        console.log(e)
      }
    }
  }, [])

  const toggleDataShare = async () => {
    const toggle = !dataSharing
    setDataSharing(toggle)
    await AsyncStorage.setItem('dataSharing', JSON.stringify(toggle))
  }

  const togglePushNotification = async () => {
    const toggle = !notifications
    setNotifications(toggle)
    await AsyncStorage.setItem('notifications', JSON.stringify(toggle))
  }

  const handleLogoutPress = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = async () => {
    try {
      await removeStoredTokens();
      setShowLogoutModal(false);
      router.replace("/");
    } catch (error) {
      console.error("Failed to log out:", error);
      showToast({
        type: 'error',
        text1: 'Logout Failed',
        text2: 'There was a problem logging you out. Please try again.'
      });
    }
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  const handleGeneratePDF = async () => {
    setIsGeneratingPDF(true);

    try {
      await generateHealthReportPDF(mockHealthData);
      showToast({
        type: 'success',
        text1: 'PDF Generated Successfully',
        text2: 'Your health report has been saved and shared.'
      });
    } catch (error) {
      showToast({
        type: 'error',
        text1: 'Error Generating PDF',
        text2: 'There was a problem generating your health report. Please try again.'
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const healthMetrics = [
    {
      label: 'Heart Rate',
      value: '72',
      unit: 'bpm',
      icon: Icons(24, '#EF4444').Heart,
      color: darkMode ? 'bg-red-900/30' : 'bg-red-100'
    },
    {
      label: 'Sleep',
      value: '7h 32m',
      unit: '',
      icon: Icons(24, '#8B5CF6').Brain,
      color: darkMode ? 'bg-purple-900/30' : 'bg-purple-100'
    },
    {
      label: 'Steps',
      value: '8,247',
      unit: '',
      icon: Icons(24, '#10B981').Activity,
      color: darkMode ? 'bg-green-900/30' : 'bg-green-100'
    },
    {
      label: 'HRV',
      value: '45',
      unit: 'ms',
      icon: Icons(24, '#06B6D4').Smartphone,
      color: darkMode ? 'bg-cyan-900/30' : 'bg-cyan-100'
    },
  ];

  const SettingItem: FC<settingsPropType> = ({
    title,
    description,
    icon,
    value,
    onValueChange
  }) => (
    <View className="flex-row items-center gap-2 px-1 py-4">
      <View className="flex-row items-center flex-1">
        <Text className="mr-3 text-xl">{icon}</Text>
        <View className="flex-1">
          <Text className={`mb-1 text-base font-medium ${theme.primaryText}`}>{title}</Text>
          <Text className={`text-sm leading-5 ${theme.secondaryText}`}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: darkMode ? '#374151' : '#E5E7EB',
          true: darkMode ? '#60A5FA' : '#3B82F6'
        }}
        thumbColor={value ? '#FFFFFF' : (darkMode ? '#6B7280' : '#9CA3AF')}
      />
    </View>
  );

  return (
    <ScrollView className={`flex-1 ${theme.background}`}>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleLogoutCancel}
      >
        <View className="items-center justify-center flex-1 px-6 bg-black/50">
          <View className={`${theme.cardBackground} rounded-2xl p-6 w-full max-w-sm shadow-lg`}>
            {/* Warning Icon */}
            <View className="items-center mb-4">
              <View className={`w-16 h-16 rounded-full ${darkMode ? 'bg-red-900/30' : 'bg-red-100'} items-center justify-center mb-3`}>
                {Icons(32, '#EF4444').warning}
              </View>
              <Text className={`text-xl font-bold ${theme.primaryText} text-center`}>
                Confirm Logout
              </Text>
            </View>

            {/* Message */}
            <Text className={`${theme.secondaryText} text-center mb-6 leading-5`}>
              Are you sure you want to logout? You'll need to sign in again to access your health data and continue tracking.
            </Text>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                className={`flex-1 py-3 px-4 rounded-xl ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} border`}
                onPress={handleLogoutCancel}
              >
                <Text className={`${theme.primaryText} font-medium text-center`}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={`flex-1 py-3 px-4 rounded-xl ${darkMode ? 'bg-red-600' : 'bg-red-500'}`}
                onPress={handleLogoutConfirm}
              >
                <Text className="font-medium text-center text-white">
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      

      {/* Header */}
      <View className={`flex-row items-center px-5 pb-6 ${theme.headerBackground} pt-14`}>
        <View className={`items-center justify-center w-12 h-12 mr-3 ${darkMode ? 'bg-blue-600' : 'bg-blue-500'} rounded-xl`}>
          <Text className="flex items-center text-2xl">
            {Icons(24, 'white').Settings}
          </Text>
        </View>
        <View className="flex-1">
          <Text className={`sticky mb-1 text-2xl font-bold ${theme.primaryText}`}>Settings</Text>
          <Text className={`text-base ${theme.secondaryText}`}>
            Manage your health app preferences and data
          </Text>
        </View>
      </View>

      {/* Current Health Status Card */}
      <View className={`p-5 mx-5 my-4 ${theme.cardBackground} shadow-sm rounded-2xl ${darkMode ? 'shadow-gray-900/20' : ''}`}>
        <View className="mb-4">
          <Text className={`mb-2 text-lg font-semibold ${theme.primaryText} flex items-center`}>
            {Icons(20, theme.primaryIconColor).Activity} Current Health Snapshot
          </Text>
          <Text className={`text-sm ${theme.secondaryText}`}>
            Your latest health metrics from today's check-in
          </Text>
        </View>

        {/* Health Metrics Grid */}
        <View className="flex-row flex-wrap gap-3 mb-5">
          {healthMetrics.map((metric) => (
            <View key={metric.label} className={`flex-1 min-w-[45%] items-center p-4 ${theme.metricBackground} rounded-xl`}>
              <View className={`w-14 h-14 rounded-full ${metric.color} justify-center items-center mb-2`}>
                <Text className="flex items-center justify-center text-lg">{metric.icon}</Text>
              </View>
              <Text className={`mb-1 text-xl font-bold ${theme.primaryText}`}>
                {metric.value}
              </Text>
              <Text className={`text-xs text-center ${theme.secondaryText}`}>
                {metric.label} {metric.unit}
              </Text>
            </View>
          ))}
        </View>

        {/* Health Status Badge */}
        <View className={`flex-row items-center p-4 ${darkMode ? 'border-red-800 bg-red-900/20' : 'border-red-200 bg-red-50'} border rounded-xl`}>
          <View className={`px-2 py-1 mr-3 ${darkMode ? 'bg-red-600' : 'bg-red-500'} rounded`}>
            <Text className="text-xs font-medium text-white">Unwell</Text>
          </View>
          <View className="flex-1">
            <Text className={`mb-1 text-sm font-medium ${theme.primaryText}`}>
              Health Status: You May Be Unwell (49% confidence)
            </Text>
            <Text className={`text-xs ${theme.secondaryText}`}>
              Based on your recent check-in responses
            </Text>
          </View>
        </View>
      </View>

      {/* PDF Generation Card */}
      <View className={`p-5 mx-5 mb-4 ${theme.cardBackground} shadow-sm rounded-2xl ${darkMode ? 'shadow-gray-900/20' : ''}`}>
        <View className="mb-4">
          <Text className={`flex items-center mb-2 text-lg font-semibold ${theme.primaryText}`}>
            <Text className='flex items-center'>{Icons(20, theme.primaryIconColor).file}</Text> Health Report Generation
          </Text>
          <Text className={`text-sm ${theme.secondaryText}`}>
            Generate and download comprehensive PDF reports of your health data
          </Text>
        </View>

        <View className={`p-4 ${theme.metricBackground} rounded-xl`}>
          <View className="mb-4">
            <Text className={`mb-2 text-base font-medium ${theme.primaryText}`}>
              Wellness Check-in Summary
            </Text>
            <Text className={`mb-3 text-sm leading-5 ${theme.secondaryText}`}>
              Includes your latest check-in responses, vital signs, AI health insights, and wellness recommendations.
            </Text>

            {/* Feature Badges */}
            <View className="flex-row flex-wrap gap-2 mb-4">
              {['General Wellbeing', 'Physical Symptoms', 'Daily Functionality', 'Vital Signs', 'AI Insights'].map((badge) => (
                <View key={badge} className={`px-3 py-1 ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'} border rounded-md`}>
                  <Text className={`text-xs ${theme.secondaryText}`}>{badge}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Download Button */}
          <TouchableOpacity
            className={`${darkMode ? 'bg-blue-600' : 'bg-blue-500'} rounded-xl p-3 items-center ${isGeneratingPDF ? 'opacity-60' : ''}`}
            onPress={handleGeneratePDF}
            disabled={isGeneratingPDF}
          >
            {isGeneratingPDF ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text className="ml-2 text-sm font-medium text-white">Generating...</Text>
              </View>
            ) : (
              <View className="flex-row items-center">
                <Text className="mr-2 text-base">{Icons(24, 'white').Download}</Text>
                <Text className="text-sm font-medium text-white">Download PDF</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* App Preferences Card */}
      <View className={`p-5 mx-5 mb-4 ${theme.cardBackground} shadow-sm rounded-2xl ${darkMode ? 'shadow-gray-900/20' : ''}`}>
        <View className="mb-4">
          <Text className={`flex items-center mb-2 text-lg font-semibold ${theme.primaryText}`}>
            <Text className='flex items-center'>{Icons(20, theme.primaryIconColor).Bell}</Text> App Preferences
          </Text>
          <Text className={`text-sm ${theme.secondaryText}`}>
            Customize your app experience and notification settings
          </Text>
        </View>

        <SettingItem
          title="Push Notifications"
          description="Receive reminders for daily check-ins and health updates"
          icon={Icons(20, theme.iconColor).Bell}
          value={notifications}
          onValueChange={togglePushNotification}
        />

        <View className={`h-px mx-1 my-2 ${theme.divider}`} />

        <SettingItem
          title="Dark Mode"
          description="Switch to dark theme for better viewing in low light"
          icon={darkMode ? Icons(20, theme.iconColor).Moon : Icons(20, theme.iconColor).Sun}
          value={darkMode}
          onValueChange={toggleLightDarkMode}
        />
      </View>

      {/* Privacy & Data Card */}
      <View className={`p-5 mx-5 mb-6 ${theme.cardBackground} shadow-sm rounded-2xl ${darkMode ? 'shadow-gray-900/20' : ''}`}>
        <View className="mb-4">
          <Text className={`flex items-center mb-2 text-lg font-semibold ${theme.primaryText}`}>
            <Text className='flex items-center'>{Icons(20, theme.primaryIconColor).Shield}</Text> Privacy & Data
          </Text>
          <Text className={`text-sm ${theme.secondaryText}`}>
            Control how your health data is stored and shared
          </Text>
        </View>

        <SettingItem
          title="Anonymous Data Sharing"
          description="Help improve our AI by sharing anonymized health trends"
          icon={Icons(20, theme.iconColor).Shield}
          value={dataSharing}
          onValueChange={toggleDataShare}
        />
      </View>

      <TouchableOpacity
        className={`${darkMode ? 'bg-red-600' : 'bg-red-500'} rounded-xl mb-4 mx-4 p-3 items-center`}
        onPress={handleLogoutPress}
      >
        <View className="flex-row items-center">
          <Text className="mr-2 text-base font-medium text-white">Logout</Text>
          <Text className="text-base">{Icons(24, 'white').logout}</Text>
        </View>
      </TouchableOpacity>
      <Toast />
    </ScrollView>
  );
};

export default Settings;