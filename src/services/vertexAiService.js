const fs = require("fs");
const aiplatform = require("@google-cloud/aiplatform");

const { PredictionServiceClient } = aiplatform.v1;
const { helpers } = aiplatform;

const client = new PredictionServiceClient({
    apiEndpoint: "us-central1-aiplatform.googleapis.com",
    keyFilename:
        "C:/Users/daksh/Downloads/brain-tumor-api.json",
});

const endpoint =
    "projects/937335954460/locations/us-central1/endpoints/9140926806713434112";

async function predictTumor(imagePath) {
    const imageBytes =
        fs.readFileSync(imagePath).toString("base64");

    const instance = helpers.toValue({
        content: imageBytes,
    });

    const parameters = helpers.toValue({
        confidenceThreshold: 0.8,
        maxPredictions: 1,
    });

    const [response] = await client.predict({
        endpoint,
        instances: [instance],
        parameters,
    });

    return response;
}

module.exports = {
    predictTumor,
};