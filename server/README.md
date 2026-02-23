# InvestRwanda Backend API

Backend API server for the InvestRwanda application with PostgreSQL database.

## Setup Instructions

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment Variables
Make sure your `.env` file has the correct database credentials:
```
DB_USER=postgres
DB_HOST=localhost
DB_NAME=investrwandaapp
DB_PASSWORD=your_password
DB_PORT=5174
PORT=5000
```

### 3. Initialize Database
Run this command to create tables and insert sample data:
```bash
npm run init-db
```

### 4. Start the Server
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Listings

- **GET** `/api/listings` - Get all listings
  - Query params: `category`, `investmentType`, `status`, `search`
  
- **GET** `/api/listings/:id` - Get single listing by ID

- **POST** `/api/listings` - Create new listing
  - Body: listing data + images/documents arrays

- **PUT** `/api/listings/:id` - Update listing

- **DELETE** `/api/listings/:id` - Delete listing

- **GET** `/api/listings/founder/:founderId` - Get listings by founder

### File Upload

- **POST** `/api/upload/images` - Upload images (max 10, 5MB each)
  - Form data: `images` (multipart/form-data)

- **POST** `/api/upload/documents` - Upload documents (max 5, 10MB each)
  - Form data: `documents` (multipart/form-data)

- **DELETE** `/api/upload/:filename` - Delete uploaded file

### Health Check

- **GET** `/health` - Check server and database status

## File Storage

Uploaded files are stored in:
- Images: `server/uploads/images/`
- Documents: `server/uploads/documents/`

Files are served statically at `/uploads/*`

## Database Schema

### Tables
- `listings` - Main listings table
- `listing_images` - Images for each listing
- `listing_documents` - Documents for each listing

See `server/db/schema.sql` for complete schema.
