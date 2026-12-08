// The colour key under the task list: three small boxes saying which tint means Low, Medium and High.
// Uses the same --color-importance-* tokens (globals.css) as the row tints in importance.ts, so the two always match.

/** Each level's word and its swatch: the row's 15% tint inside a full-strength border. */
const LEGEND = [
    { label: "Low", swatch: "bg-importance-low/15 border-importance-low" },
    { label: "Medium", swatch: "bg-importance-medium/15 border-importance-medium" },
    { label: "High", swatch: "bg-importance-high/15 border-importance-high" },
];

/** Shows Low / Medium / High, each next to a box in its colour. */
export function ImportanceLegend() {
    return (
        <ul className="flex items-center gap-3" aria-label="Importance colours">
            {LEGEND.map((level) => (
                <li key={level.label} className="flex items-center gap-1.5 text-lg text-muted">
                    <span className={`size-4 border ${level.swatch}`} />
                    {level.label}
                </li>
            ))}
        </ul>
    );
}
