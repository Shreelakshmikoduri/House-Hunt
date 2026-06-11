# House Hunt - MERN Stack Property Rental Platform

## Overview

House Hunt is a full-stack MERN application that enables tenants to browse rental properties, submit booking requests, and communicate with property owners. The platform supports role-based access control with separate functionalities for Tenants, Owners, and Admins.

## Features

### Tenant

* Register and Login
* Browse available properties
* View property details
* Send inquiries
* Create booking requests
* Track booking status

### Owner

* Register and Login
* Add new property listings
* Edit existing properties
* View booking requests
* Accept or reject bookings

### Admin

* View users
* View properties
* View bookings

## Tech Stack

### Frontend

* React.js
* Vite
* React Router
* Axios

### Backend

* Node.js
* Express.js
* JWT Authentication
* bcryptjs

### Database

* MongoDB Atlas
* Mongoose

## Project Structure

frontend/

* src/
* public/
* package.json

backend/

* src/
* config/
* models/
* routes/
* middleware/
* package.json

## Installation

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file in the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

## Sample Test Accounts

Native User:

* Email: [seed_native@example.com](mailto:seed_native@example.com)
* Password: NativePass123

Owner:

* Email: [seed_owner@example.com](mailto:seed_owner@example.com)
* Password: OwnerPass123

Admin:

* Email: [seed_admin@example.com](mailto:seed_admin@example.com)
* Password: AdminPass123

## Key Highlights

* Role-based access control (Tenant, Owner, Admin)
* JWT authentication and authorization
* MongoDB Atlas integration
* Property management system
* Booking and inquiry workflow
* RESTful API architecture

## Author

Shreelakshmi K
