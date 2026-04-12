console.log("script started");
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const cors = require('cors');
const fileSystem = require('fs');
const FormData = require('form-data');

const app = express();
app.use(cors());

const upload = multer({ dest: 'uploads/' });

app.post('/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    // Send image to Python YOLO microservice
    const form = new FormData();
    form.append('image', fileSystem.createReadStream(req.file.path), req.file.originalname);

    const response = await axios.post('http://localhost:5001/detect', form, {
      headers: form.getHeaders()
    });

    const detections = response.data.detections;

    // Format result like your old Gemini text response so frontend needs no changes
    let result = '';
    if (detections.length === 0) {
      result = 'No food items detected in the image. Try a clearer photo.';
    } else {
      result = detections.map(d => {
        const cal = d.calories_per_100g !== 'unknown'
          ? `~${d.calories_per_100g} kcal per 100g`
          : 'Calories data not available';
        return `${d.food} (${Math.round(d.confidence * 100)}% confidence) — ${cal}`;
      }).join('\n');
    }

    fileSystem.unlinkSync(req.file.path);
    res.json({ result });

  } catch (err) {
    console.error('Full error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('✅ Server running on http://localhost:3000'));