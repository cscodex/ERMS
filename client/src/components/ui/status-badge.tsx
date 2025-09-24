import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "draft" | "locked" | "finalized" | "published";
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const variants = {
    draft: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    locked: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    finalized: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    published: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
  };

  return (
    <span
      className={cn(
        "px-2 py-1 rounded-full text-xs font-medium",
        variants[status],
        className
      )}
    >
      {children}
    </span>
  );
}
