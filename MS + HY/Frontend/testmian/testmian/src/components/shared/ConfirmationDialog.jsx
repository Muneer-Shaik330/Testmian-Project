import React from 'react'
import Modal from '../common/Modal.jsx'

export default function ConfirmationDialog({ open, title = 'Confirm', message = 'Are you sure?', onCancel, onConfirm }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} onConfirm={onConfirm} confirmText="Confirm">
      <p className="text-sm text-slate-700">{message}</p>
    </Modal>
  )
}


