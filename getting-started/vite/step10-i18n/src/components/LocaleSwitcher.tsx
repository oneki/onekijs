import { useI18nService, useLocale } from 'onekijs';
import { backgroundColor, borderColor, borderRadius, color, display, fontSize, gap, paddingX, paddingY } from 'onekijs-ui';
import styled from 'styled-components';

const locales = ['en', 'fr'];

const Switcher = styled.div`
  ${display('flex')}
  ${gap('xs')}

  button {
    ${paddingX('sm')}
    ${paddingY('2xs')}
    ${fontSize('sm')}
    ${color('white')}
    ${backgroundColor('transparent')}
    ${borderRadius('sm')}
    border: 1px solid;
    ${borderColor('transparent')}
    text-transform: uppercase;
    cursor: pointer;
  }

  button.active {
    ${borderColor('white')}
  }
`;

export default function LocaleSwitcher() {
  const locale = useLocale();
  const i18nService = useI18nService();

  return (
    <Switcher>
      {locales.map((l) => (
        <button key={l} className={l === locale ? 'active' : ''} onClick={() => i18nService.changeLocale(l)}>
          {l}
        </button>
      ))}
    </Switcher>
  );
}
