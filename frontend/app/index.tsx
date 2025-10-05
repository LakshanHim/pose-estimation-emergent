import React from "react";
import { Text, View, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Index() {
  console.log(EXPO_PUBLIC_BACKEND_URL, "EXPO_PUBLIC_BACKEND_URL");
  const router = useRouter();

  const navigateToPoseEstimation = () => {
    router.push("/pose-estimation");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="body" size={80} color="#00ff00" />
          <Text style={styles.title}>Pose Estimation App</Text>
          <Text style={styles.subtitle}>
            Real-time pose detection with TensorFlow.js
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <Ionicons name="camera" size={24} color="#007AFF" />
            <Text style={styles.featureText}>Real-time Camera Feed</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="analytics" size={24} color="#007AFF" />
            <Text style={styles.featureText}>AI Pose Detection</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="skeleton" size={24} color="#007AFF" />
            <Text style={styles.featureText}>Skeleton Overlay</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="phone-portrait" size={24} color="#007AFF" />
            <Text style={styles.featureText}>Android Optimized</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={navigateToPoseEstimation}>
          <Ionicons name="play" size={24} color="#fff" />
          <Text style={styles.startButtonText}>Start Pose Detection</Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            This app uses TensorFlow.js MoveNet model for real-time pose estimation.
            {"\n"}Grant camera permission to begin pose detection.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0c0c0c",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
});
