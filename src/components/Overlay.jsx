import { useEffect, useRef } from 'react';
import { FiX } from 'react-icons/fi';

export default function Overlay({ title, onClose, children, onKeyDown }) {
  const dialog = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={dialog} aria-label={title} onCancel={onClose} onKeyDown={onKeyDown}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className="overlay">
      <button className="circle absolute top-4 right-4 z-10" aria-label="Close" onClick={onClose}><FiX /></button>
      {children}
    </dialog>
  );
}
