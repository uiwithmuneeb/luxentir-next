
"use client";

import { useId, useState } from "react";

type ColorTagsInputProps = {
  colors: string[];
  onChange: (colors: string[]) => void;
};

export default function ColorTagsInput({
  colors,
  onChange,
}: ColorTagsInputProps) {
  const inputId = useId();
  const [colorName, setColorName] = useState("");
  const [message, setMessage] = useState("");

  const addColor = () => {
    const value = colorName.trim();

    if (!value) {
      setMessage("Please enter a color name.");
      return;
    }

    const exists = colors.some(
      (color) => color.trim().toLowerCase() === value.toLowerCase()
    );

    if (exists) {
      setMessage("This color is already added.");
      return;
    }

    onChange([...colors, value]);
    setColorName("");
    setMessage("");
  };

  const removeColor = (value: string) => {
    onChange(colors.filter((color) => color !== value));
    setMessage("");
  };

  return (
    <div className="admin-field full">
      <label htmlFor={inputId}>Available Colors</label>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        <input
          id={inputId}
          type="text"
          placeholder="Enter color name, e.g. Charcoal Grey"
          value={colorName}
          maxLength={50}
          style={{ flex: "1 1 200px", width: "auto" }}
          onChange={(e) => {
            setColorName(e.target.value);
            setMessage("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addColor();
            }
          }}
        />

        <button
          type="button"
          className="admin-primary-btn"
          onClick={addColor}
        >
          + Add Color
        </button>
      </div>

      <div className="admin-checks">
        {colors.map((color, index) => (
          <button
            key={`${color}-${index}`}
            type="button"
            className="admin-secondary-btn"
            aria-label={`Remove ${color}`}
            onClick={() => removeColor(color)}
            style={{
              borderRadius: "999px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              maxWidth: "100%",
              overflowWrap: "anywhere",
            }}
          >
            {color}
            <span aria-hidden="true">×</span>
          </button>
        ))}
      </div>

      {colors.length === 0 && (
        <small>No colors added yet.</small>
      )}

      {message && (
        <small role="status" style={{ color: "#b91c1c" }}>
          {message}
        </small>
      )}
    </div>
  );
}
