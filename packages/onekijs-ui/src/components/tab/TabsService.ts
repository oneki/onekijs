import { ContainerValidation, DefaultService, reducer, service, ucfirst, ValidationCode } from 'onekijs-framework';
import { ReactNode } from 'react';
import { TabsState, TabState } from './typings';

@service
export class TabsService<
  M extends TabState = TabState,
  S extends TabsState<M> = TabsState<M>,
> extends DefaultService<S> {
  protected pendingActivate: string | undefined;

  @reducer
  activate(uid: string): void {
    const currentMember = this.state.members[this.getCurrentActiveIndex()];
    if (currentMember) {
      this.touched(currentMember.uid);
    }
    const member = this.getMember(uid);
    if (member) {
      this.state.members.forEach((t) => {
        t.active = false;
      });
      member.active = true;
      member.touched = false;
      this.state.active = uid;
      this.touching(this.state.active);
      if (this.pendingActivate === uid) {
        this.pendingActivate = undefined;
      }
    } else {
      this.pendingActivate = uid;
    }
  }

  /**
   * Hides a tab (the close button of a closable tab). If the tab is active, the next visible and enabled tab (or else
   * the previous one) is activated
   */
  @reducer
  close(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      if (member.active) {
        this.activateNeighbour(uid);
      }
      this.hide(uid);
    }
  }

  @reducer
  disable(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.disabled = true;
    }
  }

  @reducer
  enable(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.disabled = false;
    }
  }

  getCurrentActiveIndex(): number {
    return this.state.members.findIndex((m) => m.uid === this.state.active);
  }

  getMember(uid: string): M | undefined {
    return this.state.members[this.state.membersIndex[uid]];
  }

  @reducer
  hide(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.visible = false;
    }
  }

  @reducer
  initMember(state: M): void {
    if (!Object.keys(this.state.membersIndex).includes(state.uid)) {
      // without an active tab yet, the first visible and enabled tab is activated
      const noActiveTab = this.getCurrentActiveIndex() === -1;
      this.state.membersIndex[state.uid] = this.state.members.length;
      this.state.members.push(state);
      if (!state.disabled && state.visible && (state.active || noActiveTab || this.pendingActivate === state.uid)) {
        this.activate(state.uid);
      }
    }
  }

  @reducer
  onValidationChange(uid: string, touchedValidation: ContainerValidation, allValidation: ContainerValidation): void {
    const member = this.getMember(uid);
    if (!member) return;

    this._onValidationChange(uid, touchedValidation, true);
    this._onValidationChange(uid, allValidation, false);
  }

  @reducer
  remove(uid: string): void {
    const index = this.state.membersIndex[uid];
    if (index === undefined) return;
    if (this.state.members[index].active) {
      this.activateNeighbour(uid);
    }
    if (this.state.active === uid) {
      this.state.active = undefined;
    }
    this.state.members.splice(index, 1);
    delete this.state.membersIndex[uid];
    // the tabs after the removed one move one position back
    this.state.members.forEach((m, i) => {
      this.state.membersIndex[m.uid] = i;
    });
  }

  @reducer
  setClosable(uid: string, closable: boolean): void {
    const member = this.getMember(uid);
    if (member) {
      member.closable = closable;
    }
  }

  @reducer
  setError(uid: string, message: string | null): void {
    const member = this.getMember(uid);
    if (member) {
      member.error = message === null ? undefined : message;
    }
  }

  @reducer
  setIcon(uid: string, icon?: ReactNode): void {
    const member = this.getMember(uid);
    if (member) {
      member.icon = icon;
    }
  }

  @reducer
  setLoading(uid: string, loading: boolean): void {
    const member = this.getMember(uid);
    if (member) {
      member.loading = loading;
    }
  }

  @reducer
  setTitle(uid: string, title: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.title = title;
    }
  }

  @reducer
  setWarning(uid: string, message: string | null): void {
    const member = this.getMember(uid);
    if (member) {
      member.warning = message === null ? undefined : message;
    }
  }

  @reducer
  show(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.visible = true;
    }
  }

  @reducer
  touched(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.touched = true;
    }
  }

  @reducer
  touching(uid: string): void {
    const member = this.getMember(uid);
    if (member) {
      member.touching = true;
    }
  }

  protected activateNeighbour(uid: string): void {
    const index = this.state.membersIndex[uid];
    const candidates = this.state.members
      .slice(index + 1)
      .concat(this.state.members.slice(0, index).reverse())
      .filter((m) => m.visible && !m.disabled);
    if (candidates[0]) {
      this.activate(candidates[0].uid);
    }
  }

  _onValidationChange(uid: string, validation: ContainerValidation, touching: boolean): void {
    const getProp = (name: string): string => {
      return touching ? `touching${ucfirst(name)}` : name;
    };

    const member = this.getMember(uid);
    if (!member) return;

    const error = getProp('error') as 'error' | 'touchingError';
    const warning = getProp('warning') as 'warning' | 'touchingWarning';

    switch (validation.code) {
      case ValidationCode.Loading:
        if (!touching) member.loading = true;
        break;
      case ValidationCode.Error:
        if (!touching) member.loading = false;
        member[error] = validation.message;
        break;
      case ValidationCode.Warning:
        if (!touching) member.loading = false;
        member[error] = undefined;
        member[warning] = validation.message;
        break;
      case ValidationCode.Ok:
      case ValidationCode.None:
        if (!touching) member.loading = false;
        member[error] = undefined;
        member[warning] = undefined;
        if (!touching) member.success = true;
        break;
    }
  }
}
