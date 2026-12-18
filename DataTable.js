import EmptyState from "./EmptyState";

export default function DataTable({
  columns,
  rows,
  label,
  emptyTitle = "Belum ada data",
  emptyDescription,
  showEmptyState = true,
  className = "",
}) {
  return (
    <div className={`table-scroll ui-data-table ${className}`.trim()}>
      <table aria-label={label}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length > 0 ? (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : showEmptyState ? (
            <tr>
              <td className="ui-data-table__empty-cell" colSpan={columns.length}>
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
