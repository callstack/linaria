import { styled } from '@linaria/react';

const Title = styled.h1<{ $color: string }>`
  font-size: 2rem;
  color: ${(props) => props.$color};

  &:hover {
    text-decoration: underline;
  }
`;

export default Title;
