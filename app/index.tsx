import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React from 'react'
import ParallaxScrollView from '@/components/ParallaxScrollView'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { useRouter } from 'expo-router'
import { usePushNotifications } from '@/hooks/usePushNotification'

const index = () => {
  const router = useRouter()
  const { expoPushToken, notification } = usePushNotifications()
  const data = JSON.stringify(notification, undefined, 2)
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }>

        <View>
          <Text>notification: {data ?? 'null'}</Text>
          <Text>expoPushToken: {expoPushToken?.data ?? 'null'}</Text>
        </View>
        
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Home Screen</ThemedText>
      </ThemedView>
      <TouchableOpacity
        className={`rounded-xl mb-4 mx-4 p-3 items-center bg-gray-400`}
        onPress={() => { router.push('/(tabs)') }}
      >
        <View className="flex-row items-center">
          <Text className="mr-2 text-base font-medium text-white">Go To Tabs</Text>
        </View>
      </TouchableOpacity>
    </ParallaxScrollView>
  )
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
});


export default index