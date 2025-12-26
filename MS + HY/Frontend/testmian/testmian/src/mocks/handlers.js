import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/health', () => HttpResponse.json({ ok: true })),
  // Unified login
  http.post('/api/auth/login', async ({ request }) => {
    const body = await request.json()
    // Simple role mapping: emails containing 'super' become superadmin
    const role = /super/i.test(body.email) ? 'superadmin' : 'admin'
    return HttpResponse.json({
      token: 'mock-token',
      user: { id: role === 'superadmin' ? '1' : '2', name: role === 'superadmin' ? 'Sam Super' : 'Alice Admin', role, email: body.email }
    })
  }),
  // Users list for SuperAdmin dashboard
  http.get('/api/users', () => {
    return HttpResponse.json({
      users: [
        { id: '1', name: 'Sam Super', email: 'sam.super@example.com', role: 'superadmin', status: 'active' },
        { id: '2', name: 'Alice Admin', email: 'alice.admin@example.com', role: 'admin', status: 'active' },
        { id: '3', name: 'Bob Admin', email: 'bob.admin@example.com', role: 'admin', status: 'invited' }
      ]
    })
  }),
  // Invite endpoint
  http.post('/api/invites', async ({ request }) => {
    const body = await request.json()
    if (!body?.email || !body?.role) return HttpResponse.json({ message: 'Invalid' }, { status: 400 })
    return HttpResponse.json({ ok: true })
  }),
  // Invitation validate
  http.get('/api/invitations/:token', ({ params }) => {
    const isValid = params.token === 'valid-token'
    return HttpResponse.json({ valid: isValid })
  }),
  // Registration
  http.post('/api/auth/register', async ({ request }) => {
    const body = await request.json()
    if (body.token !== 'valid-token') return HttpResponse.json({ message: 'Invalid or expired invitation' }, { status: 400 })
    return HttpResponse.json({ ok: true })
  })
]


