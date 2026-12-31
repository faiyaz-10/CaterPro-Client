export default function Loading() {
  return (
    <div className="container-shell grid min-h-[68vh] place-items-center py-16" role="status" aria-live="polite">
      <div className="text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-emeraldbrand border-t-transparent" />
        <p className="mt-3 font-mono text-[11px] font-bold uppercase tracking-wider text-sage">
          Setting the table…
        </p>
      </div>
    </div>
  );
}
