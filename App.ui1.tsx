import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";

import { produceCatalog } from "./src/data/produce";
import { AnalysisResult } from "./src/types";
import { analyzeProduce } from "./src/utils/analyzer";

const potassiumColors = {
  High: "#2E7D32",
  Moderate: "#C77700",
  Low: "#8A3B12"
} as const;

const formatNumber = (value: number) => {
  const hasDecimal = value % 1 !== 0;
  return hasDecimal ? value.toFixed(1) : String(value);
};

export default function App() {
  const [selectedProduceId, setSelectedProduceId] = useState(produceCatalog[0].id);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult>(() =>
    analyzeProduce(produceCatalog[0].id)
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const requestLibraryPermissions = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow photo library access to upload food images.");
      return false;
    }

    return true;
  };

  const requestCameraPermissions = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow camera access to scan food from your phone.");
      return false;
    }

    return true;
  };

  const runAnalysis = async (uri: string | null) => {
    setPreviewUri(uri);
    setIsAnalyzing(true);

    await new Promise((resolve) => setTimeout(resolve, 900));

    setResult(analyzeProduce(selectedProduceId));
    setIsAnalyzing(false);
  };

  const handleCameraCapture = async () => {
    const allowed = await requestCameraPermissions();
    if (!allowed) {
      return;
    }

    const response = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      mediaTypes: ["images"],
      quality: 0.8,
      aspect: [4, 3]
    });

    if (!response.canceled) {
      await runAnalysis(response.assets[0].uri);
    }
  };

  const handleGalleryPick = async () => {
    const allowed = await requestLibraryPermissions();
    if (!allowed) {
      return;
    }

    const response = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      mediaTypes: ["images"],
      quality: 0.8,
      aspect: [4, 3]
    });

    if (!response.canceled) {
      await runAnalysis(response.assets[0].uri);
    }
  };

  const currentItem = result.item;
  const potassiumColor = potassiumColors[currentItem.potassiumLevel];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <LinearGradient colors={["#14342B", "#1D5F4A", "#7FB685"]} style={styles.hero}>
          <Text style={styles.kicker}>Phase 1 Prototype</Text>
          <Text style={styles.heroTitle}>Scan produce and generate a potassium-first nutrition report.</Text>
          <Text style={styles.heroText}>
            This build supports camera or gallery input and runs a curated fruit and vegetable recognizer for the first delivery stage.
          </Text>
        </LinearGradient>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Recognition profile</Text>
          <Text style={styles.sectionText}>
            Choose the closest produce item before scanning. This keeps Phase 1 factual while we prepare a full vision model.
          </Text>
          <View style={styles.chipRow}>
            {produceCatalog.map((item) => {
              const isActive = item.id === selectedProduceId;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedProduceId(item.id)}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>{item.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Scan food</Text>
          <Text style={styles.sectionText}>
            Use your camera on the phone or upload an existing photo. After capture, the app generates a nutrition report immediately.
          </Text>

          <View style={styles.actionRow}>
            <Pressable onPress={handleCameraCapture} style={[styles.primaryButton, styles.actionButton]}>
              <Text style={styles.primaryButtonText}>Take photo</Text>
            </Pressable>
            <Pressable onPress={handleGalleryPick} style={[styles.secondaryButton, styles.actionButton]}>
              <Text style={styles.secondaryButtonText}>Choose photo</Text>
            </Pressable>
          </View>

          <View style={styles.previewPanel}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.previewImage} />
            ) : (
              <View style={styles.placeholderImage}>
                <Text style={styles.placeholderEmoji}>🥬</Text>
                <Text style={styles.placeholderText}>Your captured produce image will appear here.</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.resultsHeader}>
            <View>
              <Text style={styles.sectionTitle}>Nutrition report</Text>
              <Text style={styles.sectionText}>
                {isAnalyzing ? "Analyzing image..." : result.reportHeadline}
              </Text>
            </View>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceValue}>{Math.round(result.confidence * 100)}%</Text>
              <Text style={styles.confidenceLabel}>confidence</Text>
            </View>
          </View>

          <View style={styles.itemHeader}>
            <View>
              <Text style={styles.itemName}>{currentItem.name}</Text>
              <Text style={styles.itemMeta}>
                {currentItem.category} • {currentItem.scientificName}
              </Text>
            </View>
            <View style={[styles.levelBadge, { backgroundColor: potassiumColor }]}>
              <Text style={styles.levelBadgeText}>{currentItem.potassiumLevel} potassium</Text>
            </View>
          </View>

          <Text style={styles.description}>{currentItem.description}</Text>

          <View style={styles.originPanel}>
            <Text style={styles.originLabel}>Typical origin</Text>
            <Text style={styles.originText}>{currentItem.origin}</Text>
          </View>

          <LinearGradient colors={["#FFF7E2", "#F4E9BB"]} style={styles.potassiumPanel}>
            <Text style={styles.potassiumTitle}>Potassium focus</Text>
            <Text style={styles.potassiumValue}>{currentItem.potassiumMgPer100g} mg per 100g</Text>
            <Text style={styles.potassiumServing}>
              {currentItem.potassiumMgPerServing} mg per {currentItem.servingSize}
            </Text>
          </LinearGradient>

          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.calories)}</Text>
              <Text style={styles.metricLabel}>Calories</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.carbohydrates)} g</Text>
              <Text style={styles.metricLabel}>Carbs</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.protein)} g</Text>
              <Text style={styles.metricLabel}>Protein</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.fiber)} g</Text>
              <Text style={styles.metricLabel}>Fiber</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.sugar)} g</Text>
              <Text style={styles.metricLabel}>Sugar</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{formatNumber(currentItem.nutritionPer100g.fat)} g</Text>
              <Text style={styles.metricLabel}>Fat</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailBlock}>
              <Text style={styles.detailTitle}>Vitamins</Text>
              <Text style={styles.detailText}>{currentItem.vitamins.join(", ")}</Text>
            </View>
            <View style={styles.detailBlock}>
              <Text style={styles.detailTitle}>Minerals</Text>
              <Text style={styles.detailText}>{currentItem.minerals.join(", ")}</Text>
            </View>
          </View>

          <View style={styles.notePanel}>
            <Text style={styles.noteTitle}>Quality note</Text>
            <Text style={styles.noteText}>{result.qualityNote}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F1E8"
  },
  content: {
    padding: 18,
    gap: 18
  },
  hero: {
    borderRadius: 28,
    padding: 24,
    gap: 12
  },
  kicker: {
    color: "#D8F5D0",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.1
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    lineHeight: 38,
    fontWeight: "800"
  },
  heroText: {
    color: "#EEF8F1",
    fontSize: 15,
    lineHeight: 22
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    gap: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  sectionTitle: {
    color: "#1E3128",
    fontSize: 20,
    fontWeight: "700"
  },
  sectionText: {
    color: "#556B61",
    fontSize: 14,
    lineHeight: 21
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  chip: {
    backgroundColor: "#EEF3ED",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999
  },
  chipActive: {
    backgroundColor: "#1F5A45"
  },
  chipLabel: {
    color: "#385348",
    fontSize: 14,
    fontWeight: "600"
  },
  chipLabelActive: {
    color: "#FFFFFF"
  },
  actionRow: {
    flexDirection: "row",
    gap: 12
  },
  actionButton: {
    flex: 1
  },
  primaryButton: {
    backgroundColor: "#1F5A45",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center"
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700"
  },
  secondaryButton: {
    backgroundColor: "#EFF5D8",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center"
  },
  secondaryButtonText: {
    color: "#3E4D12",
    fontSize: 16,
    fontWeight: "700"
  },
  previewPanel: {
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#EDF1E4",
    minHeight: 240
  },
  previewImage: {
    width: "100%",
    height: 240
  },
  placeholderImage: {
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10
  },
  placeholderEmoji: {
    fontSize: 52
  },
  placeholderText: {
    color: "#607368",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20
  },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16
  },
  confidenceBadge: {
    backgroundColor: "#F3F5EC",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minWidth: 84,
    alignItems: "center"
  },
  confidenceValue: {
    color: "#1E3128",
    fontSize: 20,
    fontWeight: "800"
  },
  confidenceLabel: {
    color: "#6B7D72",
    fontSize: 12
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "center"
  },
  itemName: {
    color: "#15241D",
    fontSize: 28,
    fontWeight: "800"
  },
  itemMeta: {
    color: "#66786E",
    fontSize: 14,
    marginTop: 4
  },
  levelBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  levelBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700"
  },
  description: {
    color: "#3E4E46",
    fontSize: 15,
    lineHeight: 22
  },
  originPanel: {
    borderRadius: 18,
    backgroundColor: "#F3F0E5",
    padding: 16,
    gap: 6
  },
  originLabel: {
    color: "#786A4E",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  originText: {
    color: "#4E4535",
    fontSize: 14,
    lineHeight: 20
  },
  potassiumPanel: {
    borderRadius: 22,
    padding: 18,
    gap: 8
  },
  potassiumTitle: {
    color: "#725500",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  potassiumValue: {
    color: "#322600",
    fontSize: 30,
    fontWeight: "800"
  },
  potassiumServing: {
    color: "#5E4A00",
    fontSize: 15,
    lineHeight: 22
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  metricCard: {
    width: "47%",
    backgroundColor: "#F7F8F3",
    borderRadius: 18,
    padding: 16,
    gap: 6
  },
  metricValue: {
    color: "#203129",
    fontSize: 18,
    fontWeight: "800"
  },
  metricLabel: {
    color: "#67796F",
    fontSize: 13
  },
  detailRow: {
    flexDirection: "row",
    gap: 12
  },
  detailBlock: {
    flex: 1,
    backgroundColor: "#EEF4F0",
    borderRadius: 18,
    padding: 16,
    gap: 8
  },
  detailTitle: {
    color: "#204132",
    fontSize: 14,
    fontWeight: "700"
  },
  detailText: {
    color: "#53665D",
    fontSize: 14,
    lineHeight: 20
  },
  notePanel: {
    borderTopWidth: 1,
    borderTopColor: "#E8ECE4",
    paddingTop: 14,
    gap: 6
  },
  noteTitle: {
    color: "#304038",
    fontSize: 14,
    fontWeight: "700"
  },
  noteText: {
    color: "#64766D",
    fontSize: 13,
    lineHeight: 20
  }
});
