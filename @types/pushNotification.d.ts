import { ExpoPushToken, Notification } from "expo-notifications";

interface PushNotificationState {
   notification?: Notification;
   expoPushToken?: ExpoPushToken;
}