// Puts spoken words together with what's already typed. Used by every field that has a mic
// (the task description and the assistant's message box).

/** Puts two pieces of text together with a space between, skipping the space if either is empty. */
export function joinWords(first: string, second: string) {
    return first && second ? first + " " + second : first + second;
}
