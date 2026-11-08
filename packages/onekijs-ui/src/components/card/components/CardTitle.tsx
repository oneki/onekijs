import React from 'react';
import TogglerIcon from '../../icon/TogglerIcon';
import { CardTitleProps } from '../typings';

const CardTitle: React.FC<CardTitleProps> = ({ collapsable = true, open, title, icon, onToggle }) => {
  return (
    <div className="o-card-title-container" onClick={onToggle}>
      {collapsable && <TogglerIcon open={open} />}
      {icon && <div className="o-card-title-icon">{icon}</div>}
      <div className="o-card-title">{title}</div>
    </div>
  );
};

export default CardTitle;
