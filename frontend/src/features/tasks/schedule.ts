// Dates for scheduled tasks, in Lisbon time like the backend (backend/app/features/tasks/schedule.py).
// Used by the date picker, which only allows days from tomorrow on, and the Scheduled tasks list.

/** Writes a moment as Lisbon's "YYYY-MM-DD" (the en-CA format happens to be year-month-day). */
const lisbonDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" });

/** Tomorrow's date in Lisbon, as "YYYY-MM-DD" (the earliest day a task can be scheduled for). */
export function lisbonTomorrow() {
    // 24 hours from now, read on Lisbon's calendar
    return lisbonDate.format(new Date(Date.now() + 24 * 60 * 60 * 1000));
}

/** Writes a "YYYY-MM-DD" start date the short way, e.g. "Fri 12 Dec". */
export function formatStartDate(day: string) {
    // T00:00 = midnight on that day in the browser's own time, so the day can't shift by a time zone
    return new Date(`${day}T00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}
