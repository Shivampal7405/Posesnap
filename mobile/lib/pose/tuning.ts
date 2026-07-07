// lib/pose/tuning.ts
// ← EDIT THIS FILE to tune overlay geometry after on-device testing.
// Every tunable geometry/threshold value lives here so on-device calibration
// only ever touches one file.

export const POSE_TUNING = {
  // Scale the entire target outline relative to the detected body.
  // 1.0 = exact match, 1.1 = 10% larger, 0.9 = 10% smaller.
  OUTLINE_SCALE: 1.0,

  // Vertical offset — positive moves the outline down (normalized units, 0.01 = 1% of height).
  VERTICAL_OFFSET: 0.0,

  // Horizontal offset — for front-camera mirror correction (normalized units).
  HORIZONTAL_OFFSET: 0.0,

  // TFLite model input dimensions. The pose_landmark model is fed a 256x256 frame,
  // and the worklet divides raw landmark coords by these to normalize to 0-1.
  // Common values: 256, 192, 128.
  MODEL_INPUT_WIDTH: 256,
  MODEL_INPUT_HEIGHT: 256,

  // Minimum joint visibility to draw a joint/segment.
  MIN_VISIBILITY: 0.3,

  // Match score thresholds.
  MATCH_GOLD_THRESHOLD: 0.7, // turn gold at this score
  MATCH_GREEN_THRESHOLD: 0.95, // turn green + auto-capture

  // Arrow hint: minimum normalized error before showing a nudge.
  ARROW_MIN_ERROR: 0.08,

  // Skia stroke widths / live-body dimming.
  TARGET_STROKE_WIDTH: 3.0,
  LIVE_STROKE_WIDTH: 2.0,
  LIVE_OPACITY: 0.25,
} as const
