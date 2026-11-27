# MERN JWT Authentication & MongoDB Aggregation Assignment

A full-stack MERN (MongoDB, Express, React, Node.js) web application demonstrating:

1. **MongoDB Aggregation Pipeline** (`$match`, `$group`, `$sort`) to calculate total sales per category for shipped orders.
2. **React Higher-Order Component (`withAuth`)** for reusable authentication protection.
3. **Stateless JWT Authentication** with `bcrypt` password hashing, `localStorage` token storage (`key: "token"`), Axios Bearer interceptors, `AuthContext`, `ProtectedRoute` (`allowedRoles`), and server-side `protect` + `authorize` middleware.
4. **Role-Based Dashboards** (`Register`, `Login`, `User Dashboard`, `Manager Dashboard`, `Admin Dashboard`, and `Sales Aggregation`).

---

## Project Structure

```text
QAT/
├── .gitignore
├── README.md
├── client/                     # React + Vite frontend
│   ├── .env.example
│   ├── vercel.json
│   ├── package.json
│   └── src/
│       ├── api/axios.js        # Axios instance + Bearer token interceptor
│       ├── components/         # Navbar, ProtectedRoute
│       ├── context/            # AuthContext (token in localStorage)
│       ├── hoc/withAuth.jsx    # Higher-Order Component for auth reuse
│       └── pages/              # Register, Login, Dashboard, Manager, Admin, Sales
└── server/                     # Node.js + Express + Mongoose backend
    ├── .env.example
    ├── package.json
    ├── server.js
    ├── config/db.js
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    └── seed/
```

---

## Environment Variables

Never commit `.env` files. Copy the provided `.env.example` files and fill in your values.

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_jwt_assignment
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Local Setup & Run Commands

### 1. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Files

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` with your MongoDB URI (local MongoDB or MongoDB Atlas) and a strong `JWT_SECRET`.

### 3. (Optional) Seed Sample Orders via CLI

You can seed sample orders either via the **Seed Sample Data** button on the Sales Aggregation page in the UI, or from the terminal:

```bash
cd server
npm run seed
```

### 4. Start Backend & Frontend

Terminal 1 (Backend):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend):
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register user, hash password, return JWT + safe user |
| `POST` | `/api/auth/login` | Public | Verify password with bcrypt, return JWT + safe user |
| `GET` | `/api/auth/me` | Private | Get logged-in user details |
| `GET` | `/api/admin` | Private (`admin`) | Protected admin metrics & user list |
| `GET` | `/api/admin/manager` | Private (`manager`, `admin`) | Manager dashboard metrics |
| `GET` | `/api/orders` | Private | List order documents |
| `POST` | `/api/orders` | Private | Add a new order document |
| `POST` | `/api/orders/seed` | Private | Insert sample orders for aggregation demo |
| `GET` | `/api/orders/sales-by-category` | Private | Run MongoDB sales aggregation pipeline |

---

## MongoDB Aggregation Example

Implemented in `server/controllers/orderController.js`:

```js
Order.aggregate([
  { $match: { status: 'shipped' } },
  {
    $group: {
      _id: '$category',
      total: { $sum: '$amount' },
      orderCount: { $sum: 1 }
    }
  },
  { $sort: { total: -1 } }
]);
```

- **`$match`**: Filters only orders where `status` is `"shipped"`.
- **`$group`**: Groups remaining documents by `$category` and calculates the sum of `$amount`.
- **`$sort`**: Orders categories by `total` descending (`-1`).

---

## Deploying to GitHub, Render/Railway, & Vercel

### 1. Push to GitHub

Make sure `.env` files are ignored (`.gitignore` already excludes them):

```bash
git init
git add .
git commit -m "Build MERN JWT authentication and MongoDB aggregation app"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Deploy Backend (Render or Railway)

1. Create a **MongoDB Atlas** cluster (free tier) and copy its connection string.
2. Create a new Web Service on **Render** (or Railway) pointing to your GitHub repo:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add environment variables in the Render dashboard:
   - `MONGO_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = a strong random secret
   - `JWT_EXPIRES_IN` = `1d`
   - `CLIENT_URL` = your deployed Vercel URL (e.g. `https://your-app.vercel.app`)

### 3. Deploy Frontend (Vercel)

1. Import the same GitHub repository into **Vercel**:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Add Environment Variable in Vercel:
   - `VITE_API_URL` = `https://<your-backend-service>.onrender.com/api`
3. Redeploy if needed, and verify `CLIENT_URL` on your backend matches the final Vercel domain.

