// src/components/Tooltip.jsx
import { useState } from "react";

const Tooltip = ({ text, children, position = "top" }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const positionClasses = {
    top: "bottom-full left-1/2 transform -translate-x-1/2 -translate-y-2 mb-1",
    bottom: "top-full left-1/2 transform -translate-x-1/2 translate-y-2 mt-1",
    left: "right-full top-1/2 transform translate-x-2 -translate-y-1/2 mr-1",
    right: "left-full top-1/2 transform -translate-x-2 -translate-y-1/2 ml-1"
  };

  const arrowPosition = {
    top: { bottom: "-4px", left: "50%", transform: "translateX(-50%) rotate(45deg)" },
    bottom: { top: "-4px", left: "50%", transform: "translateX(-50%) rotate(45deg)" },
    left: { right: "-4px", top: "50%", transform: "translateY(-50%) rotate(45deg)" },
    right: { left: "-4px", top: "50%", transform: "translateY(-50%) rotate(45deg)" }
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="flex"
      >
        {children}
      </div>
      {showTooltip && (
        <div className={`absolute z-50 ${positionClasses[position]}`}>
          <div className="bg-gray-800 text-white text-xs font-medium px-2 py-1 rounded shadow-lg whitespace-nowrap">
            {text}
            <div 
              className="absolute w-2 h-2 bg-gray-800"
              style={arrowPosition[position]}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;