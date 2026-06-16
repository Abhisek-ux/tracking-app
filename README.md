# LogiTrack

LogiTrack is a real-time delivery dashboard for dispatchers. It uses Next.js App Router, Tailwind CSS, Firebase Firestore realtime listeners, and optional Firebase Email/Password Auth.

## Features

- Responsive shipment dashboard with status filters and tracking ID search.
- Firestore-backed realtime updates through `onSnapshot`.
- Create shipment modal with validation for sender, receiver address, weight, and estimated delivery date.
- Quick shipment status changes that update Firestore immediately.
- Activity log feed for created shipments and status updates.
- Next API routes for Firestore REST writes plus local fallback when Firebase is unreachable.
- Loading skeletons, empty states, failure states, and responsive dense table/card layouts.
- Optional login gate through Firebase Auth.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from the example file:

```bash
cp .env.local.example .env.local
```

3. Fill in your Firebase web app values:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

4. In Firebase, enable Cloud Firestore. Create these collections or let the app create documents on first write:

- `shipments`
- `activityLogs`

For local assessment/demo use, publish the included `firestore.rules` file or create equivalent Firebase Console rules that allow reads plus shipment/log writes. Tighten these rules before using real dispatcher data.

5. Optional auth: enable Email/Password sign-in in Firebase Authentication and set:

```bash
NEXT_PUBLIC_ENABLE_AUTH=true
```

6. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Firestore Shape

`shipments/{id}`

```ts
{
  trackingId: string;
  senderName: string;
  receiverAddress: string;
  weightKg: number;
  estimatedDeliveryDate: string;
  status: "Pending" | "In Transit" | "Delivered" | "Delayed";
  createdAt: Timestamp;
  updatedAt: Timestamp;
  updatedBy: string;
}
```

`activityLogs/{id}`

```ts
{
  shipmentId: string;
  trackingId: string;
  message: string;
  createdAt: Timestamp;
  actor: string;
}
```

## Design Choices

The App Router page stays server-rendered by default and mounts a focused client dashboard for realtime behavior. Firebase is initialized in one module, and Firestore subscriptions are isolated in hooks so listeners clean up reliably on unmount. The UI uses a restrained operations-dashboard style with compact controls, visible status affordances, and mobile cards that avoid squeezing dense tables onto small screens.

Create/update actions go through Next API routes backed by Firestore REST. The dashboard still subscribes with `onSnapshot` for realtime updates, and it also polls the API as a fallback so temporary realtime transport failures do not blank the board. If Firebase cannot be reached at all, the UI persists shipments locally and shows a Firebase warning instead of leaving buttons stuck.
