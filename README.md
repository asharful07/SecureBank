
<div align="center">
  <img src="./securebank-banner.png" width="100%" alt="SecureBank Project Banner"/>
</div>

<br/>


## 📸 Application Screenshots

### 🔐 Authentication

<table>
<tr>
<td width="50%" align="center">

**Login Page**

<img src="./Login.png" width="100%" alt="SecureBank Login Page"/>

</td>
<td width="50%" align="center">

**Registration Page**

<img src="./Register.png" width="100%" alt="SecureBank Registration Page"/>

</td>
</tr>
</table>

### 🏦 Banking Dashboard

<p align="center">
  <img src="./Dashboard.png" width="100%" alt="SecureBank Dashboard"/>
</p>

### 💳 Transaction History

<p align="center">
  <img src="./Transactions.png" width="100%" alt="SecureBank Transaction History"/>
</p>

---


## 🎬 SecureBank — Project Demo

<div align="center">

### 🚀 Experience SecureBank in Action

Watch the complete application walkthrough, including Login, Registration, Dashboard and Transactions.

<br/>

<a href="https://drive.google.com/file/d/1qD1B9dDdKaPsMXHxNC4H_PNvmaz58kTD/view" target="_blank">
  <img src="https://img.shields.io/badge/▶-0969DA?style=for-the-badge&logoColor=white" alt="Play SecureBank Demo" width="100" height="100"/>
</a>

<br/>

**▶ WATCH FULL DEMO**

<sub>Click the circular play button to watch the project video.</sub>

</div>

---


---



# SecureBank – Full Stack Banking Management System

A modern full-stack banking application built using Java, Spring Boot, React, Spring Security, JWT, and MySQL.

## Features

- Customer registration and login
- JWT authentication and BCrypt password encryption
- Role-based authorization
- Savings and current account creation
- Account balance management
- Deposit and withdrawal
- Money transfer between accounts
- Transaction history
- Account ownership verification
- Pessimistic locking for transaction operations
- Responsive React dashboard

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3, Bootstrap |
| Backend | Java, Spring Boot, Spring MVC |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| API Testing | Postman |
| Build Tool | Maven |
| Version Control | Git, GitHub |

## Project Structure

```text
SecureBank/
├── backend/
│   └── securebank/
│       ├── src/
│       └── pom.xml
├── frontend/
│   ├── src/
│   └── package.json
├── database/
├── .gitignore
└── README.md
```

## Database Design

MySQL database: `securebank_db`

Main tables:
- customers
- accounts
- transactions
- admins

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| POST | /api/auth/admin/login |

### Accounts

| Method | Endpoint |
|---|---|
| POST | /api/accounts |
| GET | /api/accounts/my |
| GET | /api/accounts/{accountNumber} |

### Transactions

| Method | Endpoint |
|---|---|
| POST | /api/transactions/deposit |
| POST | /api/transactions/withdraw |
| POST | /api/transactions/transfer |
| GET | /api/transactions/history/{accountNumber} |

Protected APIs require a valid JWT Bearer token.

## Installation and Setup

### Prerequisites

- JDK 17 or later
- Node.js and npm
- MySQL Server
- Git

### 1. Clone Repository

```bash
git clone https://github.com/asharful07/SecureBank.git
cd SecureBank
```

### 2. Create Database

```sql
CREATE DATABASE securebank_db;
```

### 3. Configure Backend

Set these environment variables in PowerShell:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/securebank_db"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="000000"
$env:JWT_SECRET="YOUR_BASE64_ENCODED_SECRET"
```

Start the backend:

```powershell
cd backend/securebank
.\mvnw.cmd spring-boot:run
```

Backend: http://localhost:8080

### 4. Configure Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Security

- JWT-based stateless authentication
- BCrypt password hashing
- Spring Security authorization
- Account ownership validation
- Transaction amount validation
- Database transaction management
- Pessimistic locking

## Future Enhancements

- Admin dashboard
- Email notifications
- PDF transaction statements
- Transaction filtering and pagination
- Automated testing
- Cloud deployment

## Disclaimer

SecureBank is an educational project developed for learning and demonstration purposes. It is not a real banking system and must not be used to process actual money.

## Author

**Asharful Khan**

Java Full Stack Developer

GitHub: https://github.com/asharful07
