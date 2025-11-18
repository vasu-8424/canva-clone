import React, { useMemo, useState, useEffect } from "react";
import "./RightSidebar.css";

interface RightSidebarProps {
  showForm: boolean;
  setShowForm: (v: boolean) => void;
  editorData: any[];
  selectedPageIndex: number;
  setSelectedPageIndex: (index: number) => void;
  extractTextFromHtml: (html: string) => string;
  handleTextChange: (layerId: string, newText: string) => void;
  handleImageChange: (layerId: string, newUrl: string) => void;
  handleImageUpload: (layerId: string, file: File) => void;
}

const RightSidebar: React.FC<RightSidebarProps> = ({
  showForm,
  setShowForm,
  editorData,
  selectedPageIndex,
  setSelectedPageIndex,
  extractTextFromHtml,
  handleTextChange,
  handleImageChange,
  handleImageUpload,
}) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      return saved === 'dark';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const textLayers = useMemo(() => {
    const layers = editorData[selectedPageIndex]?.c || {};
    return Object.entries(layers)
      .filter(([_, value]: [string, any]) => value?.e?.f === "TextLayer")
      .map(([key, value]: [string, any]) => ({
        id: key,
        text: extractTextFromHtml(value.g.v),
      }));
  }, [editorData, selectedPageIndex]);

  const imageLayers = useMemo(() => {
    const layers = editorData[selectedPageIndex]?.c || {};
    return Object.entries(layers)
      .filter(([_, value]: [string, any]) => value?.g?.p?.aj && typeof value.g.p.aj === "string")
      .map(([key, value]: [string, any]) => ({
        id: key,
        url: value.g.p.aj,
        originalUrl: value.g.p.y,
      }));
  }, [editorData, selectedPageIndex]);

  return (
    <div className={`sidebar ${showForm ? "open" : ""}`} aria-hidden={!showForm}>
      <div className="sidebarHeader">
        <h3 className="sidebarTitle">🧩 Edit Design</h3>
        <button 
          className={`theme-toggle ${isDark ? 'dark' : 'light'}`}
          onClick={() => setIsDark(v => !v)}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
        <button className="closeButton" aria-label="Close panel" onClick={() => setShowForm(false)}>
          ✕
        </button>
      </div>

      <div className="pageSelector" aria-label="Select page">
        {editorData.map((_, pageIndex) => (
          <button
            key={pageIndex}
            className={`pageButton ${selectedPageIndex === pageIndex ? "active" : ""}`}
            onClick={() => setSelectedPageIndex(pageIndex)}
          >
            Page {pageIndex + 1}
          </button>
        ))}
      </div>

      <div className="content">
        {textLayers.length > 0 ? (
          textLayers.map((layer, index) => (
            <div key={layer.id} className="card">
              <label className="label">Text Layer {index + 1} ({layer.id})</label>
              <textarea
                value={layer.text}
                onChange={(e) => handleTextChange(layer.id, e.target.value)}
                className="textarea"
              />
            </div>
          ))
        ) : (
          <p style={{ color: "#6b7280" }}>No text layers found.</p>
        )}

        {imageLayers.map((layer, index) => (
          <div key={layer.id} className="card">
            <label className="label">Image Layer {index + 1} ({layer.id})</label>
            <img src={layer.url} alt={`Image ${layer.id}`} className="previewImage" />
            <input
              type="text"
              value={layer.url}
              onChange={(e) => handleImageChange(layer.id, e.target.value)}
              placeholder="Paste image URL"
              className="textInput"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(layer.id, file);
              }}
              className="fileInput"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default RightSidebar;
