import { Skeleton } from '@/components/animations/Skeleton';

const COLUMN_WIDTHS = ['140px', '220px', '180px', '130px', '120px'];

export function TableSkeleton({ rowCount = 4 } = {}) {
  return (
    <div className="bg-surface-container-low rounded-xl overflow-hidden">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-outline-variant">
            {COLUMN_WIDTHS.map((width, i) => (
              <th
                key={`header-${i}`}
                data-testid="table-cell"
                className="text-left p-4"
                style={{ width }}
              >
                <Skeleton width="60%" height="16px" radius="4px" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }).map((_, rowIdx) => (
            <tr key={`row-${rowIdx}`} data-testid="table-row">
              {COLUMN_WIDTHS.map((width, colIdx) => (
                <td
                  key={`cell-${rowIdx}-${colIdx}`}
                  data-testid="table-cell"
                  className="p-4 border-b border-outline-variant/50"
                  style={{ width }}
                >
                  <Skeleton
                    width={colIdx === 0 ? '85%' : '100%'}
                    height="16px"
                    radius="4px"
                    className="mx-auto"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
