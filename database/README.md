# Database setup

`init.sql` creates the four independent schemas used by the microservices: `carevista_users`, `carevista_doctors`, `carevista_appointments`, and `carevista_billing`.

Docker Compose runs this script automatically when initializing a fresh MySQL volume. Each service then creates or updates its own tables through Hibernate. Do not delete the MySQL volume unless you intend to erase local data.
