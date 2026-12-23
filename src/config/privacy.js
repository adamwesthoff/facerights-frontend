// Facts shown in the face data consent and the privacy policy.
// Confirm every value against what the backend really does before deploying.
export const PRIVACY = {
  version: '2026-12-22',
  // Where people send deletion requests and questions.
  contactEmail: 'adamwesthoff1@gmail.com',
  // Companies that receive photos or face data (hosting, face matching, etc.).
  processors: ['Railway (hosts our server, where face matching runs)'],
  // Face data is deleted this many months after the last sign-in. Enforced by the backend (RETENTION_MONTHS in app/core/face_data.py).
  retentionMonths: 12,
}

export const MISSING = 'NOT YET PROVIDED (fill in src/config/privacy.js)'
