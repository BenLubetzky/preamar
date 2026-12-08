// The background tint for each importance level (the --color-importance-* tokens in globals.css).
// Used by the task rows in TaskList, TemplateList, ScheduledList and RecommendationPanel.

import type { Importance } from "./types";

/** The row background per level. /15 = the colour at 15% strength, a light tint behind the text. */
export const IMPORTANCE_BG: Record<Importance, string> = {
    0: "bg-importance-low/15",
    1: "bg-importance-medium/15",
    2: "bg-importance-high/15",
};
