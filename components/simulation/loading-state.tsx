/**
 * Loading State Component
 *
 * Displays loading indicators for async operations.
 */

import { Loader2Icon } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  size?: "sm" | "md" | "lg";
}

export function LoadingState({ message = "Loading...", size = "md" }: LoadingStateProps) {
  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-4">
        <Loader2Icon className={`${iconSize} animate-spin text-primary`} />
      </div>
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  );
}