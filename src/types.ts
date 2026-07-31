export type PotassiumLevel = "Low" | "Moderate" | "High";

export type NutritionSource = {
  name: string;
  url: string;
  basis: string;
};

export type ProduceItem = {
  id: string;
  name: string;
  sinhalaName?: string;
  scientificName: string;
  referenceImageUrl?: string;
  category: "Fruit" | "Vegetable";
  origin: string;
  description: string;
  colorHint: string;
  potassiumLevel: PotassiumLevel;
  potassiumMgPer100g: number;
  potassiumMgPerServing: number;
  servingSize: string;
  confidenceRange: [number, number];
  nutritionPer100g: {
    calories: number;
    carbohydrates: number;
    protein: number;
    fat: number;
    fiber: number;
    sugar: number;
  };
  vitamins: string[];
  minerals: string[];
  source: NutritionSource;
};

export type AnalysisResult = {
  item: ProduceItem;
  confidence: number;
  reportHeadline: string;
  qualityNote: string;
  recognitionSource?: "catalog-fallback" | "google-vision";
};
