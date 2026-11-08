import React, { FC } from 'react';
import CloseIcon from '../../icon/CloseIcon';
import useTabsService from '../hooks/useTabsService';
import { TabTitleProps } from '../typings';

const TabTitle: FC<TabTitleProps> = ({ member, onActivate }) => {
  const service = useTabsService();
  return (
    <div
      className={`o-tab${member.active ? ' o-tab-active' : ' o-tab-inactive'}${
        member.disabled ? ' o-tab-disabled' : ' o-tab-enabled'
      }${member.visible ? ' o-tab-visible' : ' o-tab-hidden'}`}
      onClick={() => onActivate(member)}
    >
      {member.icon && <span className="o-tab-icon">{member.icon}</span>}
      <span className="o-tab-title">{`${member.title}`}</span>
      {member.closable && (
        <CloseIcon
          className="o-tab-close"
          width="10px"
          height="10px"
          onClick={(e) => {
            e.stopPropagation();
            service.close(member.uid);
          }}
        />
      )}
    </div>
  );
};

export default TabTitle;
