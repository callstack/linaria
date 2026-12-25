# Linaria TypeScript API

## Styling HTML Elements

The `styled` tag infers types automatically for HTML elements. To add custom props, pass them as a type parameter:

```typescript
import { styled } from '@linaria/react';

const Title = styled.div<{ background: string }>`
  background: ${(props) => props.background};
`;

<Title background="blue">Hello</Title>;
```

Extract prop interfaces when they'll be reused:

```typescript
interface ButtonProps {
  color: string;
  size: 'small' | 'large';
}

const Button = styled.button<ButtonProps>`
  color: ${(props) => props.color};
  font-size: ${(props) => props.size === 'small' ? '12px' : '16px'};
`;
```

## Wrapping Styled Components

You can extend an existing styled component with additional props. Both the original and new props are merged and available in template expressions:

```typescript
const Button = styled.button<{ outline: boolean }>`
  background-color: ${(props) => props.outline ? 'transparent' : 'royalblue'};
  border: 2px solid royalblue;
`;

const DangerButton = styled(Button)<{ textColor: string }>`
  background-color: ${(props) => props.outline ? 'transparent' : 'crimson'};
  border-color: crimson;
  color: ${(props) => props.textColor};
`;

// Both outline (from Button) and textColor (from DangerButton) are required
<DangerButton outline={false} textColor="white">Delete</DangerButton>;
```

## Wrapping Custom React Components

The component being wrapped must accept a `className` prop of type `string`, otherwise TypeScript will error:

```typescript
// ✅ Component accepts className
const Card: React.FC<{ className?: string; title: string }> = ({
  className,
  title,
}) => <div className={className}>{title}</div>;

const StyledCard = styled(Card)`
  border: 1px solid gray;
`;

<StyledCard title="Hello" />;
```

If you're passing dynamic CSS values that resolve to inline styles, the component also needs a `style` prop:

```typescript
const Card: React.FC<{
  className?: string;
  style?: React.CSSProperties;
  title: string;
}> = ({ className, style, title }) => (
  <div className={className} style={style}>{title}</div>
);

const StyledCard = styled(Card)<{ borderRadius: number }>`
  border: 1px solid gray;
  border-radius: ${(props) => props.borderRadius}px;
`;

<StyledCard title="Hello" borderRadius={8} />;
```

## Union Types and Discriminated Unions

Discriminated unions in component props work correctly:

```typescript
type GridProps =
  | { container?: false }
  | { container: true; spacing: number };

const Grid: React.FC<GridProps & { className?: string }> = (props) => (
  <div className={props.className} />
);

const StyledGrid = styled(Grid)`
  display: grid;
`;

<StyledGrid container spacing={8} />;   // ✅
<StyledGrid container={false} />;       // ✅
// @ts-expect-error
<StyledGrid spacing={8} />;             // ✅ correctly rejected
```

## See Also

- [General API docs](./API.md)
- [Type definition tests](https://github.com/callstack/linaria/blob/master/packages/react/__dtslint__/styled.ts)
- [Conditional Types in the TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)
