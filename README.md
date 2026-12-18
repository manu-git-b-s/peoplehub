# PeopleHub

PeopleHub is a modular HR management system built with React, TypeScript, Express, Sequelize and MariaDB.

## Start locally

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create and seed the database:
   ```sh
   sudo mariadb < docs/create-database.sql
   npm run db:migrate
   npm run db:seed
   ```
3. Start both applications:
   ```sh
   npm run dev
   ```
4. Open http://localhost:5173.

## Demo account

- Email: `hr@peoplehub.local`
- Password: `PeopleHub!2026`

Additional demo accounts are seeded for the super administrator, manager and employee roles.

## Commands

- `npm run dev` - start frontend and backend
- `npm run build` - production build
- `npm run typecheck` - strict TypeScript validation
- `npm run test` - backend tests
- `npm run db:migrate` - migrate the development database
- `npm run db:seed` - seed demo data

The backend runs at http://localhost:4000 and exposes versioned REST APIs under `/api/v1`.
