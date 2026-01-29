/**
 * Date utility functions for the reception module
 */

/**
 * Safely converts a date value to YYYY-MM-DD format
 * Handles timezone issues by using local date components
 */
export function getSafeDateValue(dateVal?: Date | string | null): string {
    try {
        const d = dateVal ? new Date(dateVal) : new Date();
        if (isNaN(d.getTime())) return new Date().toISOString().split('T')[0];

        // Manual formatting to avoid timezone shifts from toISOString()
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch {
        return '';
    }
}

/**
 * Safely converts a date value to HH:mm format
 * Returns "09:00" as default if conversion fails
 */
export function getSafeTimeValue(dateVal?: Date | string | null): string {
    try {
        const d = dateVal ? new Date(dateVal) : new Date();
        if (isNaN(d.getTime())) return "09:00";

        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    } catch {
        return "09:00";
    }
}

/**
 * Get days in a month with padding for calendar grid display
 * Returns an array with null values for padding and day numbers
 */
export function getDaysInMonth(date: Date): (number | null)[] {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
}

/**
 * Check if a given day is today
 */
export function isToday(day: number, currentDate: Date): boolean {
    const today = new Date();
    return day === today.getDate() &&
           currentDate.getMonth() === today.getMonth() &&
           currentDate.getFullYear() === today.getFullYear();
}

/**
 * Check if a given day is selected
 */
export function isSelectedDay(day: number, currentDate: Date, selectedDate: Date): boolean {
    return day === selectedDate.getDate() &&
           currentDate.getMonth() === selectedDate.getMonth() &&
           currentDate.getFullYear() === selectedDate.getFullYear();
}
