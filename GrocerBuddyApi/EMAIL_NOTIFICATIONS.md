Email notifications (GrocerBuddyApi)

Overview
- Outbound emails are sent via Resend through IEmailService (ResendEmailService).
- Required env vars: RESEND_API_KEY, RESEND_FROM.
- Optional env vars: APP_BASE_URL (registration login link), BUDDYTRIP_BASE_URL (buddy trip links).

Manual test endpoint
- POST /api/email/send
- Payload (SendEmailRequest): to, subject, html
- If subject or html is missing, defaults to "Hello" and "<strong>it works</strong>".

Registration confirmed email
- Trigger: UserController.Create after user is created successfully.
- Recipient: new user Email.
- Template: Notifications/Users/RegistrationEmailTemplates.cs
- Content includes: user full name, user role, login link (APP_BASE_URL + /login).

Order accepted email
- Trigger: OrderController.PostPendingOrdersAccept when an order status changes Pending -> Accepted.
- Recipient(s): requester Email and supplier Email.
- Templates: Notifications/Orders/OrderAcceptedEmailTemplates.cs
- Receiver content:
  - Supplier name.
  - Trip date/time (TripStartDate).
  - Trip location label (Town + Supermarket).
  - Item list for the accepted order (name, quantity, category, description).
- Supplier content:
  - Trip date/time (TripStartDate).
  - Trip location label (Town + Supermarket).
  - List of all accepted orders for the trip, each with:
    - Requester name.
    - Requester address (AddressLine1, AddressLine2, City, Province, PostalCode).
    - Items (name, quantity, category, description).

Order canceled email
- Trigger (requester): OrderController.DeleteOrder when a requester cancels their order before the trip cutoff.
- Trigger (supplier): OrderController.CancelOrderBySupplier when a supplier cancels an accepted order before the trip cutoff.
- Recipients: requester Email and supplier Email.
- Templates: Notifications/Orders/OrderCanceledEmailTemplates.cs
- Content varies by who canceled:
  - Canceler gets a warning that repeated cancellations may disable the account.
  - Other party is told their buddy canceled and receives an apology.
  - Includes trip date/time, trip label, requester address (supplier copy), and item list.

Buddy trip progress email
- Trigger: BuddyTripNotificationService.NotifyProgressChangedAsync when a buddy trip progress changes.
- Recipients: requester Email and supplier Email.
- Templates: Notifications/BuddyTrips/BuddyTripEmailTemplates.cs
- Content includes: buddy names, town, progress status, link to buddy trip details (BUDDYTRIP_BASE_URL).
