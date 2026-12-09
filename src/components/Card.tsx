import { ComponentChildren, JSX } from 'preact';

interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  children: ComponentChildren;
}

export function Card({ interactive = false, className = '', children, ...rest }: CardProps) {
  return (
    <div class={['card', interactive ? 'card--interactive' : '', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </div>
  );
}
