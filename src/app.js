const {
    detectTumor,
} = require("./controllers/tumorController");

detectTumor("./brain-mri.jpg")
    .then(console.log)
    .catch(console.error);    