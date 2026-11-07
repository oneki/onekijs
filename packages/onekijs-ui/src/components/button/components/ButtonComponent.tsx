import React from 'react';
import { addClassname } from '../../../utils/style';
import LoadingIcon from '../../icon/LoadingIcon';
import { ButtonProps } from '../typings';

const ButtonComponent = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
  // kind, pattern and size are only consumed by the button style: they must not reach the <button> element
  const { kind, pattern, size, className, loading, IconComponent, type = 'button', children, ...buttonProps } = props;
  let classNames = addClassname('o-button', className);
  if (loading) {
    classNames = addClassname('o-button-loading', classNames);
  }
  if (props.disabled) {
    classNames = addClassname('o-button-disabled', classNames);
  }

  return (
    <button ref={ref} className={classNames} {...buttonProps} type={type}>
      {loading && (
        <span className="o-button-icon">
          <LoadingIcon onClick={undefined} color="currentColor" />
        </span>
      )}
      {!loading && IconComponent && (
        <span className="o-button-icon">
          {/* only forward the visual props of the button: forwarding all of them (className, children,
              IconComponent, event handlers...) leaked them to the DOM element rendered by the icon */}
          <IconComponent kind={kind} pattern={pattern} size={size} />
        </span>
      )}
      <span className="o-button-content">{children}</span>
    </button>
  );
});

ButtonComponent.displayName = 'Button';

export default ButtonComponent;
