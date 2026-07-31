import http from "node:http";

const PORT = Number(process.env.PORT || 8787);
const GOOGLE_CLOUD_VISION_API_KEY = process.env.GOOGLE_CLOUD_VISION_API_KEY;

if (!GOOGLE_CLOUD_VISION_API_KEY) {
  console.warn(
    "GOOGLE_CLOUD_VISION_API_KEY is not set. The Vision backend will reject recognition requests."
  );
}

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
};

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method !== "POST" || req.url !== "/recognize-produce") {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  if (!GOOGLE_CLOUD_VISION_API_KEY) {
    sendJson(res, 500, {
      error: "GOOGLE_CLOUD_VISION_API_KEY is missing on the backend."
    });
    return;
  }

  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", async () => {
    try {
      const parsed = JSON.parse(body);
      const imageBase64 = parsed?.imageBase64;

      if (!imageBase64) {
        sendJson(res, 400, { error: "imageBase64 is required." });
        return;
      }

      const visionResponse = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_CLOUD_VISION_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            requests: [
              {
                image: {
                  content: imageBase64
                },
                features: [
                  {
                    type: "LABEL_DETECTION",
                    maxResults: 10
                  },
                  {
                    type: "OBJECT_LOCALIZATION",
                    maxResults: 5
                  }
                ]
              }
            ]
          })
        }
      );

      const result = await visionResponse.json();

      if (!visionResponse.ok) {
        sendJson(res, visionResponse.status, {
          error: result?.error?.message || "Google Vision request failed."
        });
        return;
      }

      const annotation = result?.responses?.[0] ?? {};
      const labelAnnotations = annotation?.labelAnnotations ?? [];
      const localizedObjects = annotation?.localizedObjectAnnotations ?? [];

      const labels = [
        ...localizedObjects.map((item) => item?.name).filter(Boolean),
        ...labelAnnotations.map((item) => item?.description).filter(Boolean)
      ];

      const topConfidence =
        localizedObjects[0]?.score ?? labelAnnotations[0]?.score ?? 0;

      sendJson(res, 200, {
        labels,
        confidence: topConfidence,
        source: "google-vision"
      });
    } catch (error) {
      sendJson(res, 500, {
        error: error instanceof Error ? error.message : "Unexpected server error."
      });
    }
  });
});

server.listen(PORT, () => {
  console.log(`Google Vision proxy listening on http://localhost:${PORT}`);
});
