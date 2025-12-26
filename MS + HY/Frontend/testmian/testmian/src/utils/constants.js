export const APP_NAME = 'Testmian'
export const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  CANDIDATE: 'candidate'
}

export const MOCK_USER = {
  superadmin: { id: '1', name: 'Sam Super', role: ROLES.SUPERADMIN },
  admin: { id: '2', name: 'Alice Admin', role: ROLES.ADMIN },
  candidate: { id: '3', name: 'Carl Candidate', role: ROLES.CANDIDATE }
}

export const QUIZ_STATUS = {
  DRAFT: 'Draft',
  SCHEDULED: 'Scheduled',
  ACTIVE: 'Active',
  COMPLETED: 'Completed'
}


