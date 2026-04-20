# Database Schemas

This folder provides portable SQL schema files for OCCAS:

- `mysql.sql` for MySQL 8+
- `postgresql.sql` for PostgreSQL 14+

## Quick start

### MySQL

```bash
mysql -u root -p < schema/mysql.sql
```

### PostgreSQL

```bash
psql -U postgres -d postgres -f schema/postgresql.sql
```

## Entity coverage

Both files include core entities requested for clinic operations:

- users
- patients
- students
- staff
- appointments and appointment slots
- consultations
- medications
- announcements
- notifications
- audit logs
