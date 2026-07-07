// services/reelCapture.ts
// Records a short guided video "reel" using react-native-vision-camera, stepping
// the user through a sequence of instructions while it records.
//
// NOTE: the <Camera> must be mounted with `video={true}` for recording to work.

import type { Camera } from 'react-native-vision-camera'

export interface ReelSequence {
  id: string
  name: string
  instructions: string[] // step-by-step guidance shown during recording
  durationMs: number
  fps: number
}

export const REEL_SEQUENCES: ReelSequence[] = [
  {
    id: 'walk_turn',
    name: 'Walk & Turn',
    instructions: [
      'Start walking toward camera',
      'At center, turn to face camera',
      'Stop and hold pose',
    ],
    durationMs: 4000,
    fps: 30,
  },
  {
    id: 'spin_stop',
    name: 'Spin & Stop',
    instructions: ['Arms out, begin spinning', 'One full rotation', 'Stop facing camera, smile'],
    durationMs: 3000,
    fps: 30,
  },
  {
    id: 'candid_walk',
    name: 'Candid Walk',
    instructions: ['Walk naturally, look away', 'Glance at camera', 'Keep walking past'],
    durationMs: 5000,
    fps: 30,
  },
  {
    id: 'hair_flip',
    name: 'Hair Flip',
    instructions: ['Look down, hair forward', 'Flip hair back dramatically', 'Look up at camera'],
    durationMs: 3000,
    fps: 30,
  },
]

// Records a reel and resolves with the local file path (or null on failure).
export async function recordReel(
  cameraRef: React.RefObject<Camera | null>,
  sequence: ReelSequence,
  onProgress: (step: number, instruction: string) => void,
): Promise<string | null> {
  const camera = cameraRef.current
  if (!camera) return null

  return new Promise<string | null>((resolve) => {
    let settled = false
    const settle = (value: string | null) => {
      if (!settled) {
        settled = true
        resolve(value)
      }
    }

    try {
      camera.startRecording({
        onRecordingFinished: (video) => settle(video.path),
        onRecordingError: (error) => {
          console.error('Reel recording error:', error)
          settle(null)
        },
      })
    } catch (err) {
      console.error('Reel start failed:', err)
      settle(null)
      return
    }

    // Drive the on-screen instructions, then stop recording.
    void (async () => {
      const stepDuration = sequence.durationMs / sequence.instructions.length
      for (let i = 0; i < sequence.instructions.length; i++) {
        onProgress(i, sequence.instructions[i])
        await new Promise((r) => setTimeout(r, stepDuration))
      }
      try {
        await camera.stopRecording()
      } catch (err) {
        console.warn('stopRecording failed:', err)
        settle(null)
      }
    })()
  })
}

// Saves a recorded reel to the device gallery.
export async function saveReelToGallery(path: string): Promise<boolean> {
  try {
    const MediaLibrary = await import('expo-media-library')
    const { status } = await MediaLibrary.requestPermissionsAsync()
    if (status !== 'granted') return false
    const uri = path.startsWith('file://') ? path : 'file://' + path
    await MediaLibrary.saveToLibraryAsync(uri)
    return true
  } catch {
    return false
  }
}
