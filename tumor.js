const fs = require("fs");
const sharp = require("sharp");
const aiplatform = require("@google-cloud/aiplatform");

const { PredictionServiceClient } = aiplatform.v1;
const { helpers } = aiplatform;

const projectId = "937335954460";
const location = "us-central1";
const endpointId = "9140926806713434112";

async function drawBoundingBox(imagePath, response) {
  const prediction = response.predictions[0].structValue.fields;

  const confidence =
    prediction.confidences.listValue.values[0].numberValue;

  if (confidence < 0.8) {
    console.log("No tumor detected. Confidence too low.");
    return;
  }

  const bbox =
    prediction.bboxes.listValue.values[0].listValue.values;

  const xMin = bbox[0].numberValue;
  const xMax = bbox[1].numberValue;
  const yMin = bbox[2].numberValue;
  const yMax = bbox[3].numberValue;

  const image = sharp(imagePath);
  const metadata = await image.metadata();

  const width = metadata.width;
  const height = metadata.height;

  const left = Math.round(xMin * width);
  const top = Math.round(yMin * height);
  const boxWidth = Math.round((xMax - xMin) * width);
  const boxHeight = Math.round((yMax - yMin) * height);

  const svg = `
  <svg width="${width}" height="${height}">
    <rect
      x="${left}"
      y="${top}"
      width="${boxWidth}"
      height="${boxHeight}"
      fill="none"
      stroke="red"
      stroke-width="4"
    />
    <text
      x="${left}"
      y="${Math.max(25, top - 10)}"
      font-size="24"
      fill="red"
    >
      Tumor ${(confidence * 100).toFixed(1)}%
    </text>
  </svg>`;

  await image
    .composite([
      {
        input: Buffer.from(svg),
        top: 0,
        left: 0,
      },
    ])
    .toFile("brain-mri-result.jpg");

  console.log("Saved: brain-mri-result.jpg");
}

async function detectBrainTumor(imagePath) {
  const client = new PredictionServiceClient({
    apiEndpoint: `${location}-aiplatform.googleapis.com`,
    keyFilename: "C:/Users/daksh/Downloads/brain-tumor-api.json",
  });

  const endpoint = `projects/${projectId}/locations/${location}/endpoints/${endpointId}`;

  const imageBytes = fs.readFileSync(imagePath).toString("base64");

  const instance = helpers.toValue({
    content: imageBytes,
  });

  const parameters = helpers.toValue({
    confidenceThreshold: 0.8,
    maxPredictions: 1,
  });

  const request = {
    endpoint,
    instances: [instance],
    parameters,
  };

  const [response] = await client.predict(request);

  await drawBoundingBox(imagePath, response);

  return response;
}

detectBrainTumor("./brain-mri.jpg")
  .then(() => {
    console.log("SUCCESS");
  })
  .catch((err) => {
    console.error("ERROR:");
    console.error(err);
  });