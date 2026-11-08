import { FCC } from 'onekijs-framework';
import React, { useCallback } from 'react';
import { addClassname } from '../../../utils/style';
import useTabsService from '../hooks/useTabsService';
import { useTabsState } from '../hooks/useTabsState';
import { TabsProps, TabState } from '../typings';
import TabTitle from './TabTitle';

const TabsContainer: FCC<Omit<TabsProps, 'Component'>> = ({
  className,
  children,
  TitleComponent = TabTitle,
  onActivate,
  onAdd,
}) => {
  const classNames = addClassname('o-tabs', className);
  const state = useTabsState();
  const service = useTabsService();

  const activate = useCallback(
    (tab: TabState) => {
      if (!tab || tab.disabled) return;
      if (onActivate) {
        onActivate(tab)
      } else if (!tab.active) {
        service.activate(tab.uid);
      }
    },
    [service, onActivate],
  );

  return (
    <div className={classNames}>
      <div className="o-tabs-title">
        {state.members.map((tab) => {
          return <TitleComponent key={tab.uid} member={tab} onActivate={activate} />;
        })}
        {onAdd && (
          <div className="o-tab o-tab-add o-tab-inactive o-tab-enabled" onClick={() => onAdd()}>
            <span className="o-tab-title">+</span>
          </div>
        )}
      </div>
      <div className="o-tabs-content">{children}</div>
    </div>
  );
};

export default TabsContainer;
