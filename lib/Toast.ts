import Toast, { ToastType } from "react-native-toast-message";

interface showToastPropType {
   type: ToastType;
   text1: string;
   text2: string;
   visibilityTime?: number;
}
export const showToast = (prop: showToastPropType) => {
   Toast.show({
      ...prop,
      position: "bottom",
      visibilityTime: prop.visibilityTime ?? 3000,
      autoHide: true,
      topOffset: 50,
      bottomOffset: 60
   })
}