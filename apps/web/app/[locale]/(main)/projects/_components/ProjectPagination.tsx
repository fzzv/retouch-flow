'use client';

import { cn } from '@retouch-flow/utils';
import { useProjectsStore } from '@/stores/projects.store';

export default function ProjectPagination() {
  const { page, totalPages, setPage } = useProjectsStore();

  if (totalPages <= 1) return null;

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  // 简化：最多显示 7 页
  let displayPages = pages;
  if (totalPages > 7) {
    if (page <= 4) {
      displayPages = [...pages.slice(0, 5), -1, totalPages];
    } else if (page >= totalPages - 3) {
      displayPages = [1, -1, ...pages.slice(totalPages - 5)];
    } else {
      displayPages = [1, -1, page - 1, page, page + 1, -2, totalPages];
    }
  }

  return (
    <div className="flex justify-center pt-4">
      <div className="join">
        <button
          type="button"
          className="btn join-item btn-sm"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          «
        </button>
        {displayPages.map((p, i) =>
          p < 0 ? (
            <button key={`ellipsis-${i}`} type="button" className="btn join-item btn-sm btn-disabled">
              …
            </button>
          ) : (
            <button
              key={p}
              type="button"
              className={cn('btn join-item btn-sm', page === p && 'btn-active')}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ),
        )}
        <button
          type="button"
          className="btn join-item btn-sm"
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          »
        </button>
      </div>
    </div>
  );
}
