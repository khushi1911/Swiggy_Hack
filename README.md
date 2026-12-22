# 🍔 CampusCrave – Swiggy Campus
### Campus cravings, delivered together.

**CampusCrave** is a campus-focused food ordering and delivery platform designed to connect students with nearby restaurants and campus food vendors. It introduces a shared delivery model that groups orders into scheduled campus delivery batches, helping students reduce delivery costs while making food delivery more efficient.

---

## 🚀 Problem Statement

Students living on university campuses often face challenges when ordering food:

- Limited access to nearby restaurants and food delivery services.
- High delivery charges for individual orders.
- Difficulty coordinating food orders with friends.
- Unpredictable delivery availability, especially on large university campuses.
- Limited food choices within campus mess facilities.

Traditional food delivery platforms are not always optimised for the unique requirements of university campuses.

## 💡 Our Solution

CampusCrave introduces a campus-centric food ordering ecosystem with a unique **Drop-Zone shared delivery system**.

Students can order from different restaurants, select a common campus delivery slot and have compatible orders grouped into a shared delivery batch.

As more students join a batch, the delivery fee decreases:

| Number of orders | Delivery fee per order |
|---|---:|
| 1–4 orders | ₹25 |
| 5–9 orders | ₹10 |
| 10 orders | FREE |

The platform also supports group ordering, restaurant-side order management and delivery partner workflows.

---

## ✨ Key Features

### 1. Student Authentication
- Student registration and login.
- Role-based access.
- Campus-associated user accounts.

### 2. Restaurant Discovery
- Browse restaurants available on campus.
- Explore food categories and menu items.
- View food descriptions and prices.
- Vegetarian and availability information.

### 3. Smart Drop-Zone Delivery
- Scheduled campus delivery slots.
- Designated campus pickup locations.
- Shared delivery batches.
- Automatic delivery-fee calculation based on batch size.
- Reduced delivery charges as more students join.

### 4. Group Ordering
- Create a group order.
- Generate an invite code.
- Allow friends to join using the invite code.
- View group order summaries.
- Associate individual orders with a shared group.

### 5. Order Management
- Place food orders.
- Track order status.
- Restaurant-side order acceptance and preparation updates.
- Delivery status management.

### 6. Delivery Partner Module
- Delivery partner registration.
- Availability management.
- Claim available delivery batches.
- Pickup-code verification.
- Delivery completion updates.

### 7. Admin Dashboard and Analytics
- Campus-wide order statistics.
- Restaurant and user monitoring.
- Delivery batch monitoring.
- Popular food item analytics.
- Peak delivery slot analysis.
- Restaurant and batch performance metrics.

---

## 🖥️ Application Screenshots

The application includes the following interfaces:

1. Login and registration page.
2. Student home page and restaurant discovery.
3. Restaurant listing and food categories.
4. Drop-Zone delivery slot selection.
5. Group ordering interface.
6. My Orders page.
7. Order tracking and delivery progress.

*Screenshots can be added to the repository under `docs/screenshots/` and embedded here.*

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Data Validation | Pydantic |
| API Testing | Swagger / OpenAPI |
| Automated Testing | Pytest |
| Version Control | Git and GitHub |

---

## 🏗️ System Architecture

CampusCrave follows a frontend-backend architecture.

```text
             STUDENT / RESTAURANT /
             DELIVERY PARTNER / ADMIN
                         |
                         v
                FRONTEND INTERFACE
             HTML + CSS + JavaScript
                  Tailwind CSS
                         |
                         v
                   FASTAPI BACKEND
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
     Authentication   Order APIs    Delivery APIs
          |              |              |
          +--------------+--------------+
                         |
                         v
                  SQLAlchemy ORM
                         |
                         v
                    SQLITE DB
```

The frontend communicates with the backend through REST APIs. The backend manages authentication, users, restaurants, menus, orders, group orders, delivery batches and analytics.

---

## 📁 Project Structure

```text
Swiggy_Hack/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   └── schemas/
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   └── ...
│
├── API_DOCUMENTATION.md
└── README.md
```

## 🔗 API Documentation

The backend exposes REST API endpoints for the following modules:

| Module | Main endpoints |
|---|---|
| Authentication | `/auth/register`, `/auth/login`, `/auth/me` |
| Restaurants | `/restaurants/` |
| Menu | `/restaurants/{restaurant_id}/items` |
| Orders | `/orders/`, `/orders/my-orders` |
| Group Orders | `/groups/` |
| Restaurant Orders | `/restaurant-orders/` |
| Delivery | `/delivery/partner/`, `/delivery/batches/` |
| Admin | `/admin/` |
| Analytics | `/analytics/` |

**Full API reference:** See [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md).

Interactive documentation is available through Swagger at `/docs`.

---

## 🔮 Future Scope

The following are planned enhancements and are not claimed as currently implemented:

- Integration with real payment gateways.
- Live GPS-based delivery partner tracking.
- Real-time notifications for order and batch updates.
- Advanced AI-based food demand forecasting.
- Intelligent restaurant and food recommendations.
- Automated surplus-food discounts and waste reduction.
- Cloud deployment and production database migration.
- Integration with actual restaurant systems.
- Advanced group payment splitting.

---

## 🔐 Prototype Disclaimer

CampusCrave is currently a hackathon prototype.

- Payments are simulated.
- The application is configured for local development.
- Delivery and restaurant operations are demonstrated through the prototype workflows.
- Real-world payment gateway, GPS tracking and external restaurant integrations are future enhancements.

---

## 👥 Team

**Project Team – CampusCrave**

| Team Member | Contribution |
|---|---|
| Member 1 | Backend Development |
| Member 2 | Frontend Development |
| Member 3 | UI/UX and Integration |
| Member 4 | Project Development, Documentation and Presentation |

*Replace these role descriptions with the actual member names and contributions.*

---

## 🎯 Project Vision

Our vision is to make campus food delivery more affordable, collaborative and accessible.

**One campus. Multiple kitchens. Shared deliveries. Lower costs.**

---
