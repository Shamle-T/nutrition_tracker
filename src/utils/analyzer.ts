import { produceCatalog } from "../data/produce";
import { AnalysisResult, ProduceItem } from "../types";

const pickConfidence = ([min, max]: ProduceItem["confidenceRange"]) => {
  const raw = min + Math.random() * (max - min);
  return Number(raw.toFixed(2));
};

export const analyzeProduce = (preferredId?: string): AnalysisResult => {
  const fallbackIndex = Math.floor(Math.random() * produceCatalog.length);
  const selected =
    produceCatalog.find((item) => item.id === preferredId) ?? produceCatalog[fallbackIndex];
  const confidence = pickConfidence(selected.confidenceRange);

  return {
    item: selected,
    confidence,
    reportHeadline:
      selected.potassiumLevel === "High"
        ? `${selected.name} is a strong potassium candidate for your tracker.`
        : `${selected.name} adds useful nutrition data with a milder potassium load.`,
    qualityNote:
      confidence >= 0.9
        ? "Recognition confidence is high for this result."
        : "Recognition confidence is acceptable, but a sharper close-up image may improve accuracy.",
    recognitionSource: "catalog-fallback"
  };
};

export const buildProduceAnalysis = (
  produceId: string,
  confidence: number,
  recognitionSource: AnalysisResult["recognitionSource"] = "google-vision"
): AnalysisResult => {
  const selected = produceCatalog.find((item) => item.id === produceId);

  if (!selected) {
    return analyzeProduce();
  }

  const normalizedConfidence = Number(confidence.toFixed(2));

  return {
    item: selected,
    confidence: normalizedConfidence,
    reportHeadline:
      selected.potassiumLevel === "High"
        ? `${selected.name} is a strong potassium candidate for your tracker.`
        : `${selected.name} adds useful nutrition data with a milder potassium load.`,
    qualityNote:
      normalizedConfidence >= 0.9
        ? "Recognition confidence is high for this result."
        : "Recognition confidence is acceptable, but a sharper close-up image may improve accuracy.",
    recognitionSource
  };
};
