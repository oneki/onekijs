import React, { useState, useCallback, useEffect } from 'react';
import { autoUpdate, flip, offset, shift, useFloating, VirtualElement } from '@floating-ui/react';
import { ContextMenuProps } from '../typings';
import { FCC } from 'onekijs-framework';
import { addClassname } from '../../../utils/style';

const ContextMenuComponent: FCC<ContextMenuProps> = ({ refElement, className, children, offsetX = 0, offsetY = 0 }) => {
  const [visible, setVisible] = useState(false);

  const { floatingStyles, refs } = useFloating({
    placement: 'bottom-start',
    middleware: [offset({ crossAxis: offsetX, mainAxis: offsetY }), flip(), shift()],
    whileElementsMounted: autoUpdate,
  });

  // Handle the right-click event
  const handleContextMenu = useCallback((e: any) => {
    e.preventDefault(); // Prevent the browser's default context menu

    const x = e.clientX;
    const y = e.clientY;

    // Define a VirtualElement object that implements getBoundingClientRect
    const newVirtualElement: VirtualElement = {
      getBoundingClientRect: () => ({
        width: 0,
        height: 0,
        top: y,
        right: x,
        bottom: y,
        left: x,
        x: x,
        y: y,
        toJSON: () => {},
      }),
    };

    refs.setPositionReference(newVirtualElement);
    setVisible(true);
  }, []);

  // Close the menu on left click or scroll
  useEffect(() => {
    const closeMenu = () => setVisible(false);

    window.addEventListener('click', closeMenu);
    window.addEventListener('scroll', closeMenu);

    return () => {
      window.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu);
    };
  }, []);

  // Open the menu on right click. The element can be null at the first render (a ref callback stored in a state)
  useEffect(() => {
    const element = refElement instanceof HTMLElement ? refElement : refElement?.current;
    if (!element) return;
    element.addEventListener('contextmenu', handleContextMenu);
    return () => {
      element.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [refElement, handleContextMenu]);

  if (visible) {
    return (
      <div
        ref={refs.setFloating}
        className={addClassname('o-context-menu', className)}
        style={{
          ...floatingStyles,
        }}
      >
        {children}
      </div>
    );
  }
  return null;
};

export default ContextMenuComponent;
