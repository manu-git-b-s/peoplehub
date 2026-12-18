import { Check, Moon, Sun } from "lucide-react";
import { getContrastColor, themeColors } from "./theme";

export function AppearanceSettings({
  dark,
  primaryColor,
  error,
  onToggleDark,
  onColorChange,
}: {
  dark: boolean;
  primaryColor: string;
  error: string;
  onToggleDark: () => void;
  onColorChange: (color: string) => void;
}) {
  return (
    <section className="card appearance-settings">
      <div className="settings-section">
        <div>
          <h2>Appearance</h2>
          <p>Choose how PeopleHub looks on this device.</p>
        </div>
        <button type="button" aria-pressed={dark} onClick={onToggleDark}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
          {dark ? "Use light mode" : "Use dark mode"}
        </button>
      </div>
      <div className="settings-section color-settings">
        <div>
          <h3>Theme color</h3>
          <p>Choose a preset or pick a custom accent color.</p>
        </div>
        <div
          className="theme-colors"
          role="group"
          aria-label="Preset theme colors"
        >
          {themeColors.map((color) => (
            <button
              key={color.value}
              type="button"
              className="theme-swatch"
              style={{
                backgroundColor: color.value,
                color: getContrastColor(color.value),
              }}
              aria-label={`${color.name} theme color`}
              aria-pressed={primaryColor === color.value}
              onClick={() => onColorChange(color.value)}
            >
              {primaryColor === color.value && <Check size={16} />}
            </button>
          ))}
          <label className="custom-color-control">
            <span>Custom</span>
            <input
              aria-label="Choose a custom theme color"
              type="color"
              value={primaryColor}
              onChange={(event) => onColorChange(event.target.value)}
            />
          </label>
        </div>
      </div>
      {error && (
        <p className="alert error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
