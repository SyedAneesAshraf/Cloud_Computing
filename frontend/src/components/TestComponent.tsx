import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function TestComponent({ children }: Props) {
  return (
    <div className="test">
      <h1>Test</h1>
      {children}
    </div>
  );
}
