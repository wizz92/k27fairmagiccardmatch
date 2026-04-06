const path = require('path');

/** Resolve asset paths from project root (reliable for prebuild regardless of cwd). */
const asset = (file) => path.join(__dirname, 'assets', file);

module.exports = {
  expo: {
    name: 'Fair Magic Card Match',
    slug: 'fair-magic-card-match',
    owner: 'veronikabalinaorganization',
    scheme: 'fair-magic-card-match',
    version: '1.0.0',
    orientation: 'portrait',
    icon: asset('icon.png'),
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    assetBundlePatterns: ['assets/**/*'],
    splash: {
      image: asset('splash.png'),
      resizeMode: 'contain',
      backgroundColor: '#0F172A',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.F1V7K21A711.fairmagiccm',
      deploymentTarget: '15.1',
    },
    android: {
      adaptiveIcon: {
        foregroundImage: asset('adaptive-icon.png'),
        backgroundColor: '#0F172A',
      },
      package: 'com.F1V7K21A711.fairmagiccm',
      targetSdkVersion: 36,
    },
    web: {
      favicon: asset('favicon.png'),
    },
    plugins: [
      'expo-router',
      [
        'expo-build-properties',
        {
          android: {
            compileSdkVersion: 36,
            targetSdkVersion: 36,
            buildToolsVersion: '36.0.0',
            packagingOptions: {
              jniLibs: {
                useLegacyPackaging: false,
              },
            },
          },
          ios: {
            deploymentTarget: '15.1',
          },
        },
      ],
    ],
    "extra": {
      "router": {},
      "eas": {
        "projectId": "1f7455f9-170a-4a81-a516-3ffd3b88a41f"
      }
    }
  },
};
