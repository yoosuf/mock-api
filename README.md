# Salespath Mock API

## Project Overview
This is a mock API project for Salespath, providing endpoints for users, locations, persons, and orders.

## Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

## Setup and Installation

1. Clone the repository
```bash
git clone <repository-url>
cd salespath-mock-api
```

2. Install dependencies
```bash
npm install
```

3. Run the project
```bash
npm start
```
The server will start running on `http://localhost:3000`

## API Endpoints
The project includes the following routes:
- `/users`: User-related operations
- `/locations`: Location-related operations
- `/persons`: Person-related operations
- `/orders`: Order-related operations

## Using Postman

### Import Postman Collection and Environment
1. Open Postman
2. Click "Import" in the top left corner
3. Select the following files from the project root:
   - `Byond Mock API.postman_collection.json`
   - `Byond Environment.postman_environment.json`

### Using the Postman Collection
- The collection contains pre-configured requests for all available endpoints
- Select the imported Byond environment to use predefined variables
- Each request is set up with example payloads and expected responses

### Postman Collection Walkthrough

#### Collection Structure
The Postman collection is organized into several folders:
- Users
- Locations
- Persons
- Orders

Each folder contains CRUD (Create, Read, Update, Delete) operations for its respective resource.

#### Making Requests
1. **Selecting a Request**
   - Expand the desired folder (e.g., Users)
   - Choose a specific operation (e.g., Create User, Get User by ID)

2. **Environment Variables**
   - Ensure the "Byond Environment" is selected
   - This provides base URL and any predefined variables
   - You can modify these variables as needed

3. **Request Types**
   - `GET`: Retrieve data
   - `POST`: Create new resources
   - `PUT`/`PATCH`: Update existing resources
   - `DELETE`: Remove resources

4. **Request Body**
   - For `POST` and `PUT` requests, use the pre-configured JSON body
   - Modify the example payload to match your specific data

#### Example Workflow
1. Create a new user
   - Go to Users > Create User
   - Review/modify the request body
   - Click "Send"
   - Observe the response (status code, returned data)

2. Retrieve user details
   - Go to Users > Get User by ID
   - Use the ID from the previously created user
   - Click "Send"
   - Verify the returned user information

#### Tips
- Always check the response status code
- Use the "Tests" tab to see any automated checks
- Leverage environment variables for dynamic testing
- Keep an eye on error responses for debugging

### Available Postman Requests
- User CRUD operations
- Location CRUD operations
- Person CRUD operations
- Order CRUD operations

## Development
- The project uses TypeScript
- Source code is located in the `src/` directory
- Routes are defined in `src/routes/`
- Main server configuration is in `src/index.ts`

## Troubleshooting
- Ensure all dependencies are installed correctly
- Check that you're using a compatible Node.js version
- Verify that no other services are running on port 3000

