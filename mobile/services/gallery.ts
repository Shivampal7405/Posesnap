// Native implementation — Metro uses this for iOS/Android.
// For web, Metro picks gallery.web.ts automatically.
import * as MediaLibrary from 'expo-media-library'
import * as Sharing from 'expo-sharing'

export async function saveToGallery(uri: string): Promise<boolean> {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync()
    if (status !== 'granted') return false
    await MediaLibrary.saveToLibraryAsync(uri)
    return true
  } catch {
    return false
  }
}

export async function shareFile(uri: string): Promise<void> {
  const available = await Sharing.isAvailableAsync()
  if (!available) return
  await Sharing.shareAsync(uri, {
    mimeType: 'image/jpeg',
    dialogTitle: 'Share your PoseSnap',
  })
}
