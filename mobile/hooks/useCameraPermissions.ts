import { useEffect, useState } from 'react'
import { Platform } from 'react-native'
import { Camera } from 'react-native-vision-camera'

export type PermissionStatus = 'loading' | 'granted' | 'denied'

export function useCameraPermissions() {
  const [cameraStatus, setCameraStatus] = useState<PermissionStatus>('loading')
  const [mediaStatus, setMediaStatus] = useState<PermissionStatus>('loading')

  useEffect(() => {
    async function request() {
      const status = await Camera.requestCameraPermission()
      setCameraStatus(status === 'granted' ? 'granted' : 'denied')
    }
    request()
  }, [])

  const requestMediaPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'web') {
      setMediaStatus('granted')
      return true
    }
    // Lazy import — keeps expo-media-library off the web bundle entirely
    const MediaLibrary = await import('expo-media-library')
    const { status } = await MediaLibrary.requestPermissionsAsync()
    const granted = status === 'granted'
    setMediaStatus(granted ? 'granted' : 'denied')
    return granted
  }

  return { cameraStatus, mediaStatus, requestMediaPermission }
}
