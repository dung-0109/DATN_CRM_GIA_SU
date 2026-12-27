import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Loader, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<any>;
  onCancel: () => void;
  isDestructive?: boolean;
  loading?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy',
  onConfirm,
  onCancel,
  isDestructive = false,
  loading = false,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);
  const isBusy = Boolean(loading || internalLoading);

  useEffect(() => {
    if (!isOpen) {
      setInternalLoading(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBusy, onCancel]);

  if (!isOpen) return null;

  const handleConfirmClick = async () => {
    if (isBusy) return;
    try {
      setInternalLoading(true);
      await onConfirm();
      onCancel();
    } finally {
      setInternalLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fadeIn"
      onClick={() => !isBusy && onCancel()}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-slideUp text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} className={isDestructive ? 'text-[#ff3e1d]' : 'text-[#ffab00]'} />
            <h3 className="font-bold text-[#566a7f] text-lg">{title}</h3>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="text-[#a1acb8] hover:text-[#ff3e1d] transition-colors p-1 disabled:opacity-40 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-[#697a8d] text-sm leading-relaxed">{message}</p>
        </div>

        <div className="flex justify-end gap-3 p-4 bg-[#f9f9fa] border-t border-gray-100">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="px-4 py-2 font-semibold text-[#697a8d] bg-white border border-[#d9dee3] rounded-lg hover:bg-[#f8f9fa] transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleConfirmClick}
            className={`px-4 py-2 font-semibold text-white rounded-lg shadow-sm transition-all inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer ${
              isDestructive
                ? 'bg-[#ff3e1d] hover:bg-[#e6381a] shadow-[0_2px_4px_rgba(255,62,29,0.3)]'
                : 'bg-[#696cff] hover:bg-[#5f61e6] shadow-[0_2px_4px_rgba(105,108,255,0.3)]'
            }`}
          >
            {isBusy && <Loader size={14} className="animate-spin" />}
            <span>{isBusy ? 'Đang xử lý...' : confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ConfirmModal;
