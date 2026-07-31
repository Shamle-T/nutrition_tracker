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
  TextInput,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { useFonts } from "expo-font";
import { Newsreader_700Bold } from "@expo-google-fonts/newsreader";

import { produceCatalog } from "./src/data/produce";
import { AnalysisResult } from "./src/types";
import { recognizeProduceFromImage } from "./src/services/vision";
import { buildProduceAnalysis, analyzeProduce } from "./src/utils/analyzer";
import { isSupportedProduceId, mapVisionLabelsToProduceId } from "./src/utils/produce-mapping";

type TabKey = "scan" | "history";

type HistoryEntry = {
  id: string;
  imageUri: string | null;
  result: AnalysisResult;
  scannedAt: string;
};

const potassiumColors = {
  High: "#C63D2F",
  Moderate: "#C77700",
  Low: "#2E7D32"
} as const;

const formatNumber = (value: number) => {
  const hasDecimal = value % 1 !== 0;
  return hasDecimal ? value.toFixed(1) : String(value);
};

const formatProduceName = (name: string, sinhalaName?: string) =>
  sinhalaName ? `${name} | ${sinhalaName}` : name;

const formatScanTime = (date: Date) =>
  date.toLocaleString("en-SG", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });

export default function App() {
  const [fontsLoaded] = useFonts({
    Newsreader_700Bold
  });
  const [activeTab, setActiveTab] = useState<TabKey>("scan");
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [manualQuery, setManualQuery] = useState("");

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

  const appendHistory = (analysis: AnalysisResult, imageUri: string | null) => {
    const scannedAt = new Date();
    const entry: HistoryEntry = {
      id: `${scannedAt.getTime()}`,
      imageUri,
      result: analysis,
      scannedAt: formatScanTime(scannedAt)
    };

    setHistory((current) => [entry, ...current]);
  };

  const runAnalysis = async (uri: string | null) => {
    setPreviewUri(uri);
    setIsAnalyzing(true);
    setResult(null);
    setActiveTab("scan");

    await new Promise((resolve) => setTimeout(resolve, 900));

    let analysis: AnalysisResult;

    if (uri) {
      try {
        const visionResult = await recognizeProduceFromImage(uri);
        const produceId = mapVisionLabelsToProduceId(visionResult.labels);

        if (produceId && isSupportedProduceId(produceId)) {
          analysis = buildProduceAnalysis(
            produceId,
            visionResult.confidence ?? 0.75,
            "google-vision"
          );
        } else {
          analysis = analyzeProduce();
        }
      } catch {
        analysis = analyzeProduce();
      }
    } else {
      analysis = analyzeProduce();
    }

    setResult(analysis);
    appendHistory(analysis, uri);
    setIsAnalyzing(false);
  };

  const runManualSearch = async (produceId: string) => {
    setPreviewUri(null);
    setIsAnalyzing(true);
    setResult(null);
    setActiveTab("scan");

    await new Promise((resolve) => setTimeout(resolve, 350));

    const analysis = analyzeProduce(produceId);
    setResult(analysis);
    appendHistory(analysis, null);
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

  const openHistoryEntry = (entry: HistoryEntry) => {
    setPreviewUri(entry.imageUri);
    setResult(entry.result);
    setActiveTab("scan");
  };

  const deleteHistoryEntry = (entryId: string) => {
    setHistory((current) => current.filter((entry) => entry.id !== entryId));
  };

  const currentItem = result?.item ?? null;
  const potassiumColor = currentItem ? potassiumColors[currentItem.potassiumLevel] : "#1F5A45";
  const normalizedQuery = manualQuery.trim().toLowerCase();
  const filteredProduce = normalizedQuery
    ? produceCatalog.filter(
        (item) =>
          item.name.toLowerCase().includes(normalizedQuery) ||
          item.sinhalaName?.includes(manualQuery.trim())
      )
    : produceCatalog.slice(0, 5);

  if (!fontsLoaded) {
    return <SafeAreaView style={styles.safeArea} />;
  }

  const renderScanTab = () => (
    <>
      <LinearGradient colors={["#F7F4EA", "#EEF3E7"]} style={styles.hero}>
        <View style={styles.heroArtworkLarge} />
        <View style={styles.heroArtworkSmall} />
        <Text style={styles.kicker}>Nutrition Tracker</Text>
      </LinearGradient>

      <View style={styles.card}>
        <View style={styles.scanHeaderRow}>
          <View style={styles.scanHeaderBlock}>
            <Text style={styles.sectionTitle}>Scan food</Text>
            <Text style={styles.sectionText}>Capture an image or upload one from your device.</Text>
          </View>
          <View style={styles.scanHeaderBadge}>
            <Text style={styles.scanHeaderBadgeText}>Live scan</Text>
          </View>
        </View>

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
              <Text style={styles.placeholderEmoji}>📷</Text>
              <Text style={styles.placeholderTitle}>Ready to scan</Text>
              <Text style={styles.placeholderText}>
                Take a photo or choose one from your gallery to generate a nutrition report.
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Manual search</Text>
        <Text style={styles.sectionText}>
          Search produce directly when you want to review nutrition without using the camera.
        </Text>

        <View style={styles.searchBox}>
          <TextInput
            value={manualQuery}
            onChangeText={setManualQuery}
            placeholder="Search banana, spinach, carrot..."
            placeholderTextColor="#8A988F"
            style={styles.searchInput}
          />
        </View>

        <View style={styles.searchResults}>
          {filteredProduce.length === 0 ? (
            <View style={styles.searchEmpty}>
              <Text style={styles.searchEmptyTitle}>No matches found</Text>
              <Text style={styles.searchEmptyText}>Try a different fruit or vegetable name.</Text>
            </View>
          ) : (
            filteredProduce.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => runManualSearch(item.id)}
                style={styles.searchResultCard}
              >
                <View style={styles.searchResultBody}>
                  <Text style={styles.searchResultName}>
                    {formatProduceName(item.name, item.sinhalaName)}
                  </Text>
                  <Text style={styles.searchResultMeta}>{item.category}</Text>
                </View>
                <View
                  style={[
                    styles.searchResultBadge,
                    { backgroundColor: potassiumColors[item.potassiumLevel] }
                  ]}
                >
                  <Text style={styles.searchResultBadgeText}>{item.potassiumLevel}</Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Nutrition report</Text>
        {!isAnalyzing && result && currentItem ? (
          <Text style={styles.sectionText}>All nutrition values below are shown per 100 g.</Text>
        ) : null}

        {isAnalyzing ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Analyzing image...</Text>
            <Text style={styles.emptyStateText}>
              Preparing a produce result and nutrition summary.
            </Text>
          </View>
        ) : !result || !currentItem ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No report yet</Text>
            <Text style={styles.emptyStateText}>
              Scan or search for a fruit or vegetable to view its nutrition details.
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.resultsHeader}>
              <View style={styles.headerTextBlock}>
                <Text style={styles.itemName}>
                  {formatProduceName(currentItem.name, currentItem.sinhalaName)}
                </Text>
                <Text style={styles.itemMeta}>{currentItem.category}</Text>
                <Text style={styles.sectionText}>{result.reportHeadline}</Text>
              </View>
              <View style={styles.confidenceBadge}>
                <Text style={styles.confidenceValue}>{Math.round(result.confidence * 100)}%</Text>
                <Text style={styles.confidenceLabel}>confidence</Text>
              </View>
            </View>

            <View style={[styles.levelBadge, { backgroundColor: potassiumColor }]}>
              <Text style={styles.levelBadgeText}>{currentItem.potassiumLevel} potassium</Text>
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

            <View style={styles.infoRow}>
              <View style={styles.infoBlock}>
                <Text style={styles.noteTitle}>Quality note</Text>
                <Text style={styles.noteText}>{result.qualityNote}</Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.sourceTitle}>Data source</Text>
                <Text style={styles.sourceText}>{currentItem.source.name}</Text>
                <Text style={styles.sourceMeta}>{currentItem.source.basis}</Text>
              </View>
            </View>
          </>
        )}
      </View>
    </>
  );

  const renderHistoryTab = () => (
    <>
      <LinearGradient colors={["#F7F4EA", "#EEF3E7"]} style={styles.hero}>
        <Text style={styles.kicker}>History</Text>
        <Text style={styles.heroTitle}>Review previously scanned produce.</Text>
        <Text style={styles.heroText}>
          Reopen recent results and compare nutrition details without scanning again.
        </Text>
      </LinearGradient>

      <View style={styles.card}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>Recent scans</Text>
          <Text style={styles.historyCount}>{history.length} items</Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No history yet</Text>
            <Text style={styles.emptyStateText}>
              Your scanned fruits and vegetables will appear here after the first completed search or scan.
            </Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {history.map((entry) => {
              const item = entry.result.item;
              const badgeColor = potassiumColors[item.potassiumLevel];

              return (
                <View key={entry.id} style={styles.historyCard}>
                  {item.referenceImageUrl ? (
                    <Image source={{ uri: item.referenceImageUrl }} style={styles.historyImage} />
                  ) : entry.imageUri ? (
                    <Image source={{ uri: entry.imageUri }} style={styles.historyImage} />
                  ) : (
                    <View style={styles.historyImageFallback}>
                      <Text style={styles.historyFallbackLabel}>SEARCH</Text>
                    </View>
                  )}

                  <View style={styles.historyBody}>
                    <Text style={styles.historyName}>
                      {formatProduceName(item.name, item.sinhalaName)}
                    </Text>
                    <Text style={styles.historyMeta}>{item.category}</Text>
                    <Text style={styles.historyPotassium}>{item.potassiumMgPer100g} mg potassium per 100g</Text>
                    <Text style={styles.historyTime}>Scanned {entry.scannedAt}</Text>
                    <Pressable onPress={() => openHistoryEntry(entry)} style={styles.historyOpenButton}>
                      <Text style={styles.historyOpenButtonText}>Open report</Text>
                    </Pressable>
                  </View>

                  <View style={styles.historyActions}>
                    <View style={[styles.historyBadge, { backgroundColor: badgeColor }]}>
                      <Text style={styles.historyBadgeText}>{item.potassiumLevel}</Text>
                    </View>
                    <Pressable
                      onPress={() => deleteHistoryEntry(entry.id)}
                      style={styles.deleteButton}
                    >
                      <Text style={styles.deleteButtonText}>🗑</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === "scan" ? renderScanTab() : renderHistoryTab()}
      </ScrollView>

      <View style={styles.tabBar}>
        <Pressable
          onPress={() => setActiveTab("scan")}
          style={[styles.tabButton, activeTab === "scan" && styles.tabButtonActive]}
        >
          <Text style={[styles.tabLabel, activeTab === "scan" && styles.tabLabelActive]}>Scan</Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab("history")}
          style={[styles.tabButton, activeTab === "history" && styles.tabButtonActive]}
        >
          <Text style={[styles.tabLabel, activeTab === "history" && styles.tabLabelActive]}>History</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F4F1E8"
  },
  content: {
    padding: 20,
    paddingBottom: 110,
    gap: 18
  },
  hero: {
    borderRadius: 30,
    padding: 24,
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E1E7DA",
    overflow: "hidden"
  },
  heroArtworkLarge: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(126, 167, 124, 0.16)",
    top: -50,
    right: -20
  },
  heroArtworkSmall: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: "rgba(244, 196, 116, 0.18)",
    bottom: -36,
    left: -12
  },
  kicker: {
    color: "#21372C",
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.4,
    textAlign: "center",
    fontFamily: "Newsreader_700Bold"
  },
  heroTitle: {
    color: "#1D2A1E",
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "800",
    textAlign: "center"
  },
  heroText: {
    color: "#5E6F61",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center"
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    gap: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  scanHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12
  },
  scanHeaderBlock: {
    flex: 1,
    gap: 4
  },
  scanHeaderBadge: {
    backgroundColor: "#EAF1E7",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  scanHeaderBadgeText: {
    color: "#1F5A45",
    fontSize: 12,
    fontWeight: "700"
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
    fontSize: 44
  },
  placeholderTitle: {
    color: "#274034",
    fontSize: 22,
    fontWeight: "700"
  },
  placeholderText: {
    color: "#607368",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20
  },
  searchBox: {
    backgroundColor: "#F7F8F3",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E4E9DE",
    paddingHorizontal: 16,
    paddingVertical: 4
  },
  searchInput: {
    color: "#1F3027",
    fontSize: 15,
    paddingVertical: 12
  },
  searchResults: {
    gap: 10
  },
  searchResultCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: "#F8F9F4",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#E6ECE0"
  },
  searchResultBody: {
    flex: 1,
    gap: 2
  },
  searchResultName: {
    color: "#1C2E25",
    fontSize: 16,
    fontWeight: "700"
  },
  searchResultMeta: {
    color: "#6A7C72",
    fontSize: 13
  },
  searchResultBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  searchResultBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700"
  },
  searchEmpty: {
    borderRadius: 18,
    backgroundColor: "#F7F8F3",
    borderWidth: 1,
    borderColor: "#E4E9DE",
    padding: 18,
    gap: 6,
    alignItems: "center"
  },
  searchEmptyTitle: {
    color: "#1F3027",
    fontSize: 16,
    fontWeight: "700"
  },
  searchEmptyText: {
    color: "#66786E",
    fontSize: 13,
    textAlign: "center"
  },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 16
  },
  headerTextBlock: {
    flex: 1,
    gap: 6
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
  itemName: {
    color: "#15241D",
    fontSize: 28,
    fontWeight: "800"
  },
  itemMeta: {
    color: "#66786E",
    fontSize: 14,
    marginTop: 2
  },
  levelBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start"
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
    gap: 12,
    alignItems: "stretch"
  },
  detailBlock: {
    flex: 1,
    backgroundColor: "#EEF4F0",
    borderRadius: 18,
    padding: 16,
    gap: 8,
    minHeight: 90,
    justifyContent: "flex-start"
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
  infoRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "stretch"
  },
  infoBlock: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: "#E8ECE4",
    paddingTop: 14,
    gap: 6,
    minHeight: 96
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
  },
  sourceTitle: {
    color: "#304038",
    fontSize: 14,
    fontWeight: "700"
  },
  sourceText: {
    color: "#46584F",
    fontSize: 13,
    fontWeight: "600"
  },
  sourceMeta: {
    color: "#66786E",
    fontSize: 12,
    lineHeight: 18
  },
  emptyState: {
    minHeight: 180,
    borderRadius: 20,
    backgroundColor: "#F7F8F3",
    borderWidth: 1,
    borderColor: "#E4E9DE",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 8
  },
  emptyStateTitle: {
    color: "#1F3027",
    fontSize: 22,
    fontWeight: "700"
  },
  emptyStateText: {
    color: "#66786E",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center"
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  historyCount: {
    color: "#66786E",
    fontSize: 14,
    fontWeight: "600"
  },
  historyList: {
    gap: 14
  },
  historyCard: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: "#F8F9F4",
    borderWidth: 1,
    borderColor: "#E6ECE0",
    alignItems: "flex-start"
  },
  historyImage: {
    width: 66,
    height: 66,
    borderRadius: 16
  },
  historyImageFallback: {
    width: 66,
    height: 66,
    borderRadius: 16,
    backgroundColor: "#EDF1E4",
    alignItems: "center",
    justifyContent: "center"
  },
  historyFallbackLabel: {
    fontSize: 12,
    letterSpacing: 1,
    color: "#586A5F",
    fontWeight: "800"
  },
  historyBody: {
    flex: 1,
    gap: 1,
    justifyContent: "flex-start"
  },
  historyActions: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    alignSelf: "stretch",
    paddingVertical: 2
  },
  historyName: {
    color: "#1C2E25",
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 20
  },
  historyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999
  },
  historyBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700"
  },
  historyMeta: {
    color: "#65776D",
    fontSize: 12,
    lineHeight: 16
  },
  historyPotassium: {
    color: "#2D4539",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16
  },
  historyTime: {
    color: "#7A8C81",
    fontSize: 12,
    lineHeight: 16
  },
  deleteButton: {
    backgroundColor: "#F8E3DF",
    borderRadius: 999,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center"
  },
  deleteButtonText: {
    color: "#A3372B",
    fontSize: 16,
    fontWeight: "700"
  },
  historyOpenButton: {
    alignSelf: "flex-start",
    marginTop: 4,
    backgroundColor: "#EAF1E7",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  historyOpenButtonText: {
    color: "#1F5A45",
    fontSize: 11,
    fontWeight: "700"
  },
  tabBar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E2E8DC",
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8
  },
  tabButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  tabButtonActive: {
    backgroundColor: "#EAF1E7"
  },
  tabLabel: {
    color: "#718278",
    fontSize: 14,
    fontWeight: "700"
  },
  tabLabelActive: {
    color: "#1F5A45"
  }
});
