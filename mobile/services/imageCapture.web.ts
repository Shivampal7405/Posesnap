// Web stub — react-native-vision-camera and expo-file-system have no web support.
import type { Camera } from 'react-native-vision-camera'

export async function capturePhoto(
  _cameraRef: React.RefObject<Camera | null>,
): Promise<{ uri: string } | null> {
  return null
}

export async function generateBeforeAfterCard(
  photoUri: string,
  _sceneType: string,
): Promise<string | null> {
  return photoUri
}
