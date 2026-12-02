# CampusEats

**BICS 3301: Cross Platform Software Development**

CampusEats is a React-based campus food ordering application that connects students with food vendors on campus. Students can browse approved stalls, view menus, add food to a shopping cart, place orders, and track order progress. Vendors can manage their stalls, menus, daily specials, and incoming orders, while administrators can review vendor applications.

**Live application:** [https://campuseats-2410285.web.app](https://campuseats-2410285.web.app)

**Firebase project ID:** `campuseats-2410285`

---

## Table of Contents

- [Project Overview](#project-overview)
- [Objectives](#objectives)
- [User Roles](#user-roles)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Application Routes](#application-routes)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Firebase Configuration](#firebase-configuration)
- [Running the Application](#running-the-application)
- [Testing and Quality Checks](#testing-and-quality-checks)
- [Build and Deployment](#build-and-deployment)
- [Firestore Data Structure](#firestore-data-structure)
- [Security](#security)
- [Important Notes](#important-notes)

---

## Project Overview

CampusEats is designed to make food ordering on campus more convenient for students and easier to manage for food vendors. Instead of relying on manual communication or visiting each stall to check food availability, students can use the application to browse participating vendors and submit orders online.

The application uses Firebase Authentication to manage user accounts and Cloud Firestore to store application data. Firestore real-time listeners allow relevant information, such as menus and order statuses, to update in the interface when the database changes.

The interface is built with React and React Router. The application separates pages, reusable components, context providers, hooks, and Firebase service functions to keep the code organised.

## Objectives

The main objectives of CampusEats are to:

1. Provide students with a central place to discover approved campus food vendors.
2. Allow students to view food menus and add available items to a cart.
3. Support online order placement and order-status tracking.
4. Allow vendors to manage their shop information, menu items, availability, and orders.
5. Provide administrators with a way to review and approve vendor applications.
6. Use Firebase services to support authentication, cloud data storage, and real-time updates.

## User Roles

### Student

A student can:

- Register an account or sign in.
- Sign in using email and password or Google authentication.
- View a vendor's menu and item availability.
- Add items to the cart, change quantities, and remove items.
- Submit an order with the required student and pickup details.
- View personal order history and current order statuses.
- Change the pickup time or cancel an order when the Firestore rules permit it.

### Vendor

A user becomes a vendor after submitting a shop application and receiving administrator approval. An approved vendor can:

- Access the vendor dashboard.
- Set the shop as open or closed.
- Add menu items.
- Change menu-item availability.
- Delete menu items.
- Manage the shop's daily special and its end time.
- View incoming orders for their shop.
- Update an order through the supported order-status sequence.

### Administrator

An administrator can:

- Access the administration page.
- View pending vendor applications.
- Approve vendor applications.

The administrator role is stored in the user's Firestore profile. The application uses role-based route protection, while Firestore Security Rules enforce access at the database level.

---

## Main Features

### 1. User Registration and Authentication

CampusEats uses Firebase Authentication for account management.

Supported authentication functions include:

- Email and password registration.
- Email and password login.
- Google sign-in.
- Logout.
- Authentication-state monitoring.

When a user signs in, the application retrieves or creates the corresponding Firestore user profile. The profile contains the user's application role, which is used to determine access to role-specific pages.

### 2. Vendor Discovery and Menu Browsing

Students can browse vendors whose `approved` field is set to `true`. Selecting a vendor opens its page, where the available menu items are displayed.

Menu information includes details such as:

- Item name.
- Description.
- Price in Malaysian Ringgit (RM).
- Category.
- Image, when provided.
- Availability.

Unavailable items cannot be added to the cart through the menu-item interface.

### 3. Shopping Cart

The cart allows students to collect items from the available menus before checkout.

Students can:

- Add an item.
- Increase or decrease item quantities.
- Remove an item.
- View the cart item count.
- View the calculated cart total.

Cart state is shared through React Context and persisted in browser local storage using the `campuseats-cart` key. This allows the cart to remain available after a page refresh in the same browser.

### 4. Checkout and Order Placement

At checkout, students provide the required order details, including their name, mahallah, and pickup time.

When an order is submitted:

1. The cart items are grouped by vendor.
2. A separate order document is prepared for each vendor represented in the cart.
3. The order documents are written to the top-level `orders` collection in a Firestore batch.
4. Each order stores the student details, vendor details, item names, item prices, quantities, total, initial status, and creation timestamp.
5. After the batch is successfully committed, the cart is cleared and the student is taken to the Orders page.

The order stores a copy of the item names and prices at the time of purchase. This preserves the order details even if a vendor changes a menu item later.

### 5. Real-Time Order Tracking

Students can view their own orders on the Orders page. Vendors can view orders associated with their shop.

The application uses Firestore `onSnapshot` listeners to receive database updates. The supported order-status sequence is:

`Received` → `Preparing` → `Ready` → `Collected`

The vendor can progress an order through the permitted statuses. A student can only change the pickup time or cancel an order while the relevant conditions in the Firestore rules are satisfied.

### 6. Vendor Application and Management

A signed-in user can apply to become a vendor by submitting:

- Shop name.
- Shop location.
- Opening hours.

A new application is saved with `approved: false`. It is not displayed as an approved vendor to students until an administrator approves it.

After approval, the user's profile role is changed to `vendor`, allowing access to the vendor dashboard.

### 7. Vendor Dashboard and Menu Management

The vendor dashboard provides management functions for the approved vendor's shop.

A vendor can:

- Change the shop's open/closed state.
- Add menu items.
- Set menu items as available or unavailable.
- Delete menu items.
- View and manage incoming orders.
- Manage the daily special.

### 8. Daily Special with Countdown

The vendor can configure a daily special with a name, description, price, and end time. The special information is stored in the vendor document in Firestore.

The student-facing interface can display the special and its remaining time. Countdown calculations are handled by helper functions in `src/features.js`:

- `toEndMillis()` converts supported date or timestamp values into milliseconds.
- `getTimeRemaining()` calculates the remaining days, hours, minutes, and seconds.
- `formatCountdown()` formats the remaining time for display and handles expired specials.

The daily-special feature depends on the special data being configured for the vendor. A missing or expired end time should not be treated as an active countdown.

### 9. Administrator Vendor Approval

The Admin page displays vendor applications that are waiting for approval.

When an administrator approves an application, the application updates the vendor document and the vendor owner's user profile in a Firestore batch. This keeps the vendor approval and role update together.

### 10. Protected Pages and Role-Based Access

The application uses route guards:

- `ProtectedRoute` restricts pages to signed-in users.
- `RoleRoute` restricts pages to users with the required role.

These route guards control access through the React interface. Firestore Security Rules provide the actual database-level access control and must be configured correctly.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Building the user interface with reusable components |
| JavaScript (ES Modules) | Application logic |
| Vite | Development server and production build tool |
| React Router | Client-side navigation and route protection |
| Firebase Authentication | User registration and sign-in |
| Cloud Firestore | Cloud database and real-time data updates |
| React Context API | Sharing authentication and cart state |
| Browser Local Storage | Persisting the shopping cart in the browser |
| Vitest | Running automated tests |
| React Testing Library | Testing React components and user interactions |
| ESLint | Checking code quality and common errors |
| Firebase Hosting | Hosting the deployed web application |

---

## Application Routes

| Route | Page | Access |
|---|---|---|
| `/` | Home page and vendor listing | Signed-in user |
| `/login` | Login page | Public |
| `/register` | Registration page | Public |
| `/vendor/:id` | Selected vendor and menu | Signed-in user |
| `/cart` | Shopping cart and checkout | Signed-in user |
| `/orders` | Student's order history | Signed-in user |
| `/become-vendor` | Vendor application | Signed-in user |
| `/dashboard` | Vendor dashboard | Vendor |
| `/admin` | Vendor application approval | Admin |
| `/seed` | Demo-data seeding page | Admin, development mode only |

Unknown routes display the Not Found page.

---

## Project Structure

```text
campuseats-2410285-main/
├── public/
│   └── api/
│       └── vendors.json
├── src/
│   ├── __tests__/
│   │   ├── DailySpecial.test.js
│   │   ├── MenuItemCard.test.jsx
│   │   ├── ProtectedRoute.test.jsx
│   │   └── validation.test.js
│   ├── components/
│   │   ├── CartItem.jsx
│   │   ├── CheckOutForm.jsx
│   │   ├── DailySpecial.jsx
│   │   ├── DailySpecialForm.jsx
│   │   ├── Footer.jsx
│   │   ├── Header.jsx
│   │   ├── Layout.jsx
│   │   ├── MenuItemCard.jsx
│   │   ├── MenuList.jsx
│   │   ├── MenuManager.jsx
│   │   ├── OrderActions.jsx
│   │   ├── OrderStatus.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── RoleRoute.jsx
│   │   ├── Status.jsx
│   │   ├── TodaysSpecials.jsx
│   │   ├── VendorCard.jsx
│   │   └── VendorOrders.jsx
│   ├── context/
│   │   ├── AuthProvider.jsx
│   │   ├── CartProvider.jsx
│   │   ├── auth-context.js
│   │   └── cart-context.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useCart.js
│   │   ├── useLocalStorage.js
│   │   ├── useMyOrders.js
│   │   ├── useSubscription.js
│   │   ├── useVendor.js
│   │   └── useVendors.js
│   ├── pages/
│   │   ├── AdminPage.jsx
│   │   ├── BecomeVendorPage.jsx
│   │   ├── CartPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OrdersPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── SeedPage.jsx
│   │   └── VendorPage.jsx
│   ├── services/
│   │   ├── orders.js
│   │   ├── users.js
│   │   └── vendors.js
│   ├── App.jsx
│   ├── authErrors.js
│   ├── features.js
│   ├── firebase.js
│   ├── index.css
│   ├── main.jsx
│   ├── setupTests.js
│   └── validation.js
├── docs/
├── .firebaserc
├── .gitignore
├── eslint.config.js
├── firebase.json
├── firestore.rules
├── index.html
├── package.json
└── package-lock.json
```

### Important folders and files

- `src/pages/` contains the main application pages.
- `src/components/` contains reusable interface components.
- `src/context/` contains the authentication and cart context providers.
- `src/hooks/` contains reusable React hooks for authentication, cart state, and Firestore subscriptions.
- `src/services/` contains functions that read and write application data in Firebase.
- `src/__tests__/` contains automated tests.
- `src/firebase.js` initialises Firebase Authentication and Cloud Firestore.
- `src/features.js` contains daily-special countdown helper functions.
- `src/validation.js` contains validation logic.
- `firestore.rules` defines database access permissions.
- `public/api/vendors.json` contains the demo vendor and menu data used by the seeding workflow.
- `docs/` contains project documentation and supporting screenshots.

---

## Getting Started

### Prerequisites

Before running the project, install or prepare the following:

- Node.js (a current LTS version is recommended).
- npm, which is included with Node.js.
- A Firebase project with Authentication and Cloud Firestore enabled.
- A code editor such as Visual Studio Code.
- Firebase CLI if you intend to deploy the application.

Check that Node.js and npm are installed:

```bash
node -v
npm -v
```

### 1. Download or clone the project

If using Git:

```bash
git clone <repository-url>
cd campuseats-2410285-main
```

If using the supplied ZIP file, extract it and open a terminal in the extracted project folder.

### 2. Install dependencies

```bash
npm install
```

**Firebase SDK dependency note:** The source code imports `firebase/app`, `firebase/auth`, and `firebase/firestore`, but the supplied `package.json` and lockfile do not currently declare the `firebase` package. If installation or the build reports that the `firebase` module cannot be found, install it with:

```bash
npm install firebase
```

This adds the Firebase SDK to the project's dependencies.

### 3. Configure environment variables

Create a file named `.env` in the project root (the same folder as `package.json`).

Add the Firebase web app configuration values:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

Replace the example values with the configuration from **Firebase Console → Project settings → General → Your apps → SDK setup and configuration**.

The application reads these variables in `src/firebase.js`. Do not commit private environment files or service-account credentials to a public repository. The Firebase web configuration is intended for client applications; database security must be enforced through Firebase Security Rules.

### 4. Configure Firebase services

In the Firebase Console for your project:

1. Enable **Authentication**.
2. Enable the **Email/Password** sign-in provider.
3. Enable the **Google** sign-in provider if Google login is required.
4. Create or enable **Cloud Firestore**.
5. Publish the project's Firestore Security Rules from `firestore.rules`.
6. Confirm that the Firebase project selected for deployment is the intended project.

The application expects user profiles, vendors, menu items, and orders to be stored in the Firestore structure described below.

---

## Running the Application

### Start the development server

```bash
npm run dev
```

Vite will display a local development URL, normally:

```text
http://localhost:5173
```

Open the displayed URL in a browser. Keep the terminal running while using the development server.

### Run the production build locally

```bash
npm run build
```

This creates the optimised production files in the `dist/` directory.

---

## Testing and Quality Checks

The project uses Vitest and React Testing Library for automated tests.

### Run all tests

```bash
npm run test
```

### Run tests once

```bash
npm run test:run
```

The supplied test files cover the following areas:

| Test file | Main purpose |
|---|---|
| `DailySpecial.test.js` | Tests daily-special countdown formatting, including short and expired countdowns |
| `MenuItemCard.test.jsx` | Tests menu item display, add-to-cart interaction, price formatting, and unavailable items |
| `ProtectedRoute.test.jsx` | Tests access for signed-in and unauthenticated users |
| `validation.test.js` | Tests checkout validation, required fields, and pickup-time validation |

### Run ESLint

```bash
npm run lint
```

Before submitting or deploying changes, it is recommended to run the tests, lint check, and production build:

```bash
npm run test:run
npm run lint
npm run build
```

A successful test run does not replace manual testing of Firebase authentication, Firestore permissions, and the complete order workflow.

---

## Build and Deployment

The project is configured for Firebase Hosting. The hosting configuration uses the `dist` directory and rewrites application routes to `index.html`, allowing React Router routes to work when opened directly.

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Sign in

```bash
firebase login
```

### 3. Select the Firebase project

The repository contains a `.firebaserc` file. Check that it points to the correct Firebase project. You can also select the project explicitly:

```bash
firebase use campuseats-2410285
```

### 4. Build the application

```bash
npm run build
```

### 5. Deploy Hosting and Firestore rules

```bash
firebase deploy --only hosting,firestore:rules
```

The deployed application is available at:

[https://campuseats-2410285.web.app](https://campuseats-2410285.web.app)

Deploy again after making changes that need to appear in the live application.

**Deployment configuration note:** The supplied `firebase.json` also refers to a `storage.rules` file, but that file is not present in the supplied project. The command above deliberately deploys Hosting and Firestore rules only. Before deploying Storage rules, add and configure the appropriate `storage.rules` file or remove the Storage configuration if Firebase Storage is not being used.

---

## Firestore Data Structure

The application uses the following main Firestore collections.

### `users/{uid}`

Stores a user's profile and application role.

Typical fields include:

| Field | Description |
|---|---|
| `name` | User's display name |
| `email` | User's email address |
| `role` | Application role, such as `student`, `vendor`, or `admin` |

### `vendors/{vendorId}`

Stores vendor or stall information.

Typical fields include:

| Field | Description |
|---|---|
| `name` | Vendor or stall name |
| `location` | Stall location |
| `openHours` | Operating hours |
| `isOpen` | Whether the stall is currently open |
| `approved` | Whether the vendor has been approved |
| `ownerUid` | UID of the vendor owner |
| `dailySpecial` | Daily-special information, when configured |
| `specialEndsAt` | Daily-special end timestamp, when configured |

### `vendors/{vendorId}/menu/{itemId}`

Stores menu items belonging to a vendor.

Menu documents can contain fields such as:

- `name`
- `description`
- `price`
- `category`
- `photoUrl`
- `popular`
- `available`

The menu is stored as a subcollection under its vendor document.

### `orders/{orderId}`

Stores submitted orders in a top-level collection.

Order documents include fields such as:

| Field | Description |
|---|---|
| `studentUid` | UID of the student who placed the order |
| `studentName` | Student name entered at checkout |
| `mahallah` | Student's mahallah |
| `pickupTime` | Requested pickup time |
| `vendorId` | ID of the vendor receiving the order |
| `vendorName` | Vendor name copied at checkout |
| `vendorOwnerUid` | UID of the vendor owner |
| `items` | Purchased item details, including item ID, name, price, and quantity |
| `total` | Total price for the order |
| `status` | Current order status |
| `createdAt` | Firestore server timestamp |

Orders are stored in a top-level collection so students and vendors can query their respective orders using their UID. Each order also stores a snapshot of item names and prices so historical order details remain meaningful when the menu changes.

---

## Security

CampusEats uses both React route protection and Firestore Security Rules.

### Route protection

- `ProtectedRoute` checks whether a user is signed in before rendering protected pages.
- `RoleRoute` checks whether the signed-in user's role is allowed to access a role-specific page.

### Firestore Security Rules

The `firestore.rules` file contains rules for the `users`, `vendors`, vendor `menu`, and `orders` data.

The rules are designed to enforce conditions such as:

- Users can access their own user profile, subject to the administrator permissions in the rules.
- Students can create their own student profile.
- Public users can read approved vendor information.
- Vendor owners can manage their own menu.
- Students can create orders for themselves.
- Students and vendors can access orders according to their relationship to the order.
- Vendors can update order status only through the permitted status progression.
- Students can change pickup time or cancel an order only while the order is still `Received` and within the time restriction defined in the rules.
- Administrators can perform the administrative operations allowed by the rules.

**Important:** Hiding a page or button in React is not a security boundary. Firestore Security Rules must be deployed and tested because users can attempt database operations outside the visible interface.

---

## Important Notes

1. **Firebase configuration is required.** The application cannot connect to the intended Firebase project until the required `VITE_FIREBASE_*` environment variables are configured.
2. **Install the Firebase SDK if missing.** The supplied source imports Firebase modules, but the supplied package manifest does not list the Firebase dependency. Run `npm install firebase` if it is not already available.
3. **Use the correct Firebase project.** Check `.firebaserc` before deploying.
4. **Protect user and database data.** Do not publish service-account keys or other server credentials. Keep Firestore Security Rules enabled.
5. **Demo data is not automatically guaranteed.** The project includes `public/api/vendors.json` and a development-only seed page. Seed data only when required and only in the intended Firebase project.
6. **The cart uses browser local storage.** Cart contents are stored in the current browser and are not a cloud-synchronised cart.
7. **The application is a React web application.** The supplied project files do not establish that Progressive Web App installation or offline order synchronisation has been configured.
8. **Storage deployment needs attention.** The supplied Firebase configuration references `storage.rules`, but that file is absent from the supplied project. Configure it before deploying Storage rules.
