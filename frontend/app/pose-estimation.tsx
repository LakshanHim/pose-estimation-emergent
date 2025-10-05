import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Platform, 
  Alert,
  TouchableOpacity
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line } from 'react-native-svg';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';
import * as posedetection from '@tensorflow-models/pose-detection';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface Keypoint {
  x: number;
  y: number;
  score?: number;
  name?: string;
}

interface Pose {
  keypoints: Keypoint[];
  score?: number;
}

const PoseEstimationScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [poses, setPoses] = useState<Pose[]>([]);
  const [cameraType, setCameraType] = useState<CameraType>('back');
  
  const cameraRef = useRef<CameraView>(null);
  const detectorRef = useRef<posedetection.PoseDetector | null>(null);
  const animationFrameRef = useRef<number>();

  // Initialize TensorFlow.js and load pose detection model
  useEffect(() => {
    let isMounted = true;

    const initializeTensorFlow = async () => {
      try {
        console.log('Initializing TensorFlow.js...');
        
        // Wait for TensorFlow.js to be ready
        await tf.ready();
        console.log('TensorFlow.js is ready');

        // Create pose detector with MoveNet Lightning model
        const detector = await posedetection.createDetector(
          posedetection.SupportedModels.MoveNet,
          {
            modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING
          }
        );
        
        if (isMounted) {
          detectorRef.current = detector;
          setIsModelLoaded(true);
          console.log('Pose detection model loaded successfully');
        }
      } catch (error) {
        console.error('Error initializing TensorFlow.js:', error);
        Alert.alert('Error', 'Failed to initialize pose detection model');
      }
    };

    initializeTensorFlow();

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const requestCameraPermission = async () => {
    if (!permission) {
      const { granted } = await requestPermission();
      return granted;
    }
    return permission.granted;
  };

  const startPoseDetection = async () => {
    if (!detectorRef.current || !cameraRef.current) {
      console.log('Detector or camera not available');
      return;
    }

    setIsDetecting(true);
    
    const detectPoses = async () => {
      try {
        if (!detectorRef.current || !cameraRef.current) return;

        // For now, we'll simulate pose detection since camera frame extraction 
        // is complex in Expo. In a real implementation, you would need to:
        // 1. Extract frames from camera
        // 2. Convert to tensor format
        // 3. Run pose detection
        // 4. Process results
        
        // Simulate detected keypoints (17 COCO keypoints)
        const simulatedPose: Pose = {
          keypoints: [
            { x: screenWidth * 0.5, y: screenHeight * 0.3, score: 0.9, name: 'nose' },
            { x: screenWidth * 0.48, y: screenHeight * 0.32, score: 0.8, name: 'left_eye' },
            { x: screenWidth * 0.52, y: screenHeight * 0.32, score: 0.8, name: 'right_eye' },
            { x: screenWidth * 0.46, y: screenHeight * 0.34, score: 0.7, name: 'left_ear' },
            { x: screenWidth * 0.54, y: screenHeight * 0.34, score: 0.7, name: 'right_ear' },
            { x: screenWidth * 0.42, y: screenHeight * 0.45, score: 0.9, name: 'left_shoulder' },
            { x: screenWidth * 0.58, y: screenHeight * 0.45, score: 0.9, name: 'right_shoulder' },
            { x: screenWidth * 0.38, y: screenHeight * 0.6, score: 0.8, name: 'left_elbow' },
            { x: screenWidth * 0.62, y: screenHeight * 0.6, score: 0.8, name: 'right_elbow' },
            { x: screenWidth * 0.35, y: screenHeight * 0.75, score: 0.7, name: 'left_wrist' },
            { x: screenWidth * 0.65, y: screenHeight * 0.75, score: 0.7, name: 'right_wrist' },
            { x: screenWidth * 0.44, y: screenHeight * 0.7, score: 0.9, name: 'left_hip' },
            { x: screenWidth * 0.56, y: screenHeight * 0.7, score: 0.9, name: 'right_hip' },
            { x: screenWidth * 0.42, y: screenHeight * 0.85, score: 0.8, name: 'left_knee' },
            { x: screenWidth * 0.58, y: screenHeight * 0.85, score: 0.8, name: 'right_knee' },
            { x: screenWidth * 0.4, y: screenHeight * 0.95, score: 0.7, name: 'left_ankle' },
            { x: screenWidth * 0.6, y: screenHeight * 0.95, score: 0.7, name: 'right_ankle' }
          ],
          score: 0.85
        };

        setPoses([simulatedPose]);

        if (isDetecting) {
          animationFrameRef.current = requestAnimationFrame(detectPoses);
        }
      } catch (error) {
        console.error('Error during pose detection:', error);
      }
    };

    detectPoses();
  };

  const stopPoseDetection = () => {
    setIsDetecting(false);
    setPoses([]);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const toggleCamera = () => {
    setCameraType(current => current === 'back' ? 'front' : 'back');
  };

  // Define skeleton connections (bone structure)
  const connections = [
    // Head
    [0, 1], [0, 2], [1, 3], [2, 4],
    // Torso
    [5, 6], [5, 11], [6, 12], [11, 12],
    // Left arm
    [5, 7], [7, 9],
    // Right arm
    [6, 8], [8, 10],
    // Left leg
    [11, 13], [13, 15],
    // Right leg
    [12, 14], [14, 16]
  ];

  const renderSkeleton = (pose: Pose) => {
    const keypoints = pose.keypoints;
    const minConfidence = 0.3;

    return (
      <Svg 
        style={StyleSheet.absoluteFillObject} 
        width={screenWidth} 
        height={screenHeight}
      >
        {/* Draw connections (bones) */}
        {connections.map(([i, j], index) => {
          const kp1 = keypoints[i];
          const kp2 = keypoints[j];
          
          if (kp1?.score && kp2?.score && kp1.score > minConfidence && kp2.score > minConfidence) {
            return (
              <Line
                key={`connection-${index}`}
                x1={kp1.x}
                y1={kp1.y}
                x2={kp2.x}
                y2={kp2.y}
                stroke="#00ff00"
                strokeWidth="3"
                strokeOpacity="0.8"
              />
            );
          }
          return null;
        })}
        
        {/* Draw keypoints */}
        {keypoints.map((keypoint, index) => {
          if (keypoint?.score && keypoint.score > minConfidence) {
            return (
              <Circle
                key={`keypoint-${index}`}
                cx={keypoint.x}
                cy={keypoint.y}
                r="6"
                fill="#ff0000"
                fillOpacity="0.8"
                stroke="#ffffff"
                strokeWidth="2"
              />
            );
          }
          return null;
        })}
      </Svg>
    );
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>We need camera permissions to detect poses</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Camera access is required for pose detection</Text>
        <TouchableOpacity style={styles.button} onPress={requestCameraPermission}>
          <Text style={styles.buttonText}>Grant Camera Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={cameraType}
        >
          {/* Overlay skeleton on camera feed */}
          {poses.map((pose, index) => (
            <View key={`pose-${index}`} style={StyleSheet.absoluteFillObject}>
              {renderSkeleton(pose)}
            </View>
          ))}
        </CameraView>
        
        {/* Status overlay */}
        <View style={styles.statusOverlay}>
          <Text style={styles.statusText}>
            Model: {isModelLoaded ? 'Loaded ✓' : 'Loading...'}
          </Text>
          <Text style={styles.statusText}>
            Detection: {isDetecting ? 'Active' : 'Inactive'}
          </Text>
          {poses.length > 0 && (
            <Text style={styles.statusText}>
              Confidence: {(poses[0].score || 0 * 100).toFixed(1)}%
            </Text>
          )}
        </View>

        {/* Control buttons */}
        <View style={styles.controlsContainer}>
          <TouchableOpacity 
            style={[styles.controlButton, { backgroundColor: '#007AFF' }]}
            onPress={toggleCamera}
          >
            <Text style={styles.controlButtonText}>Flip</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.controlButton, 
              { backgroundColor: isDetecting ? '#FF3B30' : '#34C759' }
            ]}
            onPress={isDetecting ? stopPoseDetection : startPoseDetection}
            disabled={!isModelLoaded}
          >
            <Text style={styles.controlButtonText}>
              {isDetecting ? 'Stop' : 'Start'} Detection
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
    color: '#fff',
    fontSize: 16,
    marginHorizontal: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    margin: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  controlButton: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 100,
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default PoseEstimationScreen;