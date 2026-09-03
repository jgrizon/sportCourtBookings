SISTEMI III - Jure Grizon (89241197)

Aplikacija: http://88.200.63.148:30063

Zagon:
npm install
npm run build
cd backend
npm install
cp .env.example .env
mysql -u studenti -p SISIII_89241197 < schema.sql
npm run seed
npm start

Test accounts:
------EMAIL---- ---PASSWORD---
owner@sport.si / owner123
user@sport.si / user123
