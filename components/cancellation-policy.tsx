/**
 * Collapsible cancellation policy. Pass `id` once per page so links such as
 * "#cancellation-policy" can reach it; browsers open the <details> for you.
 * The text comes from the shop settings (cancellationPolicyText in lib/catalog.ts).
 */
export function CancellationPolicy({ text, id, className = "" }: { text: string; id?: string; className?: string }) {
  return (
    <details className={`disclosure ${className}`}>
      <summary className="flex min-h-11 items-center font-semibold">Cancellation policy</summary>
      <p id={id} className="mt-1">
        {text}
      </p>
    </details>
  );
}
