import { ReactNode } from 'react';
import { createPortal } from 'react-dom';

// component for rendering in portal (outside main DOM tree)
interface PortalProps {
  children: ReactNode;
  element?: HTMLElement;
}

export const Portal = ({ element, children }: PortalProps) => {
  // if element not provided, use document.body
  const targetElement = element || (typeof document !== 'undefined' ? document.body : null);
  
  if (!targetElement) {
    return null;
  }
  
  return createPortal(children, targetElement);
};

