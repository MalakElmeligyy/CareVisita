# CareVista Frontend

React + Vite frontend for the CareVista clinic appointment system. It talks only to the API Gateway (`http://localhost:8080/api` by default; override with `VITE_API_BASE_URL`, see `.env.example`).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

## What's in it

| Role | Pages |
|---|---|
| Public | Home, Login, Register, Find Doctors (`/doctors`), Doctor profile + booking (`/doctors/:id`) |
| Patient | Dashboard, My Appointments (cancel / reschedule / review), Billing (invoices + payments), My Reviews (edit / delete), Profile (read-only) |
| Doctor | Dashboard, Appointments (mark completed), Availability (working hours + vacations), My Reviews |
| Admin | Dashboard, Users (edit, activate/deactivate, reset password), Doctors (create account + profile, edit), Specializations, Appointments, Billing (record cash), Reviews (delete) |

Auth: JWT is kept in `localStorage` (as in the original `api/auth.js`). `ProtectedRoute` blocks pages by role, any 401 from the API signs the user out, and Logout clears the token and user.

Business rules enforced in the UI (the backend remains the authority): registration validation from FR-03, 60-minute slots, no past slots, cancel/reschedule only 6+ hours before the start with a confirmation step (reschedule shows original and new time), "Mark completed" only after the end time, working-hour overlap checks, vacation date checks, "No ratings yet" when there are no reviews.

## Assumptions to confirm with the backend team

The API contract leaves a few things open. These are the choices the frontend made:

1. **Doctor's own profile.** There is no "my doctor profile" endpoint, so a logged-in doctor's `doctorId` is found by matching `userId` in `GET /api/doctors`.
2. **Names.** Appointments only carry `patientId` / `doctorId`. Doctor names come from `GET /api/doctors`; admins get patient names from `GET /api/users`. Doctors see "Patient #id" because `GET /api/users/{id}` is admin-only. Returning `patientName` on `/appointments/doctor/me` would fix this.
3. **Specialization on edit.** The doctor response has the specialization *name* but not its id. The admin edit form matches by name; adding `specializationId` to the doctor response would be more reliable.
4. **Doctor search** is done in the browser over `GET /api/doctors` (name or specialization), so no query-param names are needed.
5. **Create doctor.** Step 1 `POST /api/users/doctors` with `{ fullName, email, password }`; step 2 `POST /api/doctors` with `{ userId, specializationId, consultationFee, bio }`. Editing sends `PUT /api/doctors/{id}` with the same fields plus `active`.
6. **`GET /api/admin/billing`** is treated as a list of payment records (`paymentId`, `appointmentId`, `method`, `status`, `amount`, `paidAt`).
7. **Admin reviews.** There is no "list all reviews" endpoint, so the admin picks a doctor and sees that doctor's reviews.
8. **Simulated payment.** The card form is cosmetic: nothing from it is sent. Success or failure is decided by the backend. The UI handles a returned appointment that is not `CONFIRMED` / has `paymentStatus: FAILED`, and 409 slot conflicts.
9. **Optional response fields** used when present: `paymentStatus` on cancel (shows the refund message), `patientName` / `createdAt` on reviews, `id` or `vacationId` on vacations, `id` or `specializationId` on specializations.
10. **NFR-11 (cache-control)** needs `Cache-Control: no-store` headers from the gateway/backend; it can't be done in the frontend alone.
