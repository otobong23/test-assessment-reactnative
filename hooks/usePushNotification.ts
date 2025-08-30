import { useState, useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { PushNotificationState } from '@/@types/pushNotification';
import { showToast } from '@/lib/Toast';

/**
 * @author Miracle Boniface
 * @description This code implements a React Native custom hook for handling push notifications using Expo's notification system.
 * @function usePushNotifications
 * @returns {PushNotificationState}
 */
export const usePushNotifications = (): PushNotificationState => {
   Notifications.setNotificationHandler({
      handleNotification: async () => ({
         shouldPlaySound: false,
         shouldSetBadge: true,
         shouldShowBanner: true,
         shouldShowList: true,
      })
   })

   const [expoPushToken, setExpoPushToken] = useState<Notifications.ExpoPushToken | undefined>();
   const [notification, setNotification] = useState<Notifications.Notification | undefined>()

   const notificationListener = useRef<Notifications.EventSubscription | null>(null)
   const responseListener = useRef<Notifications.EventSubscription | null>(null)

   async function registerForPushNotificationsAsync() {
      let token;
      if (Device.isDevice) {
         const { status: existingStatus } = await Notifications.getPermissionsAsync();
         let finalStatus = existingStatus;
         if (existingStatus !== "granted") {
            const { status } = await Notifications.requestPermissionsAsync()
            finalStatus = status
         }
         if (finalStatus !== "granted") {
            showToast({type: 'error', text1: 'Request Error', text2:'Permission not granted to get push token for push notification!', visibilityTime: 1000});
            return
         }
         const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
         if (!projectId) {
            showToast({type: 'error', text1: 'project ID', text2:'Project ID not found'});
            return
         }
         token = await Notifications.getExpoPushTokenAsync({ projectId })

         if (Platform.OS === 'android') {
            Notifications.setNotificationChannelAsync("default", {
               name: "default",
               importance: Notifications.AndroidImportance.MAX,
               vibrationPattern: [0, 250, 250, 250],
               lightColor: "#FF231F7C"
            })
         }
         return token
      } else {
         console.log('Error: please use a physical device')
      }
   }

   useEffect(() => {
      registerForPushNotificationsAsync().then(token => {
         setExpoPushToken(token);
      })

      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
         setNotification(notification)
      })

      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
         console.log(response)
      })

      function removeNotificationSubscription(subscription: Notifications.EventSubscription): void {
         subscription.remove()
      }

      return () => {
         removeNotificationSubscription(notificationListener.current!)
         removeNotificationSubscription(responseListener.current!)
      }
   }, [])

   return {
      expoPushToken,
      notification
   }
}