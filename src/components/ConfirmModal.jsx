import React from "react";
import { X } from "lucide-react";

export default function ConfirmModal({
  isOpen,
  title = "Konfirmasi",
  children,
  confirmText = "Konfirmasi",
  cancelText = "Batal",
  onConfirm,
  onCancel,
  confirmButtonClass = "bg-red-500 hover:bg-red-600",
  disabled = false,
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700"
              disabled={disabled}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-6 text-sm text-gray-700">{children}</div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              disabled={disabled}
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 text-white rounded disabled:opacity-50 ${confirmButtonClass}`}
              disabled={disabled}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
