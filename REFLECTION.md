# Reflection

## Week 5

### 1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
In imperative UI development using plain JavaScript, we have to manually tell the browser what to do step by step. For example, we need to find HTML elements using `document.getElementById()`, change their styles, or add and remove elements whenever something changes.

In declarative UI development using React, we describe how the UI should look based on the current state using JSX. React then handles updating the DOM automatically whenever the state changes. This makes the code easier to manage because we do not have to manually update every element ourselves.

### 2. Why must a component name start with a capital letter?
In React, component names must start with a capital letter so that JSX can recognise them as custom React components instead of normal HTML elements. For example, lowercase names like `<button>` and `<div>` are treated as built-in HTML elements, while names like `<Welcome />` and `<VendorCard />` are treated as React components. This helps React identify which component function it needs to render.

### 3. What does a fragment `<>...</>` do, and why not just use a `<div>`?
A React Fragment allows us to group multiple JSX elements together without adding an extra element to the actual DOM. We can use `<>...</>` when we need to return multiple elements from a component.

Instead of using a `<div>` just to wrap everything, a Fragment keeps the DOM cleaner. It also helps avoid unnecessary elements that might affect CSS layouts such as Flexbox or Grid.

### 4. Name one benefit of splitting the UI into small components.
One benefit is that it makes the code easier to reuse and maintain. Instead of writing everything in one large component, we can split the UI into smaller components that each handle a specific task. This also makes it easier to find errors, test individual components, and make changes without affecting the entire application.

---

## Week 6

### 1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.
When I click **Place order** on `CartPage`, the form first calls `handlePlaceOrder(details)` from `src/pages/CartPage.jsx`. This function then calls and waits for `placeOrders(user, cart, details)` in `src/services/orders.js`.

Inside `placeOrders`, the cart items are grouped according to their `vendorId` using a `Map`. After that, Firestore `writeBatch(db)` is used to create a new order document for each vendor in the top-level `orders` collection. Each order stores information such as the order status (`'Received'`) and the creation time using `serverTimestamp()`.

Once `await batch.commit()` finishes successfully, `CartPage` calls `clearCart()` to empty the cart and then uses `navigate('/orders')` to take the user to the Orders page.

On `OrdersPage`, the `useMyOrders()` hook calls `subscribeToMyOrders(user.uid, ...)` from `src/services/orders.js`. This function uses Firestore's `onSnapshot` listener to listen for changes in the orders collection. It filters the orders using `where('studentUid', '==', uid)` so that the student only sees their own orders.

Whenever a new order is added or an existing order changes, Firestore automatically triggers the `onSnapshot` callback. The callback then calls `onData(orders)`, which updates the React state through `setOrders(data)` inside the hook.

I do not need to call `setOrders` manually after placing, updating, or cancelling an order because Firestore handles the updates through its real-time listener. This means the Orders page automatically displays the latest data from the database without me having to refresh it manually.

### 2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?
I decided to make `orders` a top-level collection because it makes it easier for both students and vendors to retrieve their orders. For example, students can query orders using `studentUid`, while vendors can query them using `vendorId`. This avoids having to use more complicated collection-group queries.

Each order also stores a copy of `vendorName`, the item's `name`, and its `price` instead of only storing their IDs. I did this because I want the order history to keep the original information from the time the order was placed.

For example, if a vendor changes a food item's name or increases its price later, the old order should still show the original name and price that the student paid. Even if the menu item gets deleted, the order history can still display the information correctly.

Another benefit is that the application does not need to fetch the vendor and menu documents separately every time the Orders page loads. This helps reduce extra Firestore reads and makes displaying order history simpler.

### 3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.
For my personal feature, which is **Feature 5: Daily Special with Countdown**, the data is stored in Firestore under the document path `vendors/2410285-nasinova`.

Inside this document, the information is stored in the `dailySpecial` map field. The two important fields are `dailySpecial.special`, which is a boolean value set to `true`, and `dailySpecial.specialEndsAt`, which stores the ending time as a Firestore `Timestamp`.

In `src/services/vendors.js`, the `subscribeToVendor` and `subscribeToVendors` functions use `onSnapshot` to listen for changes to the vendor data. In `src/components/DailySpecial.jsx`, I read the ending time using the following code:

```javascript
const rawEndsAt = endsAt ?? special?.specialEndsAt;
const endMillis =
    rawEndsAt?.toMillis?.() ??
    (rawEndsAt ? new Date(rawEndsAt).getTime() : null);
```

This code gets the ending time from either `endsAt` or `special.specialEndsAt`. It then converts the value into milliseconds so that the countdown can calculate how much time is remaining.

---

## Week 7

### 1. One rule explained (`orders` update & delete)
The following code is from the `orders` section of my Firestore security rules:

```javascript
allow update: if signedIn()
  && resource.data.vendorOwnerUid == request.auth.uid
  && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status']);

allow update: if signedIn()
  && resource.data.studentUid == request.auth.uid
  && resource.data.status == 'Received'
  && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['pickupTime']);

allow delete: if signedIn()
  && resource.data.studentUid == request.auth.uid
  && resource.data.status == 'Received';
```

In the `orders` section of my Firestore security rules, there are different conditions for vendors and students.

The first `allow update` rule is for vendors. It checks whether the user is signed in and whether their UID matches the `vendorOwnerUid` stored in the order. The `affectedKeys().hasOnly(['status'])` condition makes sure that the vendor can only update the order's status. This prevents them from changing other important information such as the item prices or order details.

The second `allow update` rule is for students. It allows the student who placed the order to change the `pickupTime`, but only when the order status is still `'Received'`. The `affectedKeys().hasOnly(['pickupTime'])` condition ensures that they cannot change other fields.

The `allow delete` rule works in a similar way. It allows students to cancel their own orders, but only while the status is still `'Received'`.

This means that students cannot change or cancel an order once the vendor has started preparing it. These rules help protect the order information and prevent users from making changes that they are not allowed to make.

### 2. Who can read and write each collection?
| Collection | Who can read | Who can write |
|---|---|---|
| `users/{uid}` | The matching user (`isUser(uid)`) or an `admin`. | **Create:** The user themselves (`isUser(uid)`) only with `role == 'student'`. **Update:** An `admin`, or the user themselves as long as `role` does not change. **Delete:** `admin` only. |
| `vendors/{vendorId}` | Anyone (even signed-out users) if `approved == true`, plus an `admin` or the stall's owner (`ownerUid == request.auth.uid`). | **Create:** An `admin`, or any signed-in user applying with `ownerUid == request.auth.uid` and `approved == false`. **Update:** An `admin`, or the stall owner without changing `approved` or `ownerUid` (with `specialEndsAt` validated as `null` or a `timestamp`). **Delete:** `admin` only. |
| `vendors/{vendorId}/menu/{itemId}` | Anyone (`allow read: if true`). | An `admin`, or the signed-in owner of that parent vendor stall (`vendorOwner(vendorId) == request.auth.uid`). |
| `orders/{orderId}` | Signed-in users who are either the ordering student (`studentUid`), the stall owner (`vendorOwnerUid`), or an `admin`. | **Create:** A signed-in student creating their own order (`studentUid == request.auth.uid`) with `status == 'Received'` and matching `vendorOwnerUid`. **Update:** The stall owner (changing `status` only) or the ordering student (changing `pickupTime` only while `status == 'Received'`). **Delete:** The ordering student while `status == 'Received'`. |

### 3. Why hiding buttons in React is not enough
Hiding buttons or pages in React is not enough to protect the application because React runs on the user's browser, which means users can still inspect or interact with the application code.

For example, even if a student cannot see the vendor buttons because of `RoleRoute` or conditional rendering in the `Header`, they could still try to access the Firestore database directly using the Firebase SDK or REST API.

This is why Firestore security rules are important. The rules in `firestore.rules` are checked by Google's Firestore backend whenever someone tries to read or write data. For example, when a student tries to update a menu item, Firestore checks whether their UID matches the vendor owner's UID through `vendorOwner(vendorId) == request.auth.uid`.

If the conditions are not satisfied, Firestore will reject the request with a permission-denied error. From this, I learned that React is mainly responsible for controlling what users can see, while Firestore security rules are responsible for protecting the actual database.

---

## Week 8

### 1. Tests
1. **`validateCheckout` (`src/__tests__/validation.test.js`):** I tested whether a valid checkout form returns no errors, whether missing fields are detected, and whether pickup times outside the operating hours (`08:00`–`22:00`), such as `23:15`, show a validation message. This helps make sure users cannot submit incomplete orders or choose pickup times when the campus vendors are closed.

2. **`MenuItemCard` (`src/__tests__/MenuItemCard.test.js`):** I tested whether the menu item name and price are displayed correctly with two decimal places in RM. I also checked whether clicking the "Add to cart" button calls `onAdd` with the correct item object and whether sold-out items (`available: false`) disable the button. These tests help prevent problems with incorrect price displays or users adding unavailable items.

3. **`formatCountdown` (`src/__tests__/DailySpecial.test.js`):** I used `vi.useFakeTimers()` to test different countdown situations, including `2 h 5 min`, less than one minute remaining, and specials that have already ended. For expired specials, the function should display `"This daily special has ended."`. This helps make sure the countdown calculations are correct and do not show negative or incorrect remaining times.

4. **`ProtectedRoute` (`src/__tests__/ProtectedRoute.test.jsx`):** I tested whether users who are not signed in get redirected when trying to access protected pages, while signed-in users can access the correct content. This helps prevent unauthenticated users from accessing pages such as checkout and order history.

### 2. Deployment
To deploy CampusEats using Firebase Hosting, I first checked that I was logged into Firebase using `firebase login`. Then, I configured Firebase Hosting using `firebase init hosting`, where I selected `dist` as the public directory and enabled single-page application rewrites.

I also checked that my `firebase.json` file contained the hosting rewrite rule and `"firestore": { "rules": "firestore.rules" }`. After that, I added `"deploy": "npm run build && firebase deploy"` into the scripts section of my `package.json`.

Finally, I ran `npm run deploy` to build the production version of the Vite application and deploy it to Firebase Hosting at [https://web.app](https://web.app).

One issue I faced was that I had to deploy the application again after making changes to the features and performance during Week 8. I also had to make sure that directly opening routes such as `/orders` would not result in a 404 error.

I solved this by configuring the rewrite rule in `firebase.json` to redirect all routes (`**`) to `/index.html`. After building the updated application and running `npm run deploy` again, the problem was resolved.

### 3. One thing I would change
If I could go back and change something from Weeks 5–8, I would organise my code better from the beginning by separating the business logic from the React components.

For example, I would move functions such as countdown calculations and form validation into separate helper files like `src/features.js` and `src/validation.js` instead of writing most of the logic directly inside components.

I realised that keeping too much logic inside components like `DailySpecial.jsx` made testing more difficult. At first, I needed to mock authentication and router contexts just to test the countdown formatting.

By separating these functions earlier, I could test them more easily using fake timers without needing to render the entire component. It would also make the components cleaner because they could focus more on displaying the UI instead of handling too many things at once.

Overall, I learned that planning the code structure properly from the beginning can save time later and make the application easier to maintain and improve.