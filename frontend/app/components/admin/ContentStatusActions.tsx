import { useState } from "react";

export interface ContentStatusActionsProps {
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | string;
  onPublish: () => Promise<void>;
  onUnpublish: () => Promise<void>;
  onArchive: () => Promise<void>;
  onEdit?: () => void;
  disabled?: boolean;
}

export function ContentStatusActions({
  status,
  onPublish,
  onUnpublish,
  onArchive,
  onEdit,
  disabled = false,
}: ContentStatusActionsProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  const handleAction = async (action: () => Promise<void>) => {
    if (disabled || isProcessing) return;
    setIsProcessing(true);
    try {
      await action();
    } finally {
      setIsProcessing(false);
    }
  };

  const executeArchive = async () => {
    setConfirmArchive(false);
    await handleAction(onArchive);
  };

  return (
    <div
      className="content-status-actions"
      role="group"
      aria-label="Content lifecycle controls"
    >
      {onEdit && status !== "ARCHIVED" && (
        <button
          type="button"
          onClick={onEdit}
          disabled={disabled || isProcessing}
          className="btn-action btn-edit"
          title="Edit content draft"
        >
          Edit
        </button>
      )}

      {status === "DRAFT" && (
        <button
          type="button"
          onClick={() => handleAction(onPublish)}
          disabled={disabled || isProcessing}
          className="btn-action btn-publish"
          title="Publish this entry to public readers"
        >
          {isProcessing ? "Publishing..." : "Publish"}
        </button>
      )}

      {status === "PUBLISHED" && (
        <button
          type="button"
          onClick={() => handleAction(onUnpublish)}
          disabled={disabled || isProcessing}
          className="btn-action btn-unpublish"
          title="Revert published item back to draft status"
        >
          {isProcessing ? "Reverting..." : "Unpublish"}
        </button>
      )}

      {status !== "ARCHIVED" && !confirmArchive && (
        <button
          type="button"
          onClick={() => setConfirmArchive(true)}
          disabled={disabled || isProcessing}
          className="btn-action btn-archive"
          title="Archive this content (soft archive, does not permanently delete)"
        >
          Archive
        </button>
      )}

      {confirmArchive && (
        <div
          className="archive-confirm-group"
          role="alertdialog"
          aria-label="Confirm soft archive"
        >
          <span className="confirm-text">Archive?</span>
          <button
            type="button"
            onClick={executeArchive}
            disabled={disabled || isProcessing}
            className="btn-action btn-archive-confirm"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => setConfirmArchive(false)}
            disabled={disabled || isProcessing}
            className="btn-action btn-cancel"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
