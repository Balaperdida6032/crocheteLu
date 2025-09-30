import Link from "next/link";

import { cn } from "@/lib/utils";

interface PaginationProps {
  className?: string;
  currentPage: number;
  totalPages: number;
  basePath: string;
}

export function Pagination({ className, currentPage, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) return null;

  const prevPage = Math.max(1, currentPage - 1);
  const nextPage = Math.min(totalPages, currentPage + 1);

  const queryFor = (page: number) => {
    const search = new URLSearchParams();
    if (page > 1) {
      search.set("page", String(page));
    }
    const qs = search.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav className={cn("flex items-center justify-between gap-3", className)} aria-label="Pagination">
      <Link
        aria-disabled={currentPage === 1}
        className={cn(
          "rounded-md border border-border px-3 py-2 text-sm font-medium",
          currentPage === 1 && "pointer-events-none opacity-50",
        )}
        href={queryFor(prevPage)}
      >
        Previous
      </Link>
      <div className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages}
      </div>
      <Link
        aria-disabled={currentPage === totalPages}
        className={cn(
          "rounded-md border border-border px-3 py-2 text-sm font-medium",
          currentPage === totalPages && "pointer-events-none opacity-50",
        )}
        href={queryFor(nextPage)}
      >
        Next
      </Link>
    </nav>
  );
}
