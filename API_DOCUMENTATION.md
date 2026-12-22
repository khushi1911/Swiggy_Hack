# Swiggy Campus – API Documentation

## Project
Swiggy Campus – Bringing Every Campus Craving Closer

## Base URL
http://127.0.0.1:8000/api/v1

## Swagger Documentation
http://127.0.0.1:8000/docs

## 1. Authentication
POST /auth/register
POST /auth/login
GET /auth/me

## 2. Restaurants
POST /restaurants/
GET /restaurants/
GET /restaurants/{restaurant_id}
PATCH /restaurants/{restaurant_id}/availability

## 3. Menu Management
POST /restaurants/{restaurant_id}/items
GET /restaurants/{restaurant_id}/items
PATCH /restaurants/items/{item_id}
DELETE /restaurants/items/{item_id}

## 4. Student Orders
POST /orders/
GET /orders/my-orders
GET /orders/{order_id}

## 5. Group Orders
POST /groups/
GET /groups/join/{invite_code}
GET /groups/{group_id}/summary
PATCH /groups/{group_id}/close

## 6. Restaurant Order Management
GET /restaurant-orders/
PATCH /restaurant-orders/{order_id}/status

## 7. Delivery Management
POST /delivery/partner/register
PATCH /delivery/partner/availability
POST /delivery/partner/claim-next
GET /delivery/partner/my-batch
POST /delivery/batches/{batch_id}/verify-pickup
POST /delivery/batches/{batch_id}/complete

## 8. Admin Dashboard
GET /admin/dashboard
GET /admin/orders
GET /admin/restaurants
GET /admin/users
GET /admin/batches

## 9. Campus Analytics
GET /analytics/popular-items
GET /analytics/peak-slots
GET /analytics/restaurant-performance
GET /analytics/batch-performance

## Authentication Instructions
1. Register or log in using the authentication endpoints.
2. Copy the access_token from the login response.
3. Click Authorize in Swagger.
4. Paste the token.
5. Execute protected endpoints.

## Notes
- Protected endpoints require authentication.
- Role-based permissions apply.
- Request and response formats are available in Swagger.
- Payment processing is simulated for the prototype.
