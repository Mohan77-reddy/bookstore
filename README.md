# AuraBooks Bookstore Prototype

A clean, modular prototype of an online bookstore. This application demonstrates a decoupled full-stack architecture featuring a Spring Boot REST API backend and a lightweight, vanilla HTML/CSS/JavaScript frontend.

## Project Structure

- `/backend` - Java, Spring Boot 3+ Maven project.
  - Exposes REST API endpoints for catalog queries, cart mutations, and checkout confirmation.
  - Keeps in-memory collections for active cart states and book listings.
- `/frontend` - Pure vanilla HTML, CSS, JavaScript assets.
  - Dynamic client-side list rendering and instant catalog search filtering.
  - Interactive book details modal views.
  - Seamless communication with the backend REST endpoints.

## Getting Started

### Prerequisites

- Java JDK 17 or higher (tested with Java 21 & 24)
- Python 3+ or Node.js (to host the frontend static server)

### 1. Start the Backend API

Navigate into the `/backend` directory and run the Spring Boot application using the Maven Wrapper:

```bash
cd backend
./mvnw spring-boot:run
```

The REST server will boot up and bind to `http://localhost:8080`.

### 2. Start the Frontend App

Navigate to the `/frontend` directory and host it using a local HTTP server.

Using Python:
```bash
cd frontend
python -m http.server 3000
```

Using Node.js (`http-server`):
```bash
cd frontend
npx http-server -p 3000
```

Once started, open your browser and navigate to `http://localhost:3000` to view the application.

## API Endpoints

- `GET /api/books` - Retrieve all books in the catalog.
- `GET /api/books/{id}` - Fetch details of a specific book by its ID.
- `POST /api/cart` - Append a book to the global cart. Accept request payload format `{"id": <bookId>}`.
- `GET /api/cart` - Retrieve current items registered in the active cart.
- `DELETE /api/cart/{id}` - Remove an item from the cart registry.
- `POST /api/checkout` - Clear the active cart and confirm order placement.
