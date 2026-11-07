import { FC, useRef } from 'react';
import Button from '..';
import { useClickOutside } from '../../../utils/event';
import { addClassname } from '../../../utils/style';
import useDropdown from '../../dropdown/hooks/useDropdown';
import TogglerIcon from '../../icon/TogglerIcon';
import { DropDownButtonProps } from '../typings';

const DropdownButtonComponent: FC<DropDownButtonProps> = ({
  animationTimeout = 100,
  attachDropdownToBody = false,
  attachToBody,
  distance = 0,
  fallbackPlacements,
  placement = 'bottom-start',
  className,
  children,
  listElement,
  open,
  skidding,
  onClick,
  onDrop,
  onDropStart,
  onDropping,
  onDropDone,
  onCollapse,
  onCollapseStart,
  onCollapseDone,
  onCollapsing,
  onUpdate,
  width,
  widthModifier = 'min',
  zIndex = 1000,
  ...buttonProps
}) => {
  const classNames = addClassname('o-button-dropdown', className);
  const ref = useRef<HTMLSpanElement | null>(null);

  const [Dropdown, triggerRef] = useDropdown();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useClickOutside([ref, dropdownRef], () => onCollapse && onCollapse());

  return (
    <span ref={ref}>
      <Button
        {...buttonProps}
        className={classNames}
        onClick={onClick ? undefined : open ? onCollapse : onDrop}
        ref={triggerRef}
      >
        <span className="o-button-dropdown-content" onClick={onClick}>
          {children}
        </span>
        <span className="o-button-dropdown-icon">
          <TogglerIcon
            width="16px"
            height="16px"
            open={open}
            closeArrowPosition="s"
            openArrowPosition="n"
            onClick={onClick ? (open ? onCollapse : onDrop) : undefined}
          />
        </span>
      </Button>
      <Dropdown
        attachToBody={attachToBody ?? attachDropdownToBody}
        skidding={skidding}
        distance={distance}
        onUpdate={onUpdate}
        onDropStart={onDropStart}
        onDropping={onDropping}
        onDropDone={onDropDone}
        onCollapseStart={onCollapseStart}
        onCollapseDone={onCollapseDone}
        onCollapsing={onCollapsing}
        widthModifier={widthModifier}
        zIndex={zIndex}
        open={open}
        placement={placement}
        fallbackPlacements={fallbackPlacements}
        width={width}
        animationTimeout={animationTimeout}
      >
        <div ref={dropdownRef}>
          {listElement}
        </div>
      </Dropdown>
    </span>
  );
};

export default DropdownButtonComponent;
