import { produceCatalog } from "../data/produce";

const keywordMap: Record<string, string> = {
  banana: "banana",
  plantain: "banana",
  spinach: "spinach",
  leaf: "spinach",
  leafy: "spinach",
  carrot: "carrot",
  carrots: "carrot",
  apple: "apple",
  longbean: "long-beans",
  "long beans": "long-beans",
  "yardlong bean": "long-beans",
  "yard long bean": "long-beans",
  bean: "long-beans",
  beans: "long-beans"
};

const normalize = (label: string) => label.trim().toLowerCase();

export const mapVisionLabelsToProduceId = (labels: string[]) => {
  for (const rawLabel of labels) {
    const label = normalize(rawLabel);

    if (keywordMap[label]) {
      return keywordMap[label];
    }

    for (const [keyword, produceId] of Object.entries(keywordMap)) {
      if (label.includes(keyword)) {
        return produceId;
      }
    }
  }

  return undefined;
};

export const isSupportedProduceId = (id?: string) =>
  !!id && produceCatalog.some((item) => item.id === id);
