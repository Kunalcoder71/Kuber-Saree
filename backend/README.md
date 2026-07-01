# Kuber Saree — Backend API

Production-grade REST API for the Kuber Saree e-commerce platform.

**Stack:** Express 5 · MongoDB (Mongoose) · Cloudinary · Razorpay · JWT (access + refresh tokens) · Nodemailer · Zod · Multer · BcryptJS

---

## Project Structure

```
src/
├── config/          # DB, Cloudinary, Razorpay connections
├── models/          # Mongoose models
├── services/        # Business logic layer
├── controllers/     # HTTP request/response handlers
├── routes/          # Express routers
├── middlewares/     # Auth, roles, validation, error handler, rate limiter, multer
├── validators/      # Zod schemas for request validation
├── utils/           # ApiError, ApiResponse, asyncHandler, JWT helpers, logger, email, helpers
└── seed/            # Database seed script
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in all values in .env
```

### 3. Seed the database (creates admin user + 6 categories + 6 products)
```bash
npm run seed
```

### 4. Start the server
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:5000` by default.

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend URL for CORS (e.g. `http://localhost:5173`) |
| `MONGO_URI` | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | JWT access token secret |
| `REFRESH_TOKEN_SECRET` | JWT refresh token secret |
| `ACCESS_TOKEN_EXPIRY` | Access token expiry (e.g. `15m`) |
| `REFRESH_TOKEN_EXPIRY` | Refresh token expiry (e.g. `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | Razorpay key ID (e.g. `rzp_test_...`) |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP port (465 for SSL, 587 for TLS) |
| `SMTP_USER` | SMTP email address |
| `SMTP_PASS` | SMTP app password |
| `SMTP_FROM` | From display name + email |
| `ADMIN_EMAIL` | Seed admin email |
| `ADMIN_PASSWORD` | Seed admin password |

---

## API Reference

Base URL: `/api/v1`

All responses follow this shape:
```json
{ "success": true, "data": {}, "message": "..." }
```

---

### Auth — `/api/v1/auth`

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Register + send OTP |
| POST | `/verify-email` | Public | Verify OTP |
| POST | `/resend-otp` | Public | Resend verification OTP |
| POST | `/login` | Public | Login, get tokens in cookies |
| POST | `/logout` | 🔒 | Clear cookies |
| POST | `/refresh-token` | Public | Get new access token |
| POST | `/forgot-password` | Public | Send password reset link |
| POST | `/reset-password` | Public | Reset password using token |
| POST | `/change-password` | 🔒 | Change password (logged in) |
| GET | `/me` | 🔒 | Get current user |

---

### Users — `/api/v1/users`

All routes require login.

| Method | Route | Description |
|---|---|---|
| PATCH | `/profile` | Update name / phone |
| PATCH | `/avatar` | Upload avatar image (multipart) |
| GET | `/addresses` | Get all saved addresses |
| POST | `/addresses` | Add new address |
| PATCH | `/addresses/:addressId` | Update address |
| DELETE | `/addresses/:addressId` | Delete address |
| GET | `/wishlist` | Get wishlist products |
| POST | `/wishlist/:productId` | Toggle product in wishlist |

---

### Categories — `/api/v1/categories`

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/` | Public | List all active categories |
| GET | `/:slug` | Public | Get category by slug |
| POST | `/` | 👑 Admin | Create category (multipart) |
| PATCH | `/:id` | 👑 Admin | Update category |
| DELETE | `/:id` | 👑 Admin | Delete category |

---

### Products — `/api/v1/products`

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/` | Public | List products (filter/search/sort/paginate) |
| GET | `/slug/:slug` | Public | Get product + similar products |
| GET | `/:id` | 👑 Admin | Get product by ID |
| POST | `/` | 👑 Admin | Create product (multipart, up to 6 images) |
| PATCH | `/:id` | 👑 Admin | Update product |
| DELETE | `/:id` | 👑 Admin | Delete product + images |
| PATCH | `/:id/remove-image` | 👑 Admin | Remove a single product image |

**Product list query params:**
`page`, `limit`, `category` (slug), `search`, `minPrice`, `maxPrice`, `fabric`, `color`, `occasion`, `sort` (`price_asc` | `price_desc` | `newest` | `rating` | `popular`), `featured`

---

### Cart — `/api/v1/cart`

All routes require login.

| Method | Route | Description |
|---|---|---|
| GET | `/` | Get cart with price summary |
| POST | `/items` | Add item to cart |
| PATCH | `/items/:productId` | Update item quantity |
| DELETE | `/items/:productId` | Remove item |
| DELETE | `/` | Clear cart |
| POST | `/coupon` | Apply coupon code |
| DELETE | `/coupon` | Remove coupon |

---

### Orders — `/api/v1/orders`

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/` | 🔒 | Create order (Razorpay or COD) |
| POST | `/verify-payment` | 🔒 | Verify Razorpay signature |
| POST | `/payment-failed` | 🔒 | Mark payment as failed |
| GET | `/my-orders` | 🔒 | Get my order history |
| GET | `/:id` | 🔒 | Get single order |
| POST | `/:id/cancel` | 🔒 | Cancel order |
| GET | `/` | 👑 Admin | List all orders |
| GET | `/admin/stats` | 👑 Admin | Order statistics |
| PATCH | `/:id/status` | 👑 Admin | Update order status |

**Razorpay flow:**
1. `POST /orders` with `paymentMethod: "razorpay"` → returns `{ order, razorpayOrder, key }`
2. Frontend opens Razorpay checkout widget with `razorpayOrder.id`
3. On success, `POST /orders/verify-payment` with the three Razorpay fields + internal `orderId`
4. On failure, `POST /orders/payment-failed` with `orderId`

---

### Reviews — `/api/v1/reviews`

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/product/:productId` | Public | Get reviews for a product |
| POST | `/product/:productId` | 🔒 | Create review |
| PATCH | `/:reviewId` | 🔒 | Update own review |
| DELETE | `/:reviewId` | 🔒 / 👑 | Delete review |

---

### Coupons — `/api/v1/coupons` (Admin only)

| Method | Route | Description |
|---|---|---|
| POST | `/` | Create coupon |
| GET | `/` | List all coupons |
| GET | `/:id` | Get coupon |
| PATCH | `/:id` | Update coupon |
| DELETE | `/:id` | Delete coupon |

---

### Contact — `/api/v1/contact`

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/` | Public | Submit contact form |
| GET | `/` | 👑 Admin | List all messages |
| PATCH | `/:id/status` | 👑 Admin | Update message status |
| DELETE | `/:id` | 👑 Admin | Delete message |

---

### Admin — `/api/v1/admin` (Admin only)

| Method | Route | Description |
|---|---|---|
| GET | `/dashboard` | Dashboard stats (users, revenue, orders, low stock) |
| GET | `/dashboard/revenue-trend` | Daily revenue for last N days (`?days=30`) |
| GET | `/users` | List all users |
| GET | `/users/:id` | Get user by ID |
| PATCH | `/users/:id/status` | Activate / deactivate user |
| PATCH | `/users/:id/role` | Change user role |

---

## Features

### Core
- JWT auth with HttpOnly cookies (access + refresh tokens)
- Email verification via OTP on registration
- Password reset via email link
- Address book (multiple addresses per user with default)
- Wishlist toggle
- Product catalog with full-text search, filtering, sorting, pagination
- Cart with real-time stock validation and GST calculation
- Coupon system (flat or percentage, per-user limit, expiry, min order)

### Orders & Payments
- Razorpay integration with server-side signature verification
- COD orders
- Order status lifecycle with history: placed → confirmed → processing → shipped → delivered
- Auto stock decrement on order confirmation (Mongoose transaction)
- Auto stock restock on cancellation
- Refund status tracking

### Admin
- Dashboard stats: revenue, orders, users, low-stock alerts
- Revenue trend chart data (daily aggregation)
- Order management with enforced status transitions
- User management (activate/deactivate, role change)
- Category + product CRUD with Cloudinary image management
- Contact message inbox

### Advanced
- Verified Purchase badge on reviews (checks delivered orders)
- Auto product rating recalculation on review create/update/delete
- Nodemailer emails: registration OTP, order confirmation, order status updates, contact notifications
- Rate limiting: auth (20/15min), contact form (5/hour), general API (300/15min)
- Helmet security headers
- Global error handler with Mongoose/JWT/Multer error normalization
- Zod validation on all inputs

---

## Frontend Integration Tips

1. Set `withCredentials: true` in your Axios instance so cookies are sent automatically.
2. On `401` responses, try `POST /auth/refresh-token` once to get a new access token, then retry the failed request.
3. For Razorpay, load the Razorpay JS SDK (`https://checkout.razorpay.com/v1/checkout.js`) and use the `key`, `razorpayOrder.id`, and order details returned from `POST /orders`.
4. All image uploads must use `multipart/form-data` (not JSON).
