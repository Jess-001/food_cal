import { useState } from "react";
import "./App.css";

export default function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }

  async function handleAnalyze() {
    if (!image) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("image", image);

    try {
      const res = await fetch("http://localhost:3000/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data.result);
    } catch (err) {
      setError("❌ Could not connect to server. Is backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>🥗 Food Calorie Tracker</h1>
        <p>Upload a food photo to get instant calorie info</p>
      </header>

      <div className="card">
        <label className="upload-area">
          <input type="file" accept="image/*" onChange={handleImageChange} hidden />
          {preview ? (
            <img src={preview} alt="preview" className="preview-img" />
          ) : (
            <div className="upload-placeholder">
              <span className="icon">📷</span>
              <p>Click to upload a food image</p>
              <small>JPG, PNG supported</small>
            </div>
          )}
        </label>

        <button onClick={handleAnalyze} disabled={!image || loading}>
          {loading ? "🔍 Analyzing..." : "Analyze Calories"}
        </button>

        {error && <div className="result error">{error}</div>}

        {result && (
          <div className="result">
            <h3>📊 Results</h3>
            <p>{result}</p>
          </div>
        )}
      </div>
    </div>
  );
}