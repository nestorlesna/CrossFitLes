// Resultado de una operación de "Gestión de datos": queda en pantalla (no sólo en el toast).
export interface LogEntry {
  title: string;
  lines: string[];
  error?: boolean;
  /** La operación cambió la BD y conviene recargar la app (se hace con un botón, no sola) */
  reload?: boolean;
}

export function OperationLog({ entry }: { entry: LogEntry | null }) {
  if (!entry) return null;
  return (
    <div role="status" className="bg-gray-950 border border-gray-800 rounded-xl p-3 mt-3 space-y-0.5">
      <p className={`text-[11px] font-semibold ${entry.error ? 'text-red-400' : 'text-primary-400'}`}>
        {entry.title}
      </p>
      {entry.lines.map((line, i) => (
        <p key={i} className="text-xs text-gray-400 break-words">{line}</p>
      ))}
      {entry.reload && (
        <button
          onClick={() => window.location.reload()}
          className="w-full mt-2 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold transition-colors"
        >
          Recargar la app
        </button>
      )}
    </div>
  );
}
