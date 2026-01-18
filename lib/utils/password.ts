/**
 * Password utility functions
 */

/**
 * Generate a secure temporary password
 * 12 characters with mix of uppercase, lowercase, and numbers
 */
export function generateTempPassword(): string {
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ' // Removed I, O for clarity
  const lowercase = 'abcdefghjkmnpqrstuvwxyz' // Removed i, l, o for clarity
  const numbers = '23456789' // Removed 0, 1 for clarity
  
  const allChars = uppercase + lowercase + numbers
  
  // Ensure at least one of each type
  const password: string[] = [
    uppercase[Math.floor(Math.random() * uppercase.length)],
    lowercase[Math.floor(Math.random() * lowercase.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
  ]
  
  // Fill remaining characters
  for (let i = password.length; i < 12; i++) {
    password.push(allChars[Math.floor(Math.random() * allChars.length)])
  }
  
  // Shuffle the password
  for (let i = password.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[password[i], password[j]] = [password[j], password[i]]
  }
  
  return password.join('')
}
