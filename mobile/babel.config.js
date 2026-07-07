module.exports = function (api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // VisionCamera frame processors need the worklets-core plugin.
      // The Reanimated (react-native-worklets) plugin is auto-added by
      // babel-preset-expo — do NOT list it here too, or the frame-processor
      // worklet gets double-processed and the fast-tflite Nitro object loses
      // its NativeState at runtime.
      'react-native-worklets-core/plugin',
    ],
  }
}
