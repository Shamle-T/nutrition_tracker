import * as FileSystem from "expo-file-system";

import { visionConfig } from "../config/vision";

type VisionBackendResponse = {
  confidence?: number;
  labels: string[];
  source: "google-vision";
};

export const recognizeProduceFromImage = async (imageUri: string) => {
  const base64Image = await FileSystem.readAsStringAsync(imageUri, {
    encoding: FileSystem.EncodingType.Base64
  });

  const response = await fetch(`${visionConfig.backendBaseUrl}/recognize-produce`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      imageBase64: base64Image
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Vision backend request failed.");
  }

  return (await response.json()) as VisionBackendResponse;
};
