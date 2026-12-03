// Dates for scheduled tasks, in Lisbon time like the backend (backend/app/features/tasks/schedule.py).
// Used by the date picker, which only allows days from tomorrow on.

/** Writes a moment as Lisbon's "YYYY-MM-DD" (the en-CA format happens to be year-month-day). */
const lisbonDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" });

/** Tomorrow's date in Lisbon, as "YYYY-MM-DD" (the earliest day a task can be scheduled for). */
export function lisbonTomorrow() {
    // 24 hours from now, read on Lisbon's calendar
    return lisbonDate.format(new Date(Date.now() + 24 * 60 * 60 * 1000));
}
