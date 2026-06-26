# Changelog

All notable changes to YUGAM PULSE will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Backend integration (Supabase/Firebase)
- Email notifications
- WhatsApp Business API integration
- Advanced analytics dashboard
- Mobile app (React Native/Capacitor)
- Two-factor authentication
- Team collaboration features
- API for third-party integrations

## [1.0.0] - 2026-01-15

### Added - Month 3 Features
- **PWA Support** - Install as native app, works offline
- **Custom Fields Manager** - Add sector-specific fields to leads
- **Security Dashboard** - Real-time security monitoring and audit
- **Security Hardening** - CSP headers, input sanitization, rate limiting
- **Event Logging** - Track all security events
- **Pagination** - 100 leads per page for better performance

### Added - Week 4 Features
- **Loading Spinner** - Three sizes with optional text
- **Skeleton Loaders** - For cards, text, and avatars
- **Error Boundary** - Graceful error handling with recovery
- **Toast Notifications** - Success, error, warning, info toasts
- **useToast Hook** - Easy toast management

### Added - Week 3 Features
- **Automation Runner** - Background job execution every 5 minutes
- **Auto-Reminders** - Create reminders based on lead status
- **Auto-Assign** - Round-robin lead assignment to interns
- **Stale Lead Detection** - Flag leads with no contact for 3+ days
- **Security Utilities** - Token generation, encryption, sanitization

### Added - Week 2 Features
- **Import Validation** - JSON schema validation for imports
- **Duplicate Detection** - Check for duplicates before adding leads
- **Soft Delete** - Move leads to trash with 30-day recovery
- **Trash View** - Recover or permanently delete leads
- **Backup/Restore** - Full data backup and restore functionality

### Added - Week 1 Features
- **Logout Button** - User dropdown with logout
- **Password Hashing** - bcrypt password hashing
- **Session Timeout** - 30-minute inactivity timeout
- **Forgot Password** - Password reset flow

### Changed
- Moved import to Admin Panel (cleaner UI)
- Updated security headers
- Improved performance with memoization

### Security
- Added rate limiting (5 attempts/minute)
- Added input sanitization
- Added Content Security Policy
- Added security event logging

## [0.3.0] - 2026-01-08

### Added
- Pipeline views (Kanban, Funnel, Matrix)
- Call logging system
- Notes panel (multiple notes per lead)
- Document upload (5MB limit)
- Advanced reporting utilities

### Changed
- Improved dashboard analytics
- Enhanced pipeline visualization
- Better error messages

## [0.2.0] - 2026-01-01

### Added
- Multi-user support (Admin/Intern roles)
- User management in Admin Panel
- Activity logs
- Password change functionality
- Import from JSON/CSV/Python

### Changed
- Improved authentication flow
- Better user interface
- Enhanced security

## [0.1.0] - 2025-12-25

### Added
- Initial release
- Lead CRUD operations
- Dashboard with analytics
- Basic authentication
- Lead import/export
- Pipeline management
- Search and filters

---

## Version History

- **1.0.0** - Production ready with all core features
- **0.3.0** - Advanced features (pipeline, calls, notes)
- **0.2.0** - Multi-user support
- **0.1.0** - Initial release

## Migration Guide

### From 0.3.0 to 1.0.0

1. **Environment Variables**
   - Copy `.env.example` to `.env.local`
   - Add new security variables

2. **Database** (if using backend)
   - Add `custom_fields` table
   - Add `security_events` table
   - Add `automation_rules` table

3. **Breaking Changes**
   - Import moved to Admin Panel
   - Session timeout now enforced (30 min)
   - Rate limiting enabled

### From 0.2.0 to 0.3.0

1. **New Tables**
   - `call_logs`
   - `notes`
   - `documents`

2. **Schema Changes**
   - Added `custom_fields` support to leads

---

## Contributing

When contributing, please update this changelog with:
- What was added/changed/fixed
- Which version it's for
- Any breaking changes
- Migration steps if needed

---

**Built with ❤️ by Yugam Consulting**
