# HR Management System 👥📊

A full-stack Human Resource Management System (HRMS) designed to automate and simplify key HR processes including employee attendance, workflow management, and record keeping — reducing manual effort and improving operational efficiency.

---

## 🚀 Project Overview

The **HR Management System** is a robust web application that helps organizations manage employee data, attendance tracking, and HR workflows. It provides a user-friendly interface and backend APIs for managing HR operations seamlessly.

This system is ideal for small to medium organizations looking to automate HR tasks and improve data accuracy.

---

## ✨ Key Features

- ✔ Employee registration and profile management  
- ✔ Attendance tracking system  
- ✔ Leave and workflow management  
- ✔ Dashboard for HR insights  
- ✔ Secure and scalable full-stack architecture

---

## 🧠 Architecture

The application follows a **decoupled full-stack architecture**:

Frontend (React.js)
↓ REST APIs
Backend (Spring Boot)
↓ Database
MySQL Database


---

## 🛠️ Technologies Used

- **Java** – Backend programming language  
- **Spring Boot** – Backend framework  
- **React.js** – Frontend UI  
- **MySQL** – Relational database  
- **Maven** – Build & dependency management

---

## 📂 Project Structure

HR-Management-System/
│
├── backend/ # Spring Boot application
│ ├── src/main/java/ # Java source code
│ ├── src/main/resources/ # Application config files
│ └── pom.xml # Maven config
│
├── frontend/ # React.js client
│ ├── src/ # React source code
│ ├── public/ # Static public files
│ └── package.json # Node project config
│
├── database/ # Database scripts
├── README.md # Project documentation
└── .gitignore


---

## 📌 Prerequisites

Before running the application, make sure you have installed:

- Java JDK (version 11 or higher)
- MySQL Server
- Node.js & npm (Node Package Manager)
- Maven

---

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/pavan1832/HR-Management-System.git
cd HR-Management-System
CREATE DATABASE hrms_db;
backend/src/main/resources/application.properties
cd backend
mvn clean install
mvn spring-boot:run
http://localhost:8080
cd frontend
npm install
npm start
http://localhost:3000
▶️ Usage

Once both backend and frontend are running:

Open your browser

Go to: http://localhost:3000

Login or register as a user

Start managing employee details and attendance


🤝 Contributing

Contributions are welcome!
To contribute:

i)Fork the repo

ii)Create a new branch

iii) git checkout -b feature/your-feature

iv) Commit your changes

v) Create a Pull Request

👨‍💻 Author

Lokpavan P

GitHub: https://github.com/pavan1832


📄 License

This project is licensed under the MIT License.
