import React, { useRef, useCallback, useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Linking,
  Pressable,
  Image,
  Modal,
  ActivityIndicator,
} from 'react-native'
import { Camera, useCameraDevice, useFrameProcessor } from 'react-native-vision-camera'
import { useResizePlugin } from 'vision-camera-resize-plugin'
import { useTensorflowModel } from 'react-native-fast-tflite'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { MaterialIcons } from '@expo/vector-icons'
import { useSharedValue } from 'react-native-reanimated'
import { File } from 'expo-file-system'

import { useUser } from '../../store/UserContext'
import { useCameraStore } from '../../store/CameraContext'
import { useSceneDetection } from '../../hooks/useSceneDetection'
import { useCameraPermissions } from '../../hooks/useCameraPermissions'
import { useHaptics } from '../../hooks/useHaptics'

import { SceneTag } from '../../components/camera/SceneTag'
import { FramingGuide } from '../../components/camera/FramingGuide'
import { CaptureButton } from '../../components/camera/CaptureButton'
import { PoseVariationSelector } from '../../components/camera/PoseVariationSelector'
import { PoseInstruction } from '../../components/camera/PoseInstruction'
import { PoseOverlay } from '../../components/camera/PoseOverlay'
import { MatchIndicator } from '../../components/camera/MatchIndicator'
import { LiveMatchBar } from '../../components/camera/LiveMatchBar'
import { GenderDetectionIndicator } from '../../components/camera/GenderDetectionIndicator'
import { ModeToggle, type CameraMode } from '../../components/camera/ModeToggle'
import { ReelSequenceSelector } from '../../components/camera/ReelSequenceSelector'
import { ReelRecordButton } from '../../components/camera/ReelRecordButton'
import { OutfitButton } from '../../components/camera/OutfitButton'
import { LandmarkDebugView } from '../../components/camera/LandmarkDebugView'

import { generateBeforeAfterCard } from '../../services/imageCapture'
import { saveToGallery, shareFile } from '../../services/gallery'
import { api } from '../../services/api'
import { recordStyleMatch } from '../../services/styleMemory'
import { repetitionDetector } from '../../lib/pose/repetitionDetector'
import { REEL_SEQUENCES, recordReel, saveReelToGallery } from '../../services/reelCapture'
import { getVibeById } from '../../lib/vibes'
import { POSE_TUNING } from '../../lib/pose/tuning'
import { COLORS } from '../../lib/constants'
import { AnimatedPress } from '../../components/shared/AnimatedPressable'
import type { PoseLandmarks } from '../../lib/mediapipe/types'

export default function CameraScreen() {
  const { deviceId, vibe, detectedGender, genderConfidence, updateDetectedGender } = useUser()
  const {
    sceneAnalysis,
    activePoseIndex,
    isOffline,
    setSceneAnalysis,
    setActivePoseIndex,
    activateOfflineMode,
    activePose,
  } = useCameraStore()
  
  const { cameraStatus } = useCameraPermissions()
  const { success } = useHaptics()
  const router = useRouter()

  const [capturing, setCapturing] = useState(false)
  const [lastPhoto, setLastPhoto] = useState<string | null>(null)
  const [showShareSheet, setShowShareSheet] = useState(false)
  const [cardUri, setCardUri] = useState<string | null>(null)
  const [facing, setFacing] = useState<'back' | 'front'>('back')
  
  const device = useCameraDevice(facing)
  const cameraRef = useRef<Camera>(null)
  
  const [matchScore, setMatchScore] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  const glowState =
    matchScore >= POSE_TUNING.MATCH_GREEN_THRESHOLD
      ? 'matched'
      : matchScore >= POSE_TUNING.MATCH_GOLD_THRESHOLD
        ? 'matching'
        : 'idle'

  // ── Camera mode (photo | reel) ──────────────────────────
  const [cameraMode, setCameraMode] = useState<CameraMode>('photo')
  const [selectedSequence, setSelectedSequence] = useState(REEL_SEQUENCES[0])
  const [isRecording, setIsRecording] = useState(false)
  const [reelStep, setReelStep] = useState(0)
  const [reelInstruction, setReelInstruction] = useState('')

  // ── Dev-only landmark debug overlay (triple-tap scene tag) ──
  const [debugMode, setDebugMode] = useState(false)

  // Load TFLite Model — empty delegate array = default CPU interpreter (safe on all devices).
  // Swap to ['android-gpu'] / ['core-ml'] later for hardware acceleration once verified on-device.
  const poseModel = useTensorflowModel(
    require('../../assets/models/pose_landmark_lite.tflite'),
    [],
  )
  const { resize } = useResizePlugin()

  // Model input dims captured for the worklet (tunable in lib/pose/tuning.ts).
  const MODEL_W = POSE_TUNING.MODEL_INPUT_WIDTH
  const MODEL_H = POSE_TUNING.MODEL_INPUT_HEIGHT

  // Shared value to pass native landmarks to PoseOverlay
  const liveLandmarks = useSharedValue<PoseLandmarks | null>(null)

  // CRITICAL: Do NOT store poseModel.model in a JS variable.
  // react-native-fast-tflite v3 HybridObjects lose NativeState when accessed
  // from JS thread. Access poseModel.model directly inside the worklet only.

  const toggleCameraFacing = () => {
    setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
  }

  // ── Reel recording ──────────────────────────────────────
  const handleReelStart = async () => {
    if (isRecording) return
    setIsRecording(true)
    setReelStep(0)
    try {
      const path = await recordReel(cameraRef, selectedSequence, (step, instruction) => {
        setReelStep(step)
        setReelInstruction(instruction)
      })
      if (path) await saveReelToGallery(path)
    } finally {
      setIsRecording(false)
      setReelStep(0)
      setReelInstruction('')
    }
  }

  const handleReelStop = () => {
    // Triggers onRecordingFinished, which resolves recordReel().
    cameraRef.current?.stopRecording?.()
  }

  // Fallback for Scene Detection (since vision camera frame isn't directly base64)
  // For production, scene detection might use a specific snapshot interval.
  const captureFrame = useCallback(async () => {
    if (!cameraRef.current) return null
    try {
      const photo = await cameraRef.current.takePhoto()
      // SDK 54 file API: read the captured JPEG as base64 for Gemini scene detection.
      const file = new File('file://' + photo.path)
      return await file.base64()
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    console.log('[DEBUG CameraScreen] cameraStatus:', cameraStatus, 'vibe:', vibe)
  }, [cameraStatus, vibe])

  useSceneDetection({
    enabled: cameraStatus === 'granted' && !!vibe,
    deviceId,
    vibe: vibe ?? 'cinematic',
    gender: detectedGender,
    facing,
    onSceneUpdate: setSceneAnalysis,
    onOffline: activateOfflineMode,
    onGenderDetected: updateDetectedGender,
    captureFrame,
  })

  // Frame Processor (Runs at 30-60 FPS natively)
  const frameProcessor = useFrameProcessor((frame) => {
    'worklet'
    // Access model directly inside worklet — NEVER store HybridObject on JS thread.
    const model = poseModel.model
    if (model == null || capturing) return

    try {
      // Resize frame to the model input size for BlazePose
      const resized = resize(frame, {
        scale: { width: MODEL_W, height: MODEL_H },
        pixelFormat: 'rgb',
        dataType: 'float32'
      })

      // Run the model (blocking execution on worklet thread).
      const outputs = (model as any).runSync?.([resized.buffer as ArrayBuffer])
      if (!outputs || !outputs[0]) {
        liveLandmarks.value = null
        return
      }

      // BlazePose outputs multiple tensors. Tensor 0 is the 195 landmark values
      // (39 landmarks x [x, y, z, visibility, presence]); wrap the raw buffer.
      const rawLandmarks = new Float32Array(outputs[0])
      
      if (!rawLandmarks || rawLandmarks.length < 165) {
        liveLandmarks.value = null
        return
      }

      // Helper to safely extract a landmark mapped to 0-1 range.
      const getJoint = (idx: number) => {
        const rawX = rawLandmarks[idx * 5] / MODEL_W
        return {
          x: facing === 'front' ? 1 - rawX : rawX,
          y: rawLandmarks[idx * 5 + 1] / MODEL_H,
          z: rawLandmarks[idx * 5 + 2] / MODEL_W,
          visibility: rawLandmarks[idx * 5 + 3]
        }
      }

      const landmarks: PoseLandmarks = {
        nose: getJoint(0),
        leftEye: getJoint(2),
        rightEye: getJoint(5),
        leftEar: getJoint(7),
        rightEar: getJoint(8),
        leftShoulder: getJoint(11),
        rightShoulder: getJoint(12),
        leftElbow: getJoint(13),
        rightElbow: getJoint(14),
        leftWrist: getJoint(15),
        rightWrist: getJoint(16),
        leftHip: getJoint(23),
        rightHip: getJoint(24),
        leftKnee: getJoint(25),
        rightKnee: getJoint(26),
        leftAnkle: getJoint(27),
        rightAnkle: getJoint(28),
      }

      liveLandmarks.value = landmarks
    } catch {
      liveLandmarks.value = null
    }
  }, [poseModel.model, capturing, facing, MODEL_W, MODEL_H])

  const handleCapture = async () => {
    if (capturing || !vibe || !sceneAnalysis || !activePose || !cameraRef.current) return
    setCapturing(true)

    try {
      const photo = await cameraRef.current.takePhoto({
        flash: 'auto',
      })
      
      success()
      setLastPhoto('file://' + photo.path)

      const card = await generateBeforeAfterCard('file://' + photo.path, sceneAnalysis.scene_type)
      setCardUri(card)
      await saveToGallery('file://' + photo.path)

      api.logSession({
        device_id: deviceId,
        scene_type: sceneAnalysis.scene_type,
        vibe,
        detected_gender: detectedGender,
        gender_confidence: genderConfidence,
        pose_id: activePose.pose_id,
        match_score: matchScore,
        gemini_confidence: sceneAnalysis.confidence,
      }).catch(() => null)

      // Build the local personal-style profile over time.
      recordStyleMatch({
        poseId: activePose.pose_id,
        vibe,
        sceneType: sceneAnalysis.scene_type,
        matchScore,
        timestamp: Date.now(),
      })

      // Track used poses to avoid repetition in suggestions
      if (activePose.primitives) {
        repetitionDetector.recordMatch(activePose.primitives, matchScore)
      }
    } catch (e) {
      console.error(e)
    }

    setCapturing(false)
    setShowShareSheet(true)
  }

  // ── Permission denied ─────────────────────────────────
  if (cameraStatus === 'denied') {
    return (
      <View style={styles.center}>
        <Text style={styles.permTitle}>Camera Access Needed</Text>
        <Text style={styles.permSub}>PoseSnap needs camera to suggest poses</Text>
        <AnimatedPress onPress={() => Linking.openSettings()}>
          <View style={styles.settingsBtn}>
            <Text style={styles.settingsBtnText}>Open Settings</Text>
          </View>
        </AnimatedPress>
      </View>
    )
  }

  if (cameraStatus === 'loading' || !device) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.gold} size="large" />
      </View>
    )
  }

  const vibeInfo = vibe ? getVibeById(vibe) : null

  return (
    <View style={styles.root}>
      {/* Camera */}
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        frameProcessor={frameProcessor}
        photo={true}
        video={true}
      />

      {activePose && cameraMode === 'photo' && (
        <PoseOverlay
          liveLandmarks={liveLandmarks}
          targetPose={activePose.primitives}
          onMatchUpdate={(score, h) => {
            setMatchScore(score)
            setHint(h)
          }}
          onAutoCapture={handleCapture}
          isPaused={capturing}
        />
      )}

      {/* DEV ONLY — raw landmark dots, toggled by triple-tapping the scene tag */}
      {debugMode && <LandmarkDebugView liveLandmarks={liveLandmarks} />}

      {/* Offline banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Offline · Using saved poses</Text>
        </View>
      )}

      {/* Top HUD */}
      {activePose && sceneAnalysis && (
        <PoseInstruction
          poseName={activePose.pose_name}
          description={activePose.description}
          framingHint={sceneAnalysis.framing_advice}
          poseIndex={activePoseIndex}
        />
      )}

      <SafeAreaView style={styles.topHud} edges={['top']}>
        <View style={styles.topRow}>
          {/* Vibe pill */}
          <AnimatedPress onPress={() => router.replace('/onboarding/vibe')}>
            <View style={[styles.vibePill, vibeInfo && { borderColor: vibeInfo.color }]}>
              <Text style={styles.vibePillText}>
                {vibeInfo?.emoji} {vibeInfo?.name}
              </Text>
            </View>
          </AnimatedPress>

          {/* Scene tag (triple-tap → debug dots) */}
          {sceneAnalysis && (
            <SceneTag
              sceneType={sceneAnalysis.scene_type}
              mood={sceneAnalysis.mood}
              onDebugToggle={() => setDebugMode((prev) => !prev)}
            />
          )}

          {/* Flip Camera Button */}
          <AnimatedPress onPress={toggleCameraFacing}>
            <View style={styles.flipBtn}>
              <MaterialIcons name="flip-camera-ios" size={24} color={COLORS.bg} />
            </View>
          </AnimatedPress>
        </View>

        {/* Photo / Reel mode toggle */}
        <ModeToggle mode={cameraMode} onChange={setCameraMode} />

        {/* Gender detection + framing row */}
        <View style={styles.framingRow}>
          <GenderDetectionIndicator confidence={genderConfidence} />
          {sceneAnalysis && (
            <FramingGuide
              framingAdvice={sceneAnalysis.framing_advice}
              lensAdvice={sceneAnalysis.lens_advice}
            />
          )}
        </View>

        {/* Match indicator (photo mode only) */}
        {sceneAnalysis && activePose && cameraMode === 'photo' && (
          <MatchIndicator score={matchScore} hint={hint} glowState={glowState} />
        )}
      </SafeAreaView>

      {/* Bottom HUD */}
      <SafeAreaView style={styles.bottomHud} edges={['bottom']}>
        {cameraMode === 'photo' ? (
          <>
            {/* Live match progress bar */}
            {sceneAnalysis && activePose && (
              <LiveMatchBar score={matchScore} hint={hint} />
            )}

            {/* Pose swiper */}
            {sceneAnalysis && sceneAnalysis.top_poses.length > 0 && (
              <View style={styles.poseRow}>
                <PoseVariationSelector
                  totalPoses={sceneAnalysis.top_poses.length}
                  currentIndex={activePoseIndex}
                  onSelect={setActivePoseIndex}
                  glowState={glowState}
                />
                {activePose && (
                  <Text style={styles.poseDescription} numberOfLines={2}>
                    {activePose.description}
                  </Text>
                )}
              </View>
            )}

            {/* Capture row */}
            <View style={styles.captureRow}>
              {/* Last photo thumbnail */}
              {lastPhoto ? (
                <Pressable onPress={() => setShowShareSheet(true)}>
                  <Image source={{ uri: lastPhoto }} style={styles.thumbnail} />
                </Pressable>
              ) : (
                <View style={styles.thumbnailPlaceholder} />
              )}

              <CaptureButton onCapture={handleCapture} disabled={capturing} />

              {/* Outfit ideas entry point */}
              <OutfitButton />
            </View>
          </>
        ) : (
          <>
            {/* Reel sequence picker */}
            {!isRecording && (
              <ReelSequenceSelector
                selected={selectedSequence}
                onSelect={setSelectedSequence}
              />
            )}

            <ReelRecordButton
              sequence={selectedSequence}
              onRecordingStart={handleReelStart}
              onRecordingEnd={handleReelStop}
              isRecording={isRecording}
              currentStep={reelStep}
              currentInstruction={reelInstruction}
            />
          </>
        )}
      </SafeAreaView>

      {/* Share sheet modal */}
      <Modal
        visible={showShareSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShareSheet(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowShareSheet(false)}
        >
          <View style={styles.shareSheet}>
            <Text style={styles.shareTitle}>Photo Saved!</Text>
            <View style={styles.shareButtons}>
              <AnimatedPress
                onPress={async () => {
                  if (cardUri) await shareFile(cardUri)
                }}
              >
                <View style={styles.shareBtn}>
                  <Text style={styles.shareBtnText}>Share</Text>
                </View>
              </AnimatedPress>
              <AnimatedPress onPress={() => setShowShareSheet(false)}>
                <View style={[styles.shareBtn, styles.shareBtnGhost]}>
                  <Text style={[styles.shareBtnText, { color: COLORS.muted }]}>
                    Done
                  </Text>
                </View>
              </AnimatedPress>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  permTitle: { color: COLORS.text, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  permSub: { color: COLORS.muted, fontSize: 15, textAlign: 'center' },
  settingsBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  settingsBtnText: { color: COLORS.bg, fontSize: 16, fontWeight: '700' },

  offlineBanner: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,107,107,0.85)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 10,
  },
  offlineText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  topHud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vibePill: {
    backgroundColor: 'rgba(8,8,16,0.7)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  vibePillText: { color: COLORS.text, fontSize: 13, fontWeight: '600' },
  flipBtn: {
    backgroundColor: COLORS.gold,
    padding: 8,
    borderRadius: 20,
  },
  framingRow: { alignItems: 'center' },

  bottomHud: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    gap: 16,
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  poseRow: { alignItems: 'center', gap: 8 },
  poseDescription: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  captureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  thumbnail: {
    width: 52,
    height: 52,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.text,
  },
  thumbnailPlaceholder: { width: 52, height: 52 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  shareSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 28,
    gap: 20,
  },
  shareTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  shareButtons: { flexDirection: 'row', gap: 12 },
  shareBtn: {
    flex: 1,
    backgroundColor: COLORS.gold,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  shareBtnGhost: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shareBtnText: { color: COLORS.bg, fontSize: 16, fontWeight: '700' },
})
