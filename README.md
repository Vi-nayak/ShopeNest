# ShopNest 🛒

[![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.0-green?style=for-the-badge&logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7.0-red?style=for-the-badge&logo=redis)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Enabled-blue?style=for-the-badge&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)](https://opensource.org/licenses/MIT)

ShopNest is a professional, full-stack, enterprise-grade e-commerce application designed with a high-performance Spring Boot 3 RESTful API backend and a responsive, glassmorphic React SPA frontend.

---

## 🌟 Features

*   **Secure Authentication**: Fully stateless JWT authentication using `jjwt 0.12.3` with encrypted passwords (BCrypt).
*   **Role-Based Access Control**: Secure route guards separating consumer actions from admin management operations (`ROLE_USER` and `ROLE_ADMIN`).
*   **Dynamic Product Catalog**: Search filters, category selectors, and database-driven paginated lists.
*   **Interactive Shopping Cart**: Session persistent cart state with local storage synchronization and backend database parity.
*   **Order Workflow & Timeline**: Visual shipment step tracker (`Placed` -> `Confirmed` -> `Shipped` -> `Delivered`).
*   **Razorpay Payment Integration**: End-to-end payment creation, signature verification, and transactional confirmation.
*   **Redis Cache Layer**: Optimized performance on catalog items using Spring Data Redis cache eviction rules.
*   **Admin Management Panel**: Comprehensive CRUD forms for products and order dispatch status controls.
*   **Docker Containerization**: Composed stack configuring isolated MySQL, Redis, and Spring Boot services.

---

## 🛠️ Tech Stack

| Backend | Frontend | Database & Cache | DevOps & Deployment |
| :--- | :--- | :--- | :--- |
| Spring Boot 3.3.0 | React 19 (Vite) | MySQL 8.0 | Docker & Docker Compose |
| Spring Security 6 | Redux Toolkit | Spring Data JPA | Railway (Backend Host) |
| Hibernate ORM | React Router 7 | Redis (Cache) | Vercel (Frontend Host) |
| Lombok & validation | Axios & Tailwind CSS | HikariCP | Maven Wrapper |

---

## 📐 System Architecture

The following diagram illustrates the data flow and system boundaries of the ShopNest ecosystem:

```mermaid
graph TD
    %% Clients
    User([Consumer Client]) -->|HTTP / JS| React[React SPA Client]
    Admin([Administrator]) -->|HTTP / JS| React

    %% Frontend boundary
    subgraph Frontend [React SPA client]
        React --> Router[React Router Guards]
        Router --> Redux[Redux Store Auth/Cart]
        Redux --> Axios[Axios JWT Interceptor]
    end

    %% Backend boundary
    Axios -->|REST API on Port 8080| Security[Spring Security & JWT Filter]
    
    subgraph Backend [Spring Boot API Engine]
        Security --> Controller[REST Controllers]
        Controller --> Service[Service Implementations]
        Service --> Cache{Redis Cache Layer}
        Cache -->|Cache Miss| Repository[JPA Repositories]
    end

    %% Storage & Extensions
    Repository -->|TCP / SQL| DB[(MySQL Database)]
    Cache -->|TCP| RedisMemory[(Redis Cache DB)]
    Service -->|Asynchronous| Email[SMTP Gmail Service]
    Service -->|HTTPS| Razorpay[Razorpay API Gateway]

    %% Styles
    classDef frontend fill:#0284c7,stroke:#fff,stroke-width:1px,color:#fff;
    classDef backend fill:#15803d,stroke:#fff,stroke-width:1px,color:#fff;
    classDef storage fill:#334155,stroke:#fff,stroke-width:1px,color:#fff;
    
    class React,Router,Redux,Axios frontend;
    class Security,Controller,Service,Repository,Cache backend;
    class DB,RedisMemory storage;
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following tools installed locally:
*   [Java Development Kit (JDK) 17 or 21](https://oracle.com/java/technologies/downloads/)
*   [Node.js (LTS version)](https://nodejs.org/)
*   [MySQL Server 8.0](https://dev.mysql.com/downloads/mysql/)
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

### 📦 Installation and Local Run

Clone the repository:
```bash
git clone https://github.com/your-username/ShopNest.git
cd ShopNest
```

#### Method A: Running with Docker Compose (Recommended)
You can start the databases and the backend application with a single command:
```bash
docker-compose up --build -d
```
This boots:
*   MySQL at `localhost:3306`
*   Redis at `localhost:6379`
*   Spring Boot Backend API at `localhost:8080`

To start the React frontend client:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` to browse the app.

---

#### Method B: Manual Run (Without Docker)

##### 1. Databases Setup
1.  Start your local MySQL server and create a database named `shopnest`:
    ```sql
    CREATE DATABASE shopnest;
    ```
2.  Start your local Redis server on port `6379`.

##### 2. Backend Config & Run
1.  Configure credentials in `src/main/resources/application.properties`:
    ```properties
    spring.datasource.username=your_mysql_user
    spring.datasource.password=your_mysql_password
    spring.data.redis.host=localhost
    spring.data.redis.port=6379
    ```
2.  Run the application using the Maven wrapper:
    ```bash
    ./mvnw spring-boot:run
    ```

##### 3. Frontend Config & Run
1.  Navigate to the `frontend` folder:
    ```bash
    cd frontend
    npm install
    ```
2.  Create a `.env` file:
    ```env
    VITE_API_URL=http://localhost:8080/api
    ```
3.  Start the application:
    ```bash
    npm run dev
    ```

---

### 🔑 Environment Variables Configuration

| Variable | Description | Default Value (Local) | Default Value (Docker) |
| :--- | :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Active application profile | `default` | `docker` |
| `SPRING_DATASOURCE_URL` | MySQL Connection URL | `jdbc:mysql://localhost:3306/shopnest` | `jdbc:mysql://mysql:3306/shopnest` |
| `SPRING_DATASOURCE_USERNAME` | MySQL database username | `root` | `root` |
| `SPRING_DATASOURCE_PASSWORD` | MySQL database password | `root` | `root` |
| `SPRING_DATA_REDIS_HOST` | Redis Server hostname | `localhost` | `redis` |
| `APP_JWT_SECRET` | 256-bit encryption key (Hex) | `3cfa76f14065...` | `3cfa76f14065...` |

---

## 📖 API Documentation

The project includes built-in Swagger OpenAPI docs. Once the backend application is running, you can view endpoint details and test requests:

*   **Swagger Web UI URL**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
*   **JSON OpenAPI Docs**: [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

---

## 📷 Screenshots

| Catalog Home Page | Product Details View |
| :---: | :---: |
| _[Screenshot Placeholder 1 - Catalog]_ | _[Screenshot Placeholder 2 - Detail]_ |

| Shopping Cart & Checkout | Administrator Dashboard |
| :---: | :---: |
| _[Screenshot Placeholder 3 - Checkout]_ | _[Screenshot Placeholder 4 - Admin Panel]_ |

---

## 📂 Project Structure

```text
ShopNest/
├── src/                          # Spring Boot source root
│   ├── main/
│   │   ├── java/com/shopnest/
│   │   │   ├── config/           # App beans configurations
│   │   │   ├── controller/       # REST API endpoints
│   │   │   ├── dto/              # Request/Response payloads
│   │   │   ├── entity/           # JPA mapping classes
│   │   │   ├── repository/       # Database Query layers
│   │   │   ├── security/         # JWT filter and configurations
│   │   │   └── service/          # Core Business logic
│   │   └── resources/
│   │       ├── application.properties
│   │       └── application-docker.properties
│   └── test/                     # JUnit 5 & Mockito test files
├── frontend/                     # React Vite client root
│   ├── src/
│   │   ├── api/                  # Axios configuration
│   │   ├── components/           # Navbar, guards, and overlays
│   │   ├── pages/                # Catalog, checkout, orders, admin
│   │   └── redux/                # Store configs, auth & cart slices
│   ├── tailwind.config.js
│   └── index.html
├── Dockerfile                    # Multi-stage JAR compiler file
├── docker-compose.yml            # Multi-container coordinator
└── pom.xml                       # Maven dependency tree
```

---

## ☁️ Deployment Instructions

### 1. Deploy Backend to Railway

1.  Create an account on [Railway.app](https://railway.app/).
2.  Install Railway CLI or connect your GitHub account.
3.  Click **New Project** $\rightarrow$ **Deploy from GitHub repo**, and select your `ShopNest` repository.
4.  Navigate to your app service settings and add the MySQL and Redis database plugins.
5.  Set the following environment variables in Railway:
    *   `SPRING_PROFILES_ACTIVE=prod`
    *   `SPRING_DATASOURCE_URL=jdbc:mysql://${{MYSQL_PRIVATE_URL}}` (using Railway private network address)
    *   `SPRING_DATASOURCE_USERNAME=${{MYSQLUSER}}`
    *   `SPRING_DATASOURCE_PASSWORD=${{MYSQLPASSWORD}}`
    *   `SPRING_DATA_REDIS_HOST=${{REDISHOST}}`
    *   `SPRING_DATA_REDIS_PORT=${{REDISPORT}}`
    *   `APP_JWT_SECRET=your_super_secret_hex_key_here`
6.  Railway will automatically detect the `pom.xml`, compile, and deploy the jar, exposing a public URL.

### 2. Deploy Frontend to Vercel

1.  Create an account on [Vercel](https://vercel.com/).
2.  Click **Add New** $\rightarrow$ **Project**, and select your `ShopNest` GitHub repository.
3.  In the configuration menu:
    *   Set **Framework Preset** to `Vite`.
    *   Set **Root Directory** to `frontend`.
4.  Expand the **Environment Variables** section and add:
    *   `VITE_API_URL` = `https://your-backend-railway-url.up.railway.app/api`
5.  Click **Deploy**. Vercel will bundle the static code and host it on a public edge domain.

---

## ✉️ Contacts & License

Distributed under the MIT License. See `LICENSE` for more information.

*   **Developer Name**: Vinayak Awate
*   **LinkedIn**: [https://linkedin.com/in/your-profile](https://linkedin.com/in/your-profile)
*   **GitHub**: [https://github.com/your-username](https://github.com/your-username)
