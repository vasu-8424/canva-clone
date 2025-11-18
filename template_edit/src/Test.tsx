import React, { useRef, useState, useMemo, useEffect } from "react";
import { CanvaEditor, EditorConfig } from "canva-editor";
import { data as sampleData } from "./sampleData";
import { downloadObjectAsJson } from "../packages/editor/src/utils/download.js";
import RightSidebar from "./RightSidebar";
import "./Test.css"; // 👈 Import CSS

const extractTextFromHtml = (html: string): string => {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  return tempDiv.textContent || "";
};

const updateHtmlContent = (html: string, newText: string): string => {
  const regex = /(>)([^<]*)(<\/)/;
  return regex.test(html) ? html.replace(regex, `$1${newText}$3`) : html;
};

const editorConfig: EditorConfig = {
  apis: {
    url: "http://localhost:4000/api",
    searchFonts: "/fonts",
    searchTemplates: "/templates",
    searchTexts: "/texts",
    searchImages: "/images",
    searchShapes: "/shapes",
    searchFrames: "/frames",
    templateKeywordSuggestion: "/template-suggestion",
    textKeywordSuggestion: "/text-suggestion",
    imageKeywordSuggestion: "/image-suggestion",
    shapeKeywordSuggestion: "/shape-suggestion",
    frameKeywordSuggestion: "/frame-suggestion",
  },
  placeholders: {
    searchTemplate: "Search templates",
    searchText: "Search texts",
    searchImage: "Search images",
    searchShape: "Search shapes",
    searchFrame: "Search frames",
  },
  editorAssetsUrl: "http://localhost:4000/api/editor",
  imageKeywordSuggestions: "animal,sport,love,scene,dog,cat,whale",
  templateKeywordSuggestions:
    "mother,sale,discount,fashion,model,deal,motivation,quote",
};

const Test = () => {
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [reloadFlag, setReloadFlag] = useState(false);
  const [editorData, setEditorData] = useState(sampleData);
  const [selectedPageIndex, setSelectedPageIndex] = useState(0);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      return saved === 'dark';
    }
    return false;
  });

  const editorDataRef = useRef(editorData);
  useEffect(() => {
    editorDataRef.current = editorData;
  }, [editorData]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const stableData = useMemo(
    () => ({
      name: "",
      editorConfig: editorDataRef.current,
    }),
    [reloadFlag]
  );

  const handleExport = () => {
    try {
      downloadObjectAsJson("design", editorDataRef.current);
    } catch (err) {
      console.error("Export failed:", err);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsedData = JSON.parse(text);
      setEditorData(parsedData);
      setReloadFlag((v) => !v);
      e.target.value = "";
    } catch (err) {
      console.error("Import failed:", err);
    }
  };

  const toggleFormPanel = () => setShowForm((prev) => !prev);

  const handleTextChange = (layerId: string, newText: string) => {
    const newData = JSON.parse(JSON.stringify(editorData));
    const layer = newData[selectedPageIndex].c[layerId];
    if (layer) {
      layer.g.v = updateHtmlContent(layer.g.v, newText);
      setEditorData(newData);
      editorDataRef.current = newData;
      setReloadFlag((v) => !v);
    }
  };

  const handleImageChange = (layerId: string, newUrl: string) => {
    const newData = JSON.parse(JSON.stringify(editorData));
    const layer = newData[selectedPageIndex].c[layerId];
    if (layer && layer.g?.p) {
      layer.g.p.aj = newUrl;
      layer.g.p.y = newUrl;
      setEditorData(newData);
      editorDataRef.current = newData;
      setReloadFlag((v) => !v);
    }
  };

  const handleImageUpload = (layerId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      handleImageChange(layerId, result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="test-container">
      <div className="editor-section">
        {/* === Sticky Toolbar === */}
        <div className="toolbar">
          <div className="toolbar-left">
            <button className="btn" onClick={handleExport}>
              Export Design
            </button>

            <input
              type="file"
              accept="application/json"
              id="importInput"
              style={{ display: "none" }}
              onChange={handleImport}
            />

            <button
              className="btn"
              onClick={() => document.getElementById("importInput")?.click()}
            >
              Import Design
            </button>
          </div>

          <div className="toolbar-right">
            {saving ? (
              <div className="saving-pill" aria-live="polite" aria-atomic="true">
                <span className="saving-dot" />
                Saving…
              </div>
            ) : null}
            <button
              className={`btn btn-icon ${isDark ? 'btn-primary' : ''}`}
              onClick={() => setIsDark((v) => !v)}
              aria-pressed={isDark}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>
            <button
              className={`btn toggle-btn ${showForm ? "close" : "open"}`}
              onClick={toggleFormPanel}
            >
              {showForm ? "Close Form" : "Open Form"}
            </button>
          </div>
        </div>


        {/* Canva Editor */}
        <div className="editor-wrapper">
          <CanvaEditor
            key={reloadFlag ? "reload1" : "reload0"}
            data={stableData}
            config={editorConfig}
            saving={saving}
            onChanges={(currentData: any) => {
              editorDataRef.current = currentData;
              setEditorData(currentData);
              setSaving(true);
              setTimeout(() => setSaving(false), 1000);
            }}
            onDesignNameChanges={(name: any) => {
              console.log('Design name changed:', name);
            }}
          />
        </div>
      </div>

      {/* Sidebar */}
      <RightSidebar
        showForm={showForm}
        setShowForm={setShowForm}
        editorData={editorData}
        selectedPageIndex={selectedPageIndex}
        setSelectedPageIndex={setSelectedPageIndex}
        extractTextFromHtml={extractTextFromHtml}
        handleTextChange={handleTextChange}
        handleImageChange={handleImageChange}
        handleImageUpload={handleImageUpload}
      />
    </div>
  );
};

export default Test;
