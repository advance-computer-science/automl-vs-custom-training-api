const sharp = require("sharp");

async function drawBoundingBox(
    imagePath,
    prediction,
    outputPath
) {
    const image = sharp(imagePath);

    const metadata =
        await image.metadata();

    const width = metadata.width;
    const height = metadata.height;

    const left =
        prediction.xMin * width;

    const top =
        prediction.yMin * height;

    const boxWidth =
        (prediction.xMax -
            prediction.xMin) *
        width;

    const boxHeight =
        (prediction.yMax -
            prediction.yMin) *
        height;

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
  </svg>
  `;

    await image
        .composite([
            {
                input: Buffer.from(svg),
            },
        ])
        .toFile(outputPath);

    return outputPath;
}

module.exports = {
    drawBoundingBox,
};