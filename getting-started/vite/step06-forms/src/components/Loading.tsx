import { LoadingIcon } from 'onekijs-ui';
import type { ReactNode } from 'react';
import styled from 'styled-components';

const Wrapper = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export default function Loading({ children }: { children: ReactNode }) {
  return (
    <Wrapper>
      <LoadingIcon width="20px" height="20px" />
      {children}
    </Wrapper>
  );
}
