import { useBackgroundStore } from "../hooks/useBackgroundStore";

export default function ControlPanel() {
  const { colorCount, colors, setColorCount, setColor , gradientType,setGradientType } = useBackgroundStore();

  const gradientOptions = [
    "linear",
    "radial",
    "mesh",
    "conic",
    "diamond",
    "noiseGradient",
    "blurredMesh",
    "holographic",
    "lightLeak",
  ];

  
  return (
    <div className="flex flex-col gap-3 w-64 p-4 bg-gray-900 rounded-lg text-white">
      <p className="text-lg font-semibold">Choose Colors</p>

      {/* Color Count Buttons */}
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            onClick={() => setColorCount(num)}
            className={`px-3 py-1 rounded-md border transition-all ${
              colorCount === num
                ? "bg-white text-black border-white"
                : "bg-gray-800 border-gray-600 hover:bg-gray-700"
            }`}
          >
            {num}
          </button>
        ))}
      </div>

      {/* Color Pickers */}
      <div className="flex flex-wrap gap-3 mt-3">
        {colors.slice(0, colorCount).map((color, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <input
              type="color"
              value={color.slice(0, 7)} // Strip alpha
              onChange={(e) => {
                const hex = e.target.value;
                const alpha = color.slice(7, 9) || "ff"; // Keep old alpha
                setColor(i, hex + alpha);
              }}
              className="w-12 h-12 cursor-pointer rounded-md border-2 border-gray-600 hover:scale-110 transition-transform"
              style={{ backgroundColor: color.slice(0, 7) }}
            />
            <span className="text-xs font-mono">{i + 1}</span>
          </div>
        ))}
      </div>

      {/* Show hex values */}
      <div className="text-xs font-mono text-gray-400 mt-2">
        {colors.slice(0, colorCount).join(" → ")}
      </div>

      {/* Gradient Type Selector */}
      <div className="flex flex-col gap-2 mt-4">
        <p className="font-semibold">Gradient Type</p>
        <select
          value={gradientType}
          onChange={(e) => setGradientType(e.target.value as any)}
          className="bg-gray-800 border border-gray-600 text-white rounded-md p-2 cursor-pointer hover:bg-gray-700 transition-all"
        >
          {gradientOptions.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}