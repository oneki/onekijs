import React, { FC } from 'react';
import styled, { css } from 'styled-components';
import { addClassname } from '../../utils/style';
import { alignItems } from '../../styles/alignment';
import { display } from '../../styles/display';
import { color } from '../../styles/typography';
import { IconProps } from './typings';
import { marginLeft, marginRight } from '../../styles/spacing';
import { getIconDivProps } from './util';

const IconComponent: FC<IconProps> = (props) => {
  const className = addClassname('o-icon-folder', props.className);
  return (
    <div {...getIconDivProps(props)} className={className}>
      <svg
        className="o-icon-folder-svg"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <path d="M20,6h-8l-2-2H4C2.9,4,2,4.9,2,6v12c0,1.1,0.9,2,2,2h16c1.1,0,2-0.9,2-2V8C22,6.9,21.1,6,20,6z" />
      </svg>
    </div>
  );
};

export default styled(IconComponent)`
  ${({
    width = '24px',
    height = '24px',
    color: cssColor = 'inherit',
    marginLeft: ml = '0',
    marginRight: mr = '0',
  }) => css`
    width: ${width};
    height: ${height};
    ${marginLeft(ml)}
    ${marginRight(mr)}
    ${display('flex')};
    ${alignItems('center')};
    ${color(cssColor)}
    .o-icon-folder-svg {
      width: 100%;
      height: 100%;
      display: inline-block;
      fill: currentColor;
    }
  `}
`;
