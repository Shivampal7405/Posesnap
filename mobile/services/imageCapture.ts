import type { Camera } from 'react-native-vision-camera'
import { File } from 'expo-file-system'

export async function capturePhoto(
  cameraRef: React.RefObject<Camera | null>,
): Promise<{ uri: string; base64?: string } | null> {
  try {
    const photo = await cameraRef.current?.takePhoto({ flash: 'auto' })
    if (!photo?.path) return null

    const uri = 'file://' + photo.path
    const file = new File(uri)
    const base64 = await file.base64()

    return { uri, base64 }
  } catch {
    return null
  }
}

export async function generateBeforeAfterCard(
  photoUri: string,
  _sceneType: string,
): Promise<string | null> {
  // For Phase 1, return the photo URI directly.
  // Full canvas compositing (left ghost + right photo) requires Skia off-screen,
  // which is wired in the PoseOverlay component during Phase 2.
  return photoUri
}
