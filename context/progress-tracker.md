# Progress Tracker

Update this file after every meaningful implementation
change.

## Current Phase

- Post-Order Survey → Discount (Unit 16) Complete — Full TableQR Pro MVP Complete! 🚀

## Current Goal

- All 16 MVP Feature Units Completed & Verified. Ready for Production Deployment and Phase 2 Backlog expansion.

## Completed

- Base project setup (Next.js, dependencies)
- 01-database-schema-setup (Prisma schema defined, migration ran, data seeded)
- 02-auth-customer-session (Zero-OTP QR Session middleware and `qr-auth.ts` helper)
- 03-auth-owner-staff (Email/password routes, StaffAccount Prisma schema, middleware, login UI implemented)
- Architecture Pivots documented (Zero-OTP, Payment Strategy Pattern).
- 001-architectural-decision-change-implementation-build-plan.md refactoring.
- 04-menu-api-routes
- 05-qr-code-generation
- 06-order-api-routes
- 07-customer-menu-ui-shell
- 08-menu-data-wiring
- 09-cart-checkout-flow
- 10-realtime-order-tracking
- 11-owner-dashboard-shell
- 12-dashboard-data-wiring
- 13-live-order-board
- 14-menu-manager-ui
- 15-payment-integration
- 16-post-order-survey-discount

## In Progress

- None (All 16 MVP Units Completed).

## Next Up

- Phase 2 Backlog items (Promotions engine, Multilingual menus, Inventory integrations, AI Recommendations)
- (full list in `context/project-overview.md`)

## Open Questions

- None at this time. Previous questions resolved via Architecture Decisions.

## Architecture Decisions

- **Authentication**: Discarded SMS OTP. Using "Physical QR Anchoring". QR URLs include cryptographic `sig` and `ts`. Middleware validates and sets 3-hour HttpOnly `active_table_session`.
- **Payments**: Abstracted via `IPaymentGateway` interface using Strategy Pattern (Razorpay, Cash, SepoliaCrypto) controlled by a PaymentFactory.
- **Security Check**: Online payments skip physical validation; Cash-at-Table payments enforce Network/IP geofencing against restaurant broadband.
- Collapsed the originally proposed separate Node/Express + Socket.io backend into Next.js API routes + Supabase Realtime, to reduce system boundaries for MVP.

## Session Notes

- Full six-file context system and build plan generated
  from the original TableQR Pro product blueprint. The
  blueprint's 60+ feature list was intentionally reduced to
  a 16-unit MVP build plan; everything not in the MVP is
  logged under "Phase 2 Backlog" in `project-overview.md`
  and must not be built without a new spec file.
