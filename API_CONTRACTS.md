# CareVista – API Contracts

**Project:** CareVista – Clinic Appointment Management System  
**Document:** Backend API Contracts  
**Version:** 1.0  
**Status:** Agreed Initial Contract  
**Architecture:** Spring Boot Microservices

## Purpose

This document defines the API endpoints, request and response formats, permissions, business rules, and communication between CareVista's four backend services.

All four backend developers must follow this contract when implementing their services.

---

# 1. General API Conventions

## 1.1 Architecture and communication

- Architecture: Microservices.
- Backend technology: Java and Spring Boot.
- Communication: HTTP/REST.
- Service discovery: Eureka Server at port `8761`; all microservices and the API Gateway register as Eureka clients.
- Routing: Spring Cloud Gateway uses `lb://` service IDs so backend instances are located through Eureka.
- Data format: JSON.
- Authentication: Spring Security and JWT.
- API prefix: `/api`.
- Frontend communicates with backend through the API Gateway.
- Each microservice manages its own database or database schema.

## 1.2 Services

| Service | Suggested local port |
|---|---:|
| API Gateway | 8080 |
| Eureka Server | 8761 |
| Users Service | 8081 |
| Doctors Service | 8082 |
| Appointments Service | 8083 |
| Billing Service | 8084 |

These are the agreed local development ports. They can be configured through each service's application properties.

The frontend must communicate through:

`http://localhost:8080`

It must not call individual microservices directly.

## 1.3 HTTP methods

| Method | Purpose |
|---|---|
| GET | Retrieve information |
| POST | Create a resource or perform an operation |
| PUT | Replace or update a resource |
| PATCH | Partially update a resource or change its status |
| DELETE | Delete a resource |

## 1.4 User roles

The system has three roles:

```java
PATIENT
DOCTOR
ADMIN
```

The backend must verify the authenticated user's role before allowing access to protected endpoints.

## 1.5 Authentication

Protected endpoints require a JWT in the Authorization header.

Example:

```http
Authorization: Bearer <JWT_TOKEN>
```

Public endpoints:
- Patient registration.
- Login.
- Doctor searching and profile viewing, where public browsing is enabled.

The authenticated user's ID and role must be extracted from the JWT. The backend must not trust a patient ID or doctor ID supplied by a user to identify the logged-in account.

## 1.6 Data conventions

- IDs use `Long`.
- Dates use `YYYY-MM-DD`.
- Time values use `HH:mm:ss`.
- Date-time values use ISO date-time format.
- Request and response DTOs must be used instead of exposing database entities.
- Passwords must be stored as BCrypt hashes.
- Passwords and password hashes must never appear in API responses.
- Request data must be validated using `@Valid` and appropriate validation rules.

## 1.7 HTTP response codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful operation with no response body |
| 400 | Invalid request or validation failure |
| 401 | Missing or invalid authentication |
| 403 | Authenticated user does not have permission |
| 404 | Resource not found |
| 409 | Conflict with existing data or business rules |
| 500 | Unexpected server error |

---

# 2. Users Service

**Responsibility:** Patient registration, login, authentication, user information, account management, and password resets.

## 2.1 User information

### Patient account

| Attribute | Type | Description |
|---|---|---|
| userId | Long | Unique user ID |
| fullName | String | Patient's full name |
| email | String | Unique email address |
| password | String | Stored as a BCrypt hash |
| phone | String | Egyptian mobile number |
| dateOfBirth | LocalDate | Patient's birth date |
| gender | Gender | MALE or FEMALE |
| role | UserRole | PATIENT |
| isActive | Boolean | Account activation status |
| createdAt | LocalDateTime | Account creation date |

### Doctor account

A doctor has a User account created by the Admin.

| Attribute | Description |
|---|---|
| userId | Unique user ID |
| fullName | Doctor's name |
| email | Doctor's login email |
| password | Stored as a BCrypt hash |
| role | DOCTOR |
| isActive | Account activation status |
| createdAt | Account creation date |

A doctor does not need a separate contact phone number in this system.

### Account permissions

- Patients cannot edit their personal or account information.
- Doctors cannot edit their personal or account information.
- Only the Admin can update patient and doctor account information.
- Only the Admin can reset patient and doctor passwords.
- Patients and doctors cannot change their own passwords.

## 2.2 Authentication endpoints

### Register patient

- Method: `POST`
- Endpoint: `/api/auth/register`
- Access: Public
- Success: `201 Created`

Request:

```json
{
  "fullName": "Ahmed Ali",
  "email": "ahmed@example.com",
  "password": "Password123!",
  "phone": "01012345678",
  "dateOfBirth": "2000-05-15",
  "gender": "MALE"
}
```

Response:

```json
{
  "userId": 1,
  "fullName": "Ahmed Ali",
  "email": "ahmed@example.com",
  "role": "PATIENT",
  "active": true
}
```

Rules:

1. Only PATIENT accounts can be created through public registration.
2. Email must be unique.
3. Full name must contain between 3 and 50 characters and consist of letters and spaces.
4. Password must contain at least 8 characters, including uppercase, lowercase, a number, and a special character.
5. Phone must follow a valid Egyptian mobile number format.
6. Date of birth cannot be in the future.
7. Gender must be MALE or FEMALE.
8. Password must be hashed before storage.

### Login

- Method: `POST`
- Endpoint: `/api/auth/login`
- Access: Public
- Success: `200 OK`

Request:

```json
{
  "email": "ahmed@example.com",
  "password": "Password123!"
}
```

Response:

```json
{
  "token": "jwt-token-here",
  "tokenType": "Bearer",
  "user": {
    "userId": 1,
    "fullName": "Ahmed Ali",
    "email": "ahmed@example.com",
    "role": "PATIENT"
  }
}
```

Rules:

- The email and password must be valid.
- Deactivated accounts cannot log in.
- A JWT must be generated after successful authentication.
- The response must not include the password or password hash.

## 2.3 User profile endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users/me` | Authenticated | View the logged-in user's own information |
| GET | `/api/users/{id}` | ADMIN / Internal | Retrieve a user by ID |

There are no patient or doctor self-edit profile endpoints.

The `/me` endpoint identifies the current user through the JWT.

Example:

```http
GET /api/users/me
Authorization: Bearer <JWT_TOKEN>
```

The backend identifies the account from the token and returns the corresponding profile.

## 2.4 Admin account management endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users` | ADMIN | View all users |
| PATCH | `/api/users/{id}` | ADMIN | Update patient or doctor account information |
| PATCH | `/api/users/{id}/status` | ADMIN | Activate or deactivate an account |
| POST | `/api/users/doctors` | ADMIN | Create a doctor login account |
| PATCH | `/api/users/{id}/password` | ADMIN | Reset a patient or doctor password |

### Update user request

Example:

```json
{
  "fullName": "Ahmed Mohamed",
  "email": "ahmed.new@example.com",
  "phone": "01012345678"
}
```

Only applicable fields should be updated according to the account's role.

### Change account status request

```json
{
  "active": false
}
```

### Reset password request

```json
{
  "newPassword": "Temporary123!"
}
```

Rules:

1. Only ADMIN can reset passwords.
2. The new password must satisfy the password validation rules.
3. The new password must be hashed using BCrypt.
4. The password must never be returned in the response.
5. The endpoint must not allow changing an account's role through an ordinary account update.

---

# 3. Doctors Service

**Responsibility:** Doctor professional profiles, specializations, working hours, vacations, reviews, and ratings.

## 3.1 Doctor profile information

| Attribute | Type | Description |
|---|---|---|
| doctorId | Long | Unique doctor profile ID |
| userId | Long | Associated User account ID |
| specializationId | Long | Doctor's specialization |
| bio | String | Doctor biography |
| consultationFee | Decimal | Consultation price |
| isActive | Boolean | Doctor profile status |
| createdAt | LocalDateTime | Profile creation date |

The doctor's name and login email are obtained from the associated User account.

The doctor profile does not need a separate phone number. The profile creation endpoint receives `userId` and `fullName`; the service validates that the associated Users Service account exists, is active, and has the DOCTOR role, then stores the canonical name from that account.

Each doctor must have exactly one specialization. A specialization can belong to multiple doctors.

## 3.2 Doctor endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/doctors` | Public | Search and list doctors |
| GET | `/api/doctors/{id}` | Public | View doctor profile |
| POST | `/api/doctors` | ADMIN | Create a doctor professional profile |
| PUT | `/api/doctors/{id}` | ADMIN | Update doctor professional information |

Doctor search may support:
- Doctor name.
- Medical specialization.

Example doctor response:

```json
{
  "doctorId": 1,
  "userId": 10,
  "fullName": "Dr. Sara Ahmed",
  "specialization": "Cardiology",
  "bio": "Specialist in cardiovascular diseases.",
  "consultationFee": 500.00,
  "averageRating": 4.5,
  "active": true
}
```

The `userId` links the doctor profile to the Users Service account.

## 3.3 Specialization endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/specializations` | Public | View specializations |
| POST | `/api/specializations` | ADMIN | Add specialization |
| PUT | `/api/specializations/{id}` | ADMIN | Update specialization |
| DELETE | `/api/specializations/{id}` | ADMIN | Delete specialization |

Rules:

- Specialization names must be unique.
- A specialization can belong to multiple doctors.
- A doctor must have exactly one specialization.

## 3.4 Working hours endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/doctors/{id}/working-hours` | Public | View a doctor's working hours |
| PUT | `/api/doctors/me/working-hours` | DOCTOR | Create or update the logged-in doctor's working hours |

Example request:

```json
{
  "workingHours": [
    {
      "dayOfWeek": "MONDAY",
      "startTime": "09:00:00",
      "endTime": "15:00:00"
    },
    {
      "dayOfWeek": "WEDNESDAY",
      "startTime": "10:00:00",
      "endTime": "16:00:00"
    }
  ]
}
```

Rules:

1. A doctor can manage only their own working hours.
2. Start time must be earlier than end time.
3. Working-hour periods for the same day must not overlap.
4. A schedule update must not conflict with existing confirmed appointments.
5. The system must reject invalid schedules.

## 3.5 Vacation endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/doctors/{id}/vacations` | Public | View doctor's vacations |
| POST | `/api/doctors/me/vacations` | DOCTOR | Add a vacation |
| DELETE | `/api/vacations/{id}` | DOCTOR | Delete own vacation |

Example request:

```json
{
  "startDate": "2026-12-20",
  "endDate": "2026-12-22",
  "reason": "Personal vacation"
}
```

Rules:

1. A doctor can manage only their own vacations.
2. Start date must not be after end date.
3. A vacation cannot conflict with existing confirmed appointments.
4. The doctor must not be allowed to delete another doctor's vacation.

## 3.6 Review endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/doctors/{id}/reviews` | Public | View doctor's reviews |
| GET | `/api/reviews/me` | PATIENT | View own reviews |
| POST | `/api/reviews` | PATIENT | Submit a review |
| PUT | `/api/reviews/{id}` | PATIENT | Update own review |
| DELETE | `/api/reviews/{id}` | PATIENT / ADMIN | Delete a review |

Example request:

```json
{
  "appointmentId": 15,
  "doctorId": 1,
  "rating": 5,
  "comment": "Excellent doctor."
}
```

Rules:

1. Rating must be between 1 and 5.
2. Only patients can submit reviews.
3. The appointment must belong to the patient.
4. The appointment must have COMPLETED status.
5. Only one review is allowed per appointment.
6. Patients can edit or delete only their own reviews.
7. ADMIN can delete any review.
8. Doctors can view reviews and their overall rating but cannot modify or delete reviews.
9. The doctor's overall rating is calculated using the average of available reviews.
10. If there are no reviews, display "No ratings yet".

---

# 4. Appointments Service

**Responsibility:** Appointment availability, booking, cancellation, rescheduling, and completion.

## 4.1 Appointment information

| Attribute | Type | Description |
|---|---|---|
| appointmentId | Long | Unique appointment ID |
| patientId | Long | Patient User ID |
| doctorId | Long | Doctor profile ID |
| startTime | LocalDateTime | Appointment start |
| endTime | LocalDateTime | Appointment end |
| duration | Integer | Appointment duration in minutes |
| status | AppointmentStatus | Appointment status |
| createdAt | LocalDateTime | Creation date |

## 4.2 Appointment status values

The following values must match the class diagram exactly:

```java
PENDING
CONFIRMED
CANCELLED
COMPLETED
```

## 4.3 Availability endpoint

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/appointments/available-slots?doctorId=1&date=2026-12-10` | Public | Retrieve available appointment slots |

Response example:

```json
[
  {
    "startTime": "2026-12-10T09:00:00",
    "endTime": "2026-12-10T10:00:00",
    "available": true
  },
  {
    "startTime": "2026-12-10T10:00:00",
    "endTime": "2026-12-10T11:00:00",
    "available": true
  }
]
```

The system must calculate availability using:
- Doctor's working hours.
- Doctor's vacations.
- Existing confirmed appointments for the doctor.
- Existing appointments for the logged-in patient when a patient JWT is supplied. The endpoint remains public for browsing, but a logged-in patient receives patient-specific slot availability.

## 4.4 Appointment endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/appointments` | PATIENT | Book appointment |
| GET | `/api/appointments/me` | PATIENT | View own appointments |
| GET | `/api/appointments/doctor/me` | DOCTOR | View assigned appointments |
| GET | `/api/appointments/doctor/me/confirmed` | DOCTOR / Internal | Return confirmed appointments for schedule/vacation conflict checks |
| GET | `/api/appointments/{id}` | Owner / ADMIN | View appointment details |
| PATCH | `/api/appointments/{id}/cancel` | PATIENT | Cancel own appointment |
| PATCH | `/api/appointments/{id}/reschedule` | PATIENT | Reschedule own appointment |
| PATCH | `/api/appointments/{id}/complete` | Assigned DOCTOR | Complete appointment |
| GET | `/api/appointments` | ADMIN | View all appointments |
| GET | `/api/appointments/{id}/review-eligibility` | Internal | Verify whether appointment can be reviewed |

## 4.5 Book appointment

Method: `POST`

Endpoint: `/api/appointments`

Request:

```json
{
  "doctorId": 1,
  "startTime": "2026-12-10T10:00:00",
  "paymentMethod": "SIMULATED_ONLINE"
}
```

The patient ID must be extracted from the JWT, not from the request body.

Response example:

```json
{
  "appointmentId": 15,
  "patientId": 5,
  "doctorId": 1,
  "startTime": "2026-12-10T10:00:00",
  "endTime": "2026-12-10T11:00:00",
  "duration": 60,
  "status": "CONFIRMED",
  "paymentStatus": "PAID"
}
```

The response's payment status reflects the related payment record.

## 4.6 Cancel appointment

Method: `PATCH`

Endpoint: `/api/appointments/{id}/cancel`

Access: PATIENT

Request:

```json
{}
```

Rules:

1. The appointment must belong to the logged-in patient.
2. Cancellation must be at least six hours before the original scheduled start time.
3. The system must request confirmation in the frontend before sending the cancellation request.
4. The appointment status changes to CANCELLED.
5. The Appointments Service must notify Billing Service to handle the associated payment.
6. Refund rules must follow the Billing Service contract.

## 4.7 Reschedule appointment

Method: `PATCH`

Endpoint: `/api/appointments/{id}/reschedule`

Access: PATIENT

Request:

```json
{
  "newStartTime": "2026-12-11T11:00:00"
}
```

Rules:

1. The appointment must belong to the logged-in patient.
2. Rescheduling must be at least six hours before the original scheduled start time.
3. The new slot must be available.
4. The system must check doctor working hours and vacations.
5. The system must check doctor and patient overlapping appointments.
6. The frontend must display the original and proposed appointment times and request confirmation.
7. Existing invoice and payment records must be retained if the consultation fee remains unchanged.

## 4.8 Complete appointment

Method: `PATCH`

Endpoint: `/api/appointments/{id}/complete`

Access: Assigned DOCTOR

Rules:

1. Only the doctor assigned to the appointment can complete it.
2. The appointment must have CONFIRMED status.
3. The scheduled end time must have passed.
4. The status changes to COMPLETED.

## 4.9 Appointment business rules

1. Every appointment has a fixed duration of 60 minutes.
2. Appointments cannot be booked in the past.
3. A doctor cannot have overlapping appointments.
4. A patient cannot have overlapping appointments with different doctors.
5. Appointments must be within the doctor's working hours.
6. Appointments cannot be booked during a doctor's vacation.
7. Cancellation requires at least six hours' notice.
8. Rescheduling requires at least six hours' notice.
9. Only the assigned doctor can complete an appointment.
10. An appointment cannot be completed before its scheduled end time.

---

# 5. Billing Service

**Responsibility:** Invoice creation, payment processing, cash payment recording, payment history, and refunds.

## 5.1 Invoice information

| Attribute | Type | Description |
|---|---|---|
| invoiceId | Long | Unique invoice ID |
| appointmentId | Long | Related appointment |
| patientId | Long | Patient User ID |
| doctorId | Long | Doctor profile ID |
| amount | Decimal | Consultation fee |
| status | InvoiceStatus | Invoice status |
| createdAt | LocalDateTime | Invoice creation date |

## 5.2 Invoice status values

Must match the class diagram:

```java
UNPAID
PAID
CANCELLED
REFUNDED
```

## 5.3 Payment information

| Attribute | Type | Description |
|---|---|---|
| paymentId | Long | Unique payment ID |
| appointmentId | Long | Related appointment |
| invoiceId | Long | Related invoice |
| method | PaymentMethod | Selected payment method |
| status | PaymentStatus | Payment status |
| amount | Decimal | Payment amount |
| transactionReference | String | Simulated transaction reference |
| recordedByAdminId | Long | Admin who records cash payment |
| paidAt | LocalDateTime | Payment date |
| refundedAt | LocalDateTime | Refund date |
| createdAt | LocalDateTime | Creation date |

## 5.4 Payment status values

Must match the class diagram:

```java
PENDING
PAID
FAILED
REFUNDED
CANCELLED
```

## 5.5 Payment method values

Must match the class diagram:

```java
CASH_ON_ARRIVAL
SIMULATED_ONLINE
```

## 5.6 Invoice endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/invoices/me` | PATIENT | View own invoices |
| GET | `/api/invoices/{id}` | Owner / ADMIN | View invoice details |

Patients must only access invoices associated with their own accounts.

## 5.7 Payment endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/payments/me` | PATIENT | View own payment history |
| POST | `/api/payments` | Internal | Initiate payment |
| GET | `/api/payments/{id}` | Owner / ADMIN | View payment details |
| POST | `/api/payments/{id}/refund` | Internal | Process simulated refund |
| PATCH | `/api/payments/{id}/record-cash` | ADMIN | Record cash payment as received |
| GET | `/api/admin/billing` | ADMIN | View payment ledger records (paymentId, appointmentId, method, amount, status, paidAt, refundedAt) |

## 5.8 Initiate payment

Method: `POST`

Endpoint: `/api/payments`

Access: Internal request from Appointments Service.

Request (internal Appointments Service call; the extra snapshot fields are required so Billing can create the invoice without accessing another service's database):

```json
{
  "appointmentId": 15,
  "paymentMethod": "SIMULATED_ONLINE",
  "patientId": 5,
  "doctorId": 1,
  "amount": 500.00,
  "simulateFailure": false
}
```

Internal calls must include `X-Internal-Service-Key`. `simulateFailure` is an optional test switch for exercising the failed simulated-payment path; normal booking leaves it false. Response example:

```json
{
  "paymentId": 20,
  "appointmentId": 15,
  "amount": 500.00,
  "paymentMethod": "SIMULATED_ONLINE",
  "status": "PAID",
  "paidAt": "2026-12-10T09:55:00"
}
```

The payment amount must be based on the consultation fee assigned to the appointment at booking time.

## 5.9 Record cash payment

Method: `PATCH`

Endpoint: `/api/payments/{id}/record-cash`

Access: ADMIN

Request:

```json
{}
```

Rules:

1. The payment must use CASH_ON_ARRIVAL.
2. The payment must currently have PENDING status.
3. Only ADMIN can record the payment as received.
4. The payment status changes to PAID.
5. The system records the Admin ID and payment date.

## 5.10 Refund payment

Method: `POST`

Endpoint: `/api/payments/{id}/refund`

Access: Internal request from Appointments Service.

This operation is triggered when an eligible appointment is cancelled.

Rules:

1. Only successfully paid SIMULATED_ONLINE payments can receive a refund.
2. The appointment must be cancelled at least six hours before its original scheduled start time.
3. The system provides a full simulated refund.
4. Failed online payments must not be refunded.
5. Unpaid CASH_ON_ARRIVAL payments must not be refunded.
6. Pending online payment attempts must change to CANCELLED when the associated appointment is cancelled.
7. Successful refunds change PaymentStatus to REFUNDED.
8. The refund date must be recorded.
9. Duplicate refunds for the same successful payment are not allowed.
10. A failed refund operation must not be recorded as a successful refund.

## 5.11 Billing business rules

1. Every successfully booked appointment must have an invoice.
2. The invoice amount is the consultation fee at booking time.
3. Patients can choose CASH_ON_ARRIVAL or SIMULATED_ONLINE.
4. Simulated online payment does not connect to a real payment gateway.
5. Simulated online payment supports successful and failed outcomes.
6. Online payment must succeed before the appointment is confirmed.
7. CASH_ON_ARRIVAL appointments are confirmed immediately after successful booking.
8. Cash payments remain PENDING until ADMIN records them as received.
9. More than one successful payment must not be processed for the same appointment.
10. Patients can view only their own invoices and payment records.

---

# 6. Inter-Service Communication

Each microservice owns its own data. A service must not directly access another service's database.

Services communicate through HTTP requests using the defined internal APIs.

## 6.1 Communication responsibilities

| Calling service | Receiving service | Purpose |
|---|---|---|
| Appointments | Users | Verify patient account |
| Appointments | Doctors | Verify doctor profile |
| Appointments | Doctors | Retrieve working hours |
| Appointments | Doctors | Retrieve vacations |
| Appointments | Billing | Create invoice and initiate payment |
| Appointments | Billing | Handle payment cancellation and refund |
| Doctors | Appointments | Verify appointment completion and review eligibility |
| Billing | Appointments | Retrieve appointment information when required |

## 6.2 Doctor account creation workflow

1. ADMIN sends a request to Users Service to create a doctor login account.
2. Users Service creates a User with role DOCTOR.
3. Users Service returns the new `userId`.
4. ADMIN or the coordinated backend operation creates the professional profile through Doctors Service.
5. Doctors Service stores the profile using the returned `userId`.

The User account and DoctorProfile are separate records connected by `userId`.

## 6.3 Appointment booking workflow

1. Patient sends a booking request through the API Gateway.
2. API Gateway forwards the request to Appointments Service.
3. Appointments Service obtains the patient ID from the JWT.
4. Appointments Service verifies the patient account.
5. Appointments Service verifies the doctor profile.
6. Appointments Service checks working hours and vacations.
7. Appointments Service checks patient and doctor appointment conflicts.
8. Appointments Service requests Billing Service to create the invoice and process the selected payment method.
9. Billing Service processes the payment.

### If SIMULATED_ONLINE is selected

- If payment succeeds, the appointment becomes CONFIRMED.
- If payment fails, the appointment must not be confirmed.

### If CASH_ON_ARRIVAL is selected

- The appointment becomes CONFIRMED after successful booking.
- The payment remains PENDING until ADMIN records the cash payment.

The services must handle failures carefully so that appointment and payment records do not become inconsistent.

## 6.4 Appointment cancellation workflow

1. Patient requests cancellation.
2. Appointments Service checks ownership and the six-hour rule.
3. Appointment status becomes CANCELLED.
4. Appointments Service notifies Billing Service.
5. Billing Service checks payment method and payment status.
6. Billing Service processes the appropriate refund or payment cancellation.
7. The cancellation result is returned.

## 6.5 Review eligibility workflow

1. Patient submits a review request.
2. Doctors Service asks Appointments Service to verify the appointment.
3. Appointments Service verifies that the appointment belongs to the patient and has COMPLETED status.
4. Doctors Service checks that a review does not already exist.
5. The review is saved.
6. The doctor's overall rating is recalculated.

---

# 7. Common Error Responses

All four services must return errors using the same JSON structure.

## 7.1 General error format

```json
{
  "status": 400,
  "message": "Validation failed",
  "errors": {
    "email": "Invalid email format"
  }
}
```

The `errors` field may be omitted when there are no field-specific validation errors.

## 7.2 Common errors

### 400 – Bad Request

```json
{
  "status": 400,
  "message": "Invalid request data"
}
```

### 401 – Unauthorized

```json
{
  "status": 401,
  "message": "Authentication required"
}
```

### 403 – Forbidden

```json
{
  "status": 403,
  "message": "You do not have permission to perform this action"
}
```

### 404 – Not Found

```json
{
  "status": 404,
  "message": "Requested resource not found"
}
```

### 409 – Conflict

```json
{
  "status": 409,
  "message": "Appointment overlaps with an existing appointment"
}
```

### 500 – Internal Server Error

```json
{
  "status": 500,
  "message": "An unexpected error occurred"
}
```

All services must use centralized exception handling with `@RestControllerAdvice`.

---

# 8. Developer Agreement

All four backend developers must follow this document.

Before changing an endpoint, request field, response field, permission, or status value, the team must discuss and approve the change.

Any approved changes must be reflected in this document and communicated to all developers.

The following rules are especially important:

1. Do not create endpoints that contradict this contract.
2. Do not change enum values without team agreement.
3. Do not return database entities directly.
4. Do not expose passwords or password hashes.
5. Do not allow users to perform operations outside their assigned roles.
6. Do not access another microservice's database directly.
7. Keep all service responses and error formats consistent.

**This document is the shared API agreement for the CareVista backend team.**
**Important:** This document defines the initial agreed API contract. Implementation details, such as exact validation messages and internal service URLs, may be refined during development without changing the agreed external API behavior.
