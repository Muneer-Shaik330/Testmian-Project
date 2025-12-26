/**
 * Date and time utility functions
 */

/**
 * Format a date string to a readable format
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateString
  }
}

/**
 * Calculate time taken between two timestamps
 * @param {string} startTime - ISO date string for start time
 * @param {string} endTime - ISO date string for end time
 * @returns {string} Formatted time duration (e.g., "5m 30s")
 */
export const calculateTimeTaken = (startTime, endTime) => {
  if (!startTime || !endTime) return 'N/A'
  try {
    const start = new Date(startTime)
    const end = new Date(endTime)
    const diffMs = end - start
    const diffSeconds = Math.floor(diffMs / 1000)
    const minutes = Math.floor(diffSeconds / 60)
    const seconds = diffSeconds % 60
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`
  } catch {
    return 'N/A'
  }
}


