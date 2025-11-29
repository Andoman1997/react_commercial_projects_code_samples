import { useState } from 'react';

export function useModal() {
  const [open, setOpen] = useState(false);

  const openModal = () => {
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
  };

  const toggleModal = () => {
    setOpen(!open);
  };

  return {
    isOpen: open,
    openModal,
    closeModal,
    toggleModal,
  };
}

