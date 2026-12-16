import { Fragment } from "react";

/**
 * Renders text with its key figures highlighted. Figures are marked in the data
 * with **double asterisks**, e.g. "Powered **₦8.7B+** in transaction value."
 */
export function Figures({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="h-figure">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}
