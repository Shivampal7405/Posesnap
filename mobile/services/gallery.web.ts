// Web stub — expo-media-library has no web support.
// Metro picks this file automatically when bundling for web.

export async function saveToGallery(_uri: string): Promise<boolean> {
  return false
}

export async function shareFile(uri: string): Promise<void> {
  // On web, open the file URL in a new tab as a download
  const a = document.createElement('a')
  a.href = uri
  a.download = 'posesnap.jpg'
  a.click()
}
