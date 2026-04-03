console.log("script started");
require('dotenv').config();
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const cors = require('cors');
const fileSystem = require('fs');

const app = express();
app.use(cors());

const upload = multer({ dest: 'uploads/' });

app.post('/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const imageData = fileSystem.readFileSync(req.file.path);
    const base64Image = imageData.toString('base64');
    const mimeType = req.file.mimetype;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [
            { text: "Identify the food in this image and estimate its calories. Give the food name, estimated calories (assume a standard serving size), and a brief breakdown. Be concise." },
            { inline_data: { mime_type: mimeType, data: base64Image } }
          ]
        }]
      }
    );

    const result = response.data.candidates[0].content.parts[0].text;
    fileSystem.unlinkSync(req.file.path);
    res.json({ result });

  } catch (err) {
    console.error('Full error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('✅ Server running on http://localhost:3000'));