# Nexus CRM – Client Lead Management System

## About the Project
Nexus CRM is a web-based Client Lead Management System developed to manage customer information and track potential leads efficiently.

## Features
- Secure admin login and logout
- Add new customer leads
- View all customer details
- Search leads by name or email
- Filter leads by status
- Update lead status
- Delete customer leads
- Add notes and follow-up dates
- Dashboard statistics for total, new, contacted, and converted leads

## Technologies Used
**Frontend:** HTML, CSS, JavaScript

**Backend:** Node.js, Express.js

**Database:** MySQL

**Authentication:** Express Session and bcryptjs

## Project Structure
- `public/` – Frontend files
- `config/` – Database configuration
- `routes/` – Authentication and lead APIs
- `server.js` – Backend server
- `create-admin.js` – Admin account creation

## How to Run Locally
1. Clone this repository.
2. Install dependencies using `npm install`.
3. Configure your local `.env` file with your MySQL database details and session secret.
4. Create the `crm_db` database and required tables.
5. Create an admin account using `node create-admin.js`.
6. Start the server using `node server.js`.
7. Open `http://localhost:3000` in your browser.

## Author
Mule Mohanreddy

## Internship Project
Future Interns – Full Stack Web Development Internship

**Task 02 – Mini CRM**
