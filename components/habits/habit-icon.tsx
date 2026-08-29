import * as React from 'react';
import * as Icons from 'lucide-react';
import { LucideProps } from 'lucide-react';

interface HabitIconProps extends LucideProps {
  name: string;
}

export function HabitIcon({ name, ...props }: HabitIconProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = (Icons as any)[name] || Icons.Sparkles;

  return <IconComponent {...props} />;
}
