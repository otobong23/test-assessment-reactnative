import { View, Text } from 'react-native'
import {useRef, useEffect} from 'react'
import LottieView from 'lottie-react-native'
import { useRouter } from 'expo-router';


const SplashScreenComponent = () => {
   const router = useRouter()
   const animationRef = useRef<LottieView>(null)
   useEffect(() => {
      animationRef.current?.play()
   },[])
  return (
    <View style={{flex: 1, backgroundColor: '#1a1a1a'}}>
      <LottieView
      source={require('../assets/animates/Splash-Screen.json')}
      style={{ flex: 1 }}
      autoPlay
      loop={false}
      onAnimationFinish={async() => {
         router.replace('/')
      }}
      />
    </View>
  )
}

export default SplashScreenComponent