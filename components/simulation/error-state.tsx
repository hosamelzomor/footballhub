/**
 * Error State Component
 *
 * Displays error messages with options to retry or go back.
 */

import { Button } from "@/components/ui/button";
import { AlertCircleIcon, RefreshCwIcon } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";

interface ErrorStateProps {
  title: string;
  description: string;
  retryAction?: Route | string;
  backAction?: Route | string;
}

export function ErrorState({ title, description, retryAction, backAction }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
        <AlertCircleIcon className="h-8 w-8 text-destructive" />
      </div>
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-md">{description}</p>
      <div className="flex gap-2">
        {retryAction && (
          <Button
            variant="outline"
            asChild
          >
            <Link href={retryAction as Route}>
              <RefreshCwIcon className="mr-2 h-4 w-4" />
              Retry
            </Link>
          </Button>
        )}
        {backAction && (
          <Button
            variant="outline"
            asChild
          >
            <Link href={backAction as Route}>
              Go Back
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}