/**
 * Empty State Component
 *
 * Displays a placeholder when there are no simulations or data to show.
 */

import { PlusIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon || (
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <PlusIcon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-md">{description}</p>
      {action && <div className="flex gap-2">{action}</div>}
    </div>
  );
}