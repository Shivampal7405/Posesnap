import type { Camera } from 'react-native-vision-camera'
import { File } from 'expo-file-system'

export async function captureFrameBase64(
  cameraRef: React.RefObject<Camera | null>,
): Promise<string | null> {
  try {
    const photo = await cameraRef.current?.takePhoto()
    if (!photo?.path) return null

    const file = new File('file://' + photo.path)
    return await file.base64()
  } catch {
    return null
  }
}
