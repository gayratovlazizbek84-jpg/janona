import React from 'react';
import Modal from './Modal';
import Icon from './Icon';

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Deletion',
  message,
  confirmLabel = 'Delete Record',
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      size="compact"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            backgroundColor: 'var(--status-danger-bg)',
            color: 'var(--status-danger)',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}
        >
          <Icon name="alert" size={20} />
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {message}
        </p>
      </div>
    </Modal>
  );
}
