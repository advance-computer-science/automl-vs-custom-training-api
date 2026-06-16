function parsePrediction(response) {
  const prediction =
    response.predictions[0].structValue.fields;

  const confidence =
    prediction.confidences.listValue.values[0]
      .numberValue;

  const bbox =
    prediction.bboxes.listValue.values[0]
      .listValue.values;

  return {
    confidence,
    xMin: bbox[0].numberValue,
    xMax: bbox[1].numberValue,
    yMin: bbox[2].numberValue,
    yMax: bbox[3].numberValue,
  };
}

module.exports = {
  parsePrediction,
};