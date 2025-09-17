import React from "react";
import { Loader2 } from "lucide-react";

export default function LoadingOverlay({ show, message = "Processing..." }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
        <p className="text-gray-700">{message}</p>
      </div>
    </div>
  );
}
