import { Loader2 } from "lucide-react";

interface FooterActionsProps {
  nextLabel: string;
  loading: boolean;
  disabled: boolean;
  loadingLabel?: string;
  information?: React.ReactNode;
  onNext: () => void;
  cancelLabel?: string;
  onCancel?: () => void;
}

export default function FooterActions({
  nextLabel,
  loading,
  disabled,
  loadingLabel = "Procesando...",
  information,
  onNext,
  cancelLabel,
  onCancel,
}: FooterActionsProps) {
  return (
    <div className="admin-actions flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {information && (
        <div className="text-sm text-gray-600">
          {information}
        </div>
      )}

      {/* <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row"> */ }
      <div className="flex w-full flex-row gap-3 sm:w-auto">
        {onCancel && cancelLabel && (
          <button
            type="button"
            /*className="admin-button-secondary" */
            className="admin-button-secondary  flex-1"
            disabled={disabled || loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="button"
          /* className="admin-button w-full sm:w-auto" */
          className="admin-button w-full flex-1 sm:w-auto"
          disabled={disabled || loading}
          onClick={onNext}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 size={18} className="animate-spin" />
              {loadingLabel}
            </span>
          ) : (
            nextLabel
          )}
        </button>
      </div>
    </div>
  );
}