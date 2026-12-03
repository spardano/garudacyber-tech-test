"use client";

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  lastPage,
  onPageChange,
}: PaginationProps) {
  if (lastPage <= 1) return null;

  const pages = Array.from({ length: lastPage }, (_, idx) => idx + 1);

  return (
    <div className="flex justify-center pt-4">
      <div className="join">
        <button
          type="button"
          className="join-item btn btn-sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          « Prev
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={`join-item btn btn-sm ${
              page === currentPage ? "btn-active btn-primary" : ""
            }`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          className="join-item btn btn-sm"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next »
        </button>
      </div>
    </div>
  );
}
