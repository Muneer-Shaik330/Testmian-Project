# Password Reset Request API

## Overview
This API allows admins to submit password reset requests that will be sent to **ALL SUPERADMINS** for approval. The superadmin can then send a magic link to the admin to reset their password.

## API Endpoint

### POST /auth/request-password-reset

**Description**: Admin submits a password reset request for superadmin approval

**Authentication**: Not required (Public endpoint)

**Request Body**:
```json
{
  "email": "admin@example.com"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Password reset request submitted successfully",
  "requestId": 123,
  "status": "PENDING_APPROVAL",
  "email": "admin@example.com",
  "fullName": "Admin Name",
  "createdAt": "2025-11-13T11:44:44.158Z"
}
```

## How It Works

1. **Admin submits request**: Admin clicks "Forgot Password", enters their email, and calls this API
2. **Request created**: A special magic link entry is created with purpose "PASSWORD_RESET_REQUEST"
3. **Email notifications sent**: **ALL SUPERADMINS receive email notifications** about the password reset request
4. **Dashboard notifications**: Superadmins can see all pending requests in their dashboard
5. **Magic link generation**: Superadmin can generate and send the actual password reset magic link

## **Who Receives the Emails?**

**Answer: ALL SUPERADMINS receive email notifications**

When an admin submits a password reset request:
- The system finds all active SUPERADMIN users in the database
- Sends individual email notifications to each SUPERADMIN
- Uses the existing `email-events` Kafka topic
- Each superadmin gets a notification with:
  - Admin name and email who requested reset
  - Request ID for tracking
  - Timestamp of request
  - Dashboard link to review the request

## Database Changes

### MagicLinkPurpose
- **Purpose Key**: `PASSWORD_RESET_REQUEST` (created automatically if not exists)
- **Description**: "Password reset request from admin"

### MagicLink
- **Purpose**: `PASSWORD_RESET_REQUEST`
- **Expires**: 7 days from creation
- **Status**: `PENDING` initially

## Email Notification Details

**Email Content**: Each superadmin receives:
- Subject: Password reset request from admin
- Admin details (name, email)
- Request ID for tracking
- Instructions to review in dashboard
- Timestamp and expiry information

**Multiple Recipients**: If there are 3 superadmins, all 3 receive separate email notifications

**Fallback**: If email sending fails, dashboard notifications still work via `admin-notifications-topic`

## Security Features

1. **Role Validation**: Only ADMIN role can submit password reset requests
2. **Public Endpoint**: No authentication required - works even if admin forgot password
3. **Request Tracking**: Each request is uniquely identified with requestId
4. **Expiry Management**: Requests expire after 7 days
5. **Email Notifications**: **ALL SUPERADMINS receive email notifications**
6. **Dashboard Notifications**: Superadmins see requests in their dashboard
7. **JWT Filter Exception**: Added to JwtAuthenticationFilter public endpoints list

## Usage Example

```bash
curl -X POST http://localhost:8080/auth/request-password-reset \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com"}'
```

## Response Codes

- **200 OK**: Request submitted successfully
- **400 Bad Request**: Email is required or invalid
- **404 Not Found**: Admin not found with this email
- **403 Forbidden**: Email does not belong to an ADMIN user
- **500 Internal Server Error**: Server error

## Expected Log Messages

When password reset request is submitted, you should see:
```
✅ Password reset request notification sent to superadmin: superadmin1@example.com
✅ Password reset request notification sent to superadmin: superadmin2@example.com
✅ Password reset request notification sent to superadmin: superadmin3@example.com
✅ Dashboard notification sent to admin-notifications-topic
📧 Direct email notification queued for: superadmin1@example.com
📧 Direct email notification queued for: superadmin2@example.com
📧 Direct email notification queued for: superadmin3@example.com
```

## Next Steps

To complete the flow, implement these additional endpoints for superadmins:

1. `GET /auth/superadmin/password-requests` - List all pending requests
2. `POST /auth/superadmin/approve-password-request/{requestId}` - Approve and send magic link
3. `POST /auth/superadmin/reject-password-request/{requestId}` - Reject request