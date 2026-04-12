# server.py
from flask import Flask, request, jsonify
from ultralytics import YOLO
from PIL import Image
import os

app = Flask(__name__)
model = YOLO("yolov8n.pt")

CALORIES = {
    "apple": 52, "banana": 89, "pizza": 266,
    "burger": 295, "rice": 130, "salad": 20,
    "sandwich": 210, "pasta": 220, "cake": 350,
}

os.makedirs("uploads", exist_ok=True)

@app.route("/detect", methods=["POST"])
def detect():
    file = request.files["image"]
    img_path = os.path.join(os.getcwd(), "uploads", file.filename)
    file.save(img_path)

    # ✅ Convert to jpg so YOLO always gets a supported format
    jpg_path = os.path.join(os.getcwd(), "uploads", "converted.jpg")
    Image.open(img_path).convert("RGB").save(jpg_path, "JPEG")
    os.remove(img_path)

    results = model(jpg_path)
    detections = []
    for r in results:
        for box in r.boxes:
            label = model.names[int(box.cls)]
            confidence = float(box.conf)
            calories = CALORIES.get(label.lower(), "unknown")
            detections.append({
                "food": label,
                "confidence": round(confidence, 2),
                "calories_per_100g": calories
            })

    os.remove(jpg_path)
    return jsonify({"detections": detections})

if __name__ == "__main__":
    app.run(port=5001, debug=True)