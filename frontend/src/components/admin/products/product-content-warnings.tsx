import { productContentWarnings } from "@/lib/product-editor-warnings";

export default function ProductContentWarnings({ id, value }: { id: string; value: string }) {
  const warnings = productContentWarnings(value);
  return (
    <div id={id} className="mt-1 text-xs text-amber-800">
      {warnings.map((warning) => <p key={warning}>{warning} Saving is still available.</p>)}
    </div>
  );
}
