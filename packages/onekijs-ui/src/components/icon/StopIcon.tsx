import React, { FC } from 'react';
import styled, { css } from 'styled-components';
import { alignItems } from '../../styles/alignment';
import { display } from '../../styles/display';
import { marginLeft, marginRight } from '../../styles/spacing';
import { color } from '../../styles/typography';
import { IconProps } from './typings';
import { getIconDivProps } from './util';

const StopIconComponent: FC<IconProps> = (props) => {
  return (
    <div {...getIconDivProps(props)}>
      <svg className="o-icon-stop-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="1.5" />
      </svg>
    </div>
  );
};

export default styled(StopIconComponent)`
  ${({
    width = '16px',
    height = '16px',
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
    .o-icon-stop-svg {
      width: 100%;
      height: 100%;
      display: inline-block;
      fill: currentColor;
    }
  `}
`;
