const {
    predictTumor,
} = require("../services/vertexAiService");

const {
    parsePrediction,
} = require("../services/predictionParser");

const {
    drawBoundingBox,
} = require("../services/imageProcessingService");

async function detectTumor(
    imagePath
) {
    const response =
        await predictTumor(imagePath);

    const prediction =
        parsePrediction(response);

    const outputPath =
        "brain-mri-result.jpg";

    await drawBoundingBox(
        imagePath,
        prediction,
        outputPath
    );

    return {
        prediction,
        outputPath,
    };
}

module.exports = {
    detectTumor,
};