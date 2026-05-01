# StoreX Frontend

A modern React frontend application for the StoreX e-commerce platform.

## Features

- User Authentication (Login/Register)
- Product Browsing with Category Filtering
- Shopping Cart Management
- Order History
- Payment Integration (Razorpay)

## Project Structure

```
src/
├── components/          # React components
│   ├── Cart/           # Shopping cart component
│   ├── Header/         # Navigation header
│   ├── Home/           # Home page
│   ├── Login/          # Login page
│   ├── Orders/         # Orders page
│   ├── Payment/        # Payment page
│   ├── ProductList/    # Product listing page
│   ├── ProtectedRoute/ # Route protection
│   └── Register/       # Registration page
├── context/            # React Context
│   └── AuthContext.js  # Authentication context
├── services/           # API services
│   ├── api.js         # Axios configuration
│   ├── authService.js # Authentication API
│   ├── cartService.js # Cart API
│   ├── orderService.js# Orders API
│   ├── paymentService.js # Payment API
│   └── productService.js # Products API
├── App.js             # Main app component with routing
└── index.js           # Entry point
```

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
   - Create a `.env` file in the root directory
   - Set `REACT_APP_RAZORPAY_KEY_ID` with your Razorpay key
   - The app runs on port 5174 by default (matching backend CORS configuration)

3. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:5174`

## Backend Configuration

Make sure your backend is running on `http://localhost:8080` and has CORS configured for `http://localhost:5174`.

## API Endpoints Used

- `/api/auth/login` - User login
- `/api/auth/logout` - User logout
- `/api/users/register` - User registration
- `/api/products` - Get products (with optional category filter)
- `/api/cart/*` - Cart operations
- `/api/orders` - Get user orders
- `/api/payment/*` - Payment operations

## Notes

- The app uses cookie-based authentication (HttpOnly cookies)
- All API requests include credentials for cookie handling
- Protected routes require authentication
- Payment integration uses Razorpay checkout
