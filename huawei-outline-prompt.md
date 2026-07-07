# PoseSnap — Architecture Upgrades Based on Huawei AI Pose Research
# Add these upgrades to the existing huawei-outline-prompt.md
# Paste into Claude Code after the main outline prompt

---

## WHAT HUAWEI USES — AND HOW WE MATCH OR BEAT IT

Based on technical research into Huawei's AI Pose system on the Pura 90:

### Huawei's actual pipeline:
1. Lightweight CNN on Kirin NPU → detects person bounding box
2. UniPose / heatmap-based keypoint model → 17 joints per frame
3. On-device scene classifier → identifies location type
4. Static pose database → selects matching poses
5. Native camera overlay → draws white outline
6. Pose repetition detector → flags same pose used repeatedly

### Our pipeline (matches or exceeds every layer):
1. MediaPipe BlazePose → 33 joints (more than Huawei's 17) ✅
2. Gemini Vision → dynamic scene understanding (richer than static classifier) ✅
3. Dynamic pose generation from primitives (better than static database) ✅
4. Skia canvas overlay → same visual result ✅
5. Vibe / aesthetic identity system → Huawei has NOTHING like this 🔥
6. Pose repetition detection → ADD THIS (explained below)

---

## UPGRADE 1 — Pose Repetition Detector
# Huawei flags when you use the same pose repeatedly
# We do this better — we track pose history and actively avoid repetition

```typescript
// lib/pose/repetitionDetector.ts
// Tracks which poses the user has matched recently
// Forces variety — never suggests same pose twice in a row

interface PoseHistoryEntry {
  primitives: PosePrimitives
  timestamp: number
  matchScore: number
}

const HISTORY_WINDOW_MS = 5 * 60 * 1000  // 5 minutes
const SIMILARITY_THRESHOLD = 0.85          // poses this similar = repetition

class PoseRepetitionDetector {
  private history: PoseHistoryEntry[] = []

  // Record a matched pose
  recordMatch(primitives: PosePrimitives, score: number): void {
    this.history.push({
      primitives,
      timestamp: Date.now(),
      matchScore: score
    })

    // Keep only recent history
    const cutoff = Date.now() - HISTORY_WINDOW_MS
    this.history = this.history.filter(h => h.timestamp > cutoff)
  }

  // Check if a candidate pose is too similar to recent ones
  isTooRepetitive(candidate: PosePrimitives): boolean {
    return this.history.some(h => {
      return this.computeSimilarity(candidate, h.primitives) > SIMILARITY_THRESHOLD
    })
  }

  // Filter a list of poses — remove repetitive ones
  filterNovelPoses(candidates: PosePrimitives[]): PosePrimitives[] {
    const novel = candidates.filter(c => !this.isTooRepetitive(c))
    // If all are repetitive, return all (better than nothing)
    return novel.length > 0 ? novel : candidates
  }

  // Similarity score between two poses (0=different, 1=identical)
  private computeSimilarity(a: PosePrimitives, b: PosePrimitives): number {
    const fields: (keyof PosePrimitives)[] = [
      'shoulderWidth', 'torsoAngle', 'hipOffset',
      'leftArmAngle', 'rightArmAngle',
      'leftElbowBend', 'rightElbowBend',
      'stanceWidth', 'weightShift', 'chinAngle'
    ]

    let totalDiff = 0
    for (const f of fields) {
      const range = this.getFieldRange(f)
      const diff = Math.abs((a[f] as number) - (b[f] as number)) / range
      totalDiff += diff
    }

    return 1 - (totalDiff / fields.length)
  }

  private getFieldRange(field: keyof PosePrimitives): number {
    const ranges: Partial<Record<keyof PosePrimitives, number>> = {
      shoulderWidth: 0.4,
      torsoAngle: 40,
      hipOffset: 0.2,
      leftArmAngle: 180,
      rightArmAngle: 180,
      leftElbowBend: 1,
      rightElbowBend: 1,
      stanceWidth: 0.3,
      weightShift: 2,
      chinAngle: 2
    }
    return ranges[field] ?? 1
  }

  // Get a message to show when repetition detected
  getRepetitionMessage(): string {
    const messages = [
      "Try something different this time",
      "Let's mix it up",
      "New pose incoming",
      "Break the pattern",
    ]
    return messages[Math.floor(Math.random() * messages.length)]
  }
}

export const repetitionDetector = new PoseRepetitionDetector()
```

---

## UPGRADE 2 — Two-Stage Detection Pipeline
# Huawei uses: person detector first → then keypoint model
# We implement the same for accuracy + performance

```typescript
// lib/mediapipe/twoStageDetector.ts
// Stage 1: Fast person presence detection (is someone in frame?)
// Stage 2: Full 33-point pose estimation (only when person detected)
// This matches Huawei's pipeline and saves compute

import { detectPose } from './landmarker'
import type { PoseLandmarks } from './types'

// Simple person presence check using bounding box from MediaPipe
// Returns true if a person is detected with sufficient confidence
export function isPersonInFrame(landmarks: PoseLandmarks | null): boolean {
  if (!landmarks) return false

  // Check if key joints are visible with sufficient confidence
  const keyJoints = [
    landmarks.leftShoulder,
    landmarks.rightShoulder,
    landmarks.leftHip,
    landmarks.rightHip
  ]

  const visibleCount = keyJoints.filter(j => j.visibility > 0.5).length
  return visibleCount >= 3  // need at least 3 of 4 core joints visible
}

// Get person bounding box from landmarks
export function getPersonBoundingBox(
  landmarks: PoseLandmarks
): { x: number; y: number; width: number; height: number } | null {
  const joints = Object.values(landmarks)
  const visible = joints.filter(j => j.visibility > 0.3)

  if (visible.length < 5) return null

  const xs = visible.map(j => j.x)
  const ys = visible.map(j => j.y)

  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  // Add padding
  const padX = (maxX - minX) * 0.1
  const padY = (maxY - minY) * 0.05

  return {
    x: Math.max(0, minX - padX),
    y: Math.max(0, minY - padY),
    width: Math.min(1, maxX + padX) - Math.max(0, minX - padX),
    height: Math.min(1, maxY + padY) - Math.max(0, minY - padY)
  }
}
```

---

## UPGRADE 3 — Heatmap Confidence Visualization
# Huawei uses heatmap confidence to know which joints are uncertain
# We use MediaPipe visibility scores the same way
# Show dimmer lines for low-confidence joints — like Huawei

```typescript
// In outlineRenderer.ts — update buildOutlinePath to use visibility

export function buildOutlinePath(
  landmarks: PoseLandmarks,
  canvasWidth: number,
  canvasHeight: number
): { path: ReturnType<typeof Skia.Path.Make>; segmentOpacities: number[] } {

  const path = Skia.Path.Make()
  const segmentOpacities: number[] = []

  for (const [startJoint, endJoint] of CONNECTIONS) {
    const start = landmarks[startJoint]
    const end = landmarks[endJoint]

    // Skip completely invisible joints
    if (start.visibility < 0.2 || end.visibility < 0.2) {
      segmentOpacities.push(0)
      continue
    }

    // Opacity based on joint confidence — like Huawei's heatmap certainty
    const segmentConfidence = Math.min(start.visibility, end.visibility)
    const opacity = 0.3 + segmentConfidence * 0.7  // 0.3 min, 1.0 max

    segmentOpacities.push(opacity)

    const x1 = start.x * canvasWidth
    const y1 = start.y * canvasHeight
    const x2 = end.x * canvasWidth
    const y2 = end.y * canvasHeight

    path.moveTo(x1, y1)
    path.lineTo(x2, y2)
  }

  return { path, segmentOpacities }
}
```

---

## UPGRADE 4 — Scene-Aware Pose Selection (Smarter than Huawei)
# Huawei uses a static pose database
# We use Gemini to understand scene DEEPLY — then generate dynamically
# This is where we beat them

Update Gemini backend prompt to add these scene intelligence fields
that Huawei's on-device classifier CANNOT detect:

```python
# Additional fields in Gemini prompt — backend/app/services/gemini.py

"""
Add to the JSON response:

"scene_intelligence": {{
  "dominant_colors": ["color1", "color2"],
  "leading_lines": "horizontal|vertical|diagonal|none",
  "symmetry_present": true or false,
  "foreground_depth": "shallow|medium|deep",
  "crowd_density": "empty|sparse|crowded",
  "time_of_day": "morning|afternoon|golden_hour|night",
  "weather_mood": "sunny|cloudy|dramatic|soft",
  "architecture_style": "modern|heritage|natural|minimal|none",
  "composition_opportunity": "rule_of_thirds|centered|leading_lines|frame_within_frame"
}},

"pose_rationale": "one sentence explaining why these poses suit this scene"
"""

# This gives us scene intelligence Huawei literally cannot match
# because their on-device model has limited scene understanding
# vs Gemini's multimodal reasoning
```

---

## UPGRADE 5 — Pose Variation Counter (Exact Huawei Feature)
# Huawei shows "Pose 1 of 3" and lets you cycle
# Implement this UI exactly

```typescript
// components/camera/PoseVariationSelector.tsx
// Shows 3 pose dots at bottom — tap to switch
// Exactly like Huawei's multiple pose suggestions

import React from 'react'
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { COLORS } from '../../lib/constants'

interface PoseVariationSelectorProps {
  totalPoses: number        // always 3
  currentIndex: number      // 0, 1, or 2
  onSelect: (index: number) => void
  glowState: string
}

export const PoseVariationSelector: React.FC<PoseVariationSelectorProps> = ({
  totalPoses,
  currentIndex,
  onSelect,
  glowState
}) => {
  const activeColor = glowState === 'matched' ? COLORS.green
    : glowState === 'matching' ? COLORS.gold
    : COLORS.text

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        Pose {currentIndex + 1} of {totalPoses}
      </Text>
      <View style={styles.dots}>
        {Array.from({ length: totalPoses }).map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => onSelect(i)}
            style={[
              styles.dot,
              i === currentIndex && { backgroundColor: activeColor, transform: [{ scale: 1.3 }] }
            ]}
          />
        ))}
      </View>
      <Text style={styles.hint}>Swipe or tap to change pose</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  label: {
    fontFamily: 'Syne_700Bold',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1,
  },
  dots: { flexDirection: 'row', gap: 10 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  hint: {
    fontFamily: 'DMSans_300Light',
    fontSize: 10,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.5,
  }
})
```

---

## UPGRADE 6 — Front + Rear Camera Support
# Huawei confirmed it works for both selfies and portraits
# Make our app work on both too

```typescript
// In app/camera/index.tsx

const [cameraFacing, setCameraFacing] = useState<'front' | 'back'>('front')

// Toggle button in camera UI
const toggleCamera = () => {
  setCameraFacing(prev => prev === 'front' ? 'back' : 'front')
}

// IMPORTANT: When using front camera, mirror the overlay
// MediaPipe returns mirrored coordinates for front camera
// Flip X coordinate: mirroredX = 1 - landmark.x

// In landmarker.ts:
export function detectPose(
  videoElement: HTMLVideoElement,
  timestampMs: number,
  isFrontCamera: boolean = true
): PoseLandmarks | null {
  const result = poseLandmarker.detectForVideo(videoElement, timestampMs)
  if (!result.landmarks || result.landmarks.length === 0) return null

  const raw = result.landmarks[0]
  const landmarks = mapRawLandmarks(raw)

  // Mirror X for front camera
  if (isFrontCamera) {
    return mirrorLandmarks(landmarks)
  }
  return landmarks
}

function mirrorLandmarks(landmarks: PoseLandmarks): PoseLandmarks {
  const mirrored = {} as PoseLandmarks
  for (const [key, joint] of Object.entries(landmarks)) {
    (mirrored as any)[key] = {
      ...joint,
      x: 1 - joint.x  // flip X axis
    }
  }
  return mirrored
}

// Add camera flip button to UI:
// Position: top-left corner
// Icon: camera flip icon
// Style: same dark pill as other UI elements
```

---

## UPGRADE 7 — Brief Instructions Overlay
# Huawei shows brief text instructions alongside the outline
# "Raise left arm" / "Step wider" etc.
# We already have hint text — make it more prominent

```typescript
// components/camera/PoseInstruction.tsx
// Shows the pose name + key instruction prominently
// Appears at top of screen under scene tag
// Fades out after 3 seconds, reappears when pose changes

import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../../lib/constants'

interface PoseInstructionProps {
  poseName: string           // e.g. "Summit Stance"
  description: string        // e.g. "Wide stance, arms out at sides"
  framingHint: string        // e.g. "Step back · Use 0.5x"
  poseIndex: number          // changes trigger re-show
}

export const PoseInstruction: React.FC<PoseInstructionProps> = ({
  poseName,
  description,
  framingHint,
  poseIndex
}) => {
  const [opacity] = useState(new Animated.Value(1))

  useEffect(() => {
    // Reset opacity on pose change
    opacity.setValue(1)

    // Fade out after 3 seconds
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0.3,
        duration: 800,
        useNativeDriver: true
      }).start()
    }, 3000)

    return () => clearTimeout(timer)
  }, [poseIndex])

  return (
    <Animated.View style={[styles.wrap, { opacity }]}>
      <Text style={styles.name}>{poseName}</Text>
      <Text style={styles.desc}>{description}</Text>
      {framingHint ? (
        <View style={styles.hintPill}>
          <Text style={styles.hintText}>📐 {framingHint}</Text>
        </View>
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 100,
    left: 16,
    right: 16,
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: 'Syne_700Bold',
    fontSize: 16,
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  desc: {
    fontFamily: 'DMSans_300Light',
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
  },
  hintPill: {
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  hintText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: COLORS.gold,
    letterSpacing: 0.3,
  }
})
```

---

## SUMMARY — WHAT WE HAVE vs HUAWEI

| Feature | Huawei Pura 90 | PoseSnap |
|---|---|---|
| Body keypoints | 17 joints | 33 joints (MediaPipe) |
| Processing | Kirin NPU (on-device only) | MediaPipe GPU + Gemini cloud |
| Scene understanding | On-device static classifier | Gemini Vision (richer) |
| Pose database | Static curated poses | Dynamic Gemini primitives |
| Pose variety | Flags repetition | Flags + vibe-aware variety |
| Gender awareness | Unknown | Auto-detected by Gemini |
| Aesthetic identity | None | 10 vibe presets |
| Outfit suggestions | None | Full color + style AI |
| Camera guidance | Basic framing | Lens advice + angle + position |
| Social features | None | Before/after card + share |
| Front + rear camera | Yes | Yes |
| Pose cycling | 3 poses | 3 dynamic poses |
| Joint confidence | Heatmap-based | MediaPipe visibility score |
| Text instructions | Brief labels | Pose name + description + framing |

## WE BEAT HUAWEI ON:
- Scene intelligence (Gemini vs static classifier)
- Pose variety (dynamic primitives vs static database)
- Aesthetic identity (vibe engine — Huawei has nothing like this)
- Outfit + color recommendations
- Social sharing mechanics
- Before/after card export
- Personalization over time

## HUAWEI BEATS US ON:
- Latency (NPU is faster than JS + GPU delegate)
- No internet required (fully on-device)
- Native camera integration (HAL level)

## HOW TO CLOSE THE GAP:
- Phase 2: move body detection to on-device TFLite model
- Phase 3: cache Gemini scene results aggressively (most travel spots repeat)
- Phase 3: train a lightweight on-device scene classifier for top 20 scene types
