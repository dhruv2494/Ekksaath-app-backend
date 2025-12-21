# Socket.io Client Integration Guide

**Ekksaath Food Module - Real-Time Features**

This guide provides complete documentation for integrating Socket.io real-time features into your frontend application (Web, iOS, Android).

---

## Table of Contents

1. [Overview](#overview)
2. [Connection Setup](#connection-setup)
3. [Authentication](#authentication)
4. [Events Reference](#events-reference)
5. [Usage Examples](#usage-examples)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)

---

## Overview

The Ekksaath Socket.io server provides real-time communication for:
- **Order Status Updates** - Live order tracking
- **Delivery Partner Location** - Real-time GPS tracking
- **Payment Notifications** - Instant payment confirmations
- **Restaurant Updates** - Live kitchen status
- **Chat/Messaging** - Order-related communication

**Server URL:** `ws://localhost:3000` (development)

---

## Connection Setup

### Web (JavaScript/TypeScript)

```bash
npm install socket.io-client
```

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token-here'
  },
  autoConnect: false
});

// Connect when user logs in
socket.connect();

// Handle connection events
socket.on('connect', () => {
  console.log('Connected to server:', socket.id);
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error.message);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
```

### React Native / Expo

```bash
npm install socket.io-client
```

```javascript
import io from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Get token from AsyncStorage
const token = await AsyncStorage.getItem('authToken');

const socket = io('http://your-server-url:3000', {
  auth: { token },
  transports: ['websocket'],
  autoConnect: false
});

socket.connect();
```

### Flutter (Dart)

```yaml
dependencies:
  socket_io_client: ^2.0.0
```

```dart
import 'package:socket_io_client/socket_io_client.dart' as IO;

IO.Socket socket = IO.io('http://localhost:3000', <String, dynamic>{
  'auth': {'token': 'your-jwt-token'},
  'transports': ['websocket'],
  'autoConnect': false,
});

socket.connect();

socket.onConnect((_) {
  print('Connected: ${socket.id}');
});

socket.onConnectError((data) {
  print('Connection Error: $data');
});

socket.onDisconnect((_) {
  print('Disconnected');
});
```

---

## Authentication

All Socket.io connections require a valid JWT token.

### Sending Token

**Option 1: auth object (Recommended)**
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

**Option 2: extraHeaders**
```javascript
const socket = io('http://localhost:3000', {
  extraHeaders: {
    Authorization: 'Bearer your-jwt-token'
  }
});
```

### Role-Based Access

The server identifies user roles from the JWT token:
- `customer` - Regular app users
- `restaurant` / `vendor` - Restaurant owners
- `delivery_partner` - Delivery personnel
- `admin` - Platform administrators

---

## Events Reference

### Client → Server (Emit)

#### 1. Track Order
**Event:** `track:order`
**Description:** Request current order status and location
**Emit:**
```javascript
socket.emit('track:order', {
  order_id: 'order_abc123'
});
```

**Response:** `order:status` event

---

#### 2. Join Order Room
**Event:** `order:join`
**Description:** Join a specific order's notification room
**Emit:**
```javascript
socket.emit('order:join', {
  order_id: 'order_abc123'
});
```

You'll receive all updates for this order after joining.

---

#### 3. Leave Order Room
**Event:** `order:leave`
**Description:** Stop receiving updates for an order
**Emit:**
```javascript
socket.emit('order:leave', {
  order_id: 'order_abc123'
});
```

---

#### 4. Update Location (Delivery Partners Only)
**Event:** `location:update`
**Description:** Send current GPS location
**Emit:**
```javascript
socket.emit('location:update', {
  latitude: 28.6139,
  longitude: 77.2090,
  order_id: 'order_abc123' // optional, but recommended
});
```

Customers tracking this order will receive `delivery:location` event.

---

#### 5. Update Partner Status (Delivery Partners Only)
**Event:** `partner:status`
**Description:** Update online/offline/busy status
**Emit:**
```javascript
socket.emit('partner:status', {
  status: 'online' // 'online', 'offline', or 'busy'
});
```

---

#### 6. Accept Order (Restaurants Only)
**Event:** `restaurant:accept_order`
**Description:** Restaurant confirms order
**Emit:**
```javascript
socket.emit('restaurant:accept_order', {
  order_id: 'order_abc123',
  estimated_preparation_time: 30 // minutes
});
```

---

#### 7. Mark Order Ready (Restaurants Only)
**Event:** `restaurant:ready`
**Description:** Food is ready for pickup
**Emit:**
```javascript
socket.emit('restaurant:ready', {
  order_id: 'order_abc123'
});
```

---

#### 8. Send Message
**Event:** `message:send`
**Description:** Send chat message
**Emit:**
```javascript
socket.emit('message:send', {
  order_id: 'order_abc123',
  message: 'Where is the delivery location?',
  recipient_type: 'customer' // 'customer', 'restaurant', 'delivery_partner'
});
```

---

### Server → Client (Listen)

#### 1. Order Status Update
**Event:** `order:status`
**Description:** Initial order status when tracking
**Listen:**
```javascript
socket.on('order:status', (data) => {
  console.log('Order Status:', data);
  /*
  {
    order_id: 'order_abc123',
    order_status: 'out_for_delivery',
    payment_status: 'paid',
    estimated_delivery_time: '2025-12-20T15:30:00Z',
    delivery_partner: {
      partner_id: 'partner_xyz',
      name: 'John Doe',
      phone: '+919876543210',
      vehicle_number: 'DL1CAB1234',
      current_latitude: 28.6139,
      current_longitude: 77.2090
    },
    restaurant: {
      restaurant_id: 'rest_123',
      name: 'Pizza Palace',
      phone: '+919876543210'
    }
  }
  */
});
```

---

#### 2. Order Status Changed
**Event:** `order:status_changed`
**Description:** Real-time status updates
**Listen:**
```javascript
socket.on('order:status_changed', (data) => {
  console.log('Status Changed:', data);
  /*
  {
    order_id: 'order_abc123',
    status: 'confirmed',
    message: 'Restaurant confirmed your order',
    timestamp: '2025-12-20T14:30:00Z'
  }
  */

  // Update UI based on status
  switch(data.status) {
    case 'pending':
      showNotification('Order placed!');
      break;
    case 'confirmed':
      showNotification(data.message);
      break;
    case 'preparing':
      showNotification('Your food is being prepared');
      break;
    case 'ready':
      showNotification('Order ready for pickup!');
      break;
    case 'out_for_delivery':
      showNotification('Delivery partner is on the way!');
      startLocationTracking();
      break;
    case 'delivered':
      showNotification('Order delivered! Enjoy your meal 🎉');
      break;
    case 'cancelled':
      showNotification('Order cancelled');
      break;
  }
});
```

---

#### 3. Delivery Partner Location
**Event:** `delivery:location`
**Description:** Real-time GPS updates
**Listen:**
```javascript
socket.on('delivery:location', (data) => {
  console.log('Partner Location:', data);
  /*
  {
    order_id: 'order_abc123',
    latitude: 28.6139,
    longitude: 77.2090,
    timestamp: '2025-12-20T14:45:00Z'
  }
  */

  // Update map marker
  updateDeliveryPartnerMarker(data.latitude, data.longitude);
});
```

---

#### 4. New Order (Restaurants Only)
**Event:** `order:new`
**Description:** New order notification for restaurant
**Listen:**
```javascript
socket.on('order:new', (data) => {
  console.log('New Order Received:', data);
  /*
  {
    order_id: 'order_abc123',
    total_amount: 450.50,
    items_count: 3
  }
  */

  playNotificationSound();
  showNewOrderAlert(data);
});
```

---

#### 5. Order Paid (Restaurants Only)
**Event:** `order:paid`
**Description:** Payment confirmation for restaurant
**Listen:**
```javascript
socket.on('order:paid', (data) => {
  console.log('Order Paid:', data);
  /*
  {
    order_id: 'order_abc123',
    payment_method: 'wallet',
    message: 'New paid order received (Wallet payment)'
  }
  */
});
```

---

#### 6. Order Assigned (Delivery Partners Only)
**Event:** `order:assigned`
**Description:** New delivery assignment
**Listen:**
```javascript
socket.on('order:assigned', (data) => {
  console.log('New Delivery:', data);
  /*
  {
    order_id: 'order_abc123',
    message: 'New order assigned to you'
  }
  */

  playNotificationSound();
  showDeliveryAssignment(data.order_id);
});
```

---

#### 7. Message Received
**Event:** `message:received`
**Description:** Chat message
**Listen:**
```javascript
socket.on('message:received', (data) => {
  console.log('New Message:', data);
  /*
  {
    order_id: 'order_abc123',
    from: 'user_xyz',
    from_role: 'customer',
    message: 'Please ring the doorbell',
    timestamp: '2025-12-20T14:50:00Z'
  }
  */

  addMessageToChat(data);
});
```

---

#### 8. Error
**Event:** `error`
**Description:** Error notifications
**Listen:**
```javascript
socket.on('error', (data) => {
  console.error('Socket Error:', data.message);
  showErrorMessage(data.message);
});
```

---

## Usage Examples

### Complete Order Tracking (Customer App)

```javascript
import { io } from 'socket.io-client';
import { useState, useEffect } from 'react';

function OrderTrackingScreen({ orderId, authToken }) {
  const [orderStatus, setOrderStatus] = useState(null);
  const [deliveryLocation, setDeliveryLocation] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:3000', {
      auth: { token: authToken },
      autoConnect: false
    });

    // Connect
    newSocket.connect();

    // Connection handlers
    newSocket.on('connect', () => {
      console.log('Connected!');

      // Join order room and start tracking
      newSocket.emit('order:join', { order_id: orderId });
      newSocket.emit('track:order', { order_id: orderId });
    });

    // Listen for order status
    newSocket.on('order:status', (data) => {
      setOrderStatus(data);
    });

    // Listen for status changes
    newSocket.on('order:status_changed', (data) => {
      setOrderStatus(prev => ({ ...prev, ...data }));
      showNotification(data.message);
    });

    // Listen for delivery location updates
    newSocket.on('delivery:location', (data) => {
      setDeliveryLocation({
        latitude: data.latitude,
        longitude: data.longitude
      });
    });

    // Error handling
    newSocket.on('error', (data) => {
      console.error('Error:', data.message);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      if (newSocket) {
        newSocket.emit('order:leave', { order_id: orderId });
        newSocket.disconnect();
      }
    };
  }, [orderId, authToken]);

  return (
    <div>
      <h2>Order Status: {orderStatus?.order_status}</h2>
      <p>{orderStatus?.message}</p>

      {deliveryLocation && (
        <Map
          center={deliveryLocation}
          marker={deliveryLocation}
        />
      )}
    </div>
  );
}
```

---

### Delivery Partner Location Tracking

```javascript
function DeliveryPartnerApp({ authToken, currentOrder }) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io('http://localhost:3000', {
      auth: { token: authToken }
    });

    newSocket.connect();

    // Update status to online
    newSocket.on('connect', () => {
      newSocket.emit('partner:status', { status: 'online' });
    });

    // Listen for new assignments
    newSocket.on('order:assigned', (data) => {
      playNotificationSound();
      showNewOrderAlert(data.order_id);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.emit('partner:status', { status: 'offline' });
        newSocket.disconnect();
      }
    };
  }, [authToken]);

  // Send location updates every 5 seconds
  useEffect(() => {
    if (!socket || !currentOrder) return;

    const locationInterval = setInterval(() => {
      navigator.geolocation.getCurrentPosition((position) => {
        socket.emit('location:update', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          order_id: currentOrder.order_id
        });
      });
    }, 5000); // Every 5 seconds

    return () => clearInterval(locationInterval);
  }, [socket, currentOrder]);

  return <div>Delivery Partner Dashboard</div>;
}
```

---

### Restaurant Dashboard

```javascript
function RestaurantDashboard({ restaurantId, authToken }) {
  const [socket, setSocket] = useState(null);
  const [newOrders, setNewOrders] = useState([]);

  useEffect(() => {
    const newSocket = io('http://localhost:3000', {
      auth: { token: authToken }
    });

    newSocket.connect();

    // Listen for new orders
    newSocket.on('order:new', (data) => {
      playNotificationSound();
      setNewOrders(prev => [...prev, data]);
    });

    // Listen for payment confirmations
    newSocket.on('order:paid', (data) => {
      console.log('Order paid:', data);
    });

    setSocket(newSocket);

    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, [authToken]);

  const acceptOrder = (orderId) => {
    socket.emit('restaurant:accept_order', {
      order_id: orderId,
      estimated_preparation_time: 30
    });
  };

  const markReady = (orderId) => {
    socket.emit('restaurant:ready', {
      order_id: orderId
    });
  };

  return (
    <div>
      {newOrders.map(order => (
        <div key={order.order_id}>
          <h3>Order #{order.order_id}</h3>
          <p>Amount: ₹{order.total_amount}</p>
          <button onClick={() => acceptOrder(order.order_id)}>
            Accept Order
          </button>
          <button onClick={() => markReady(order.order_id)}>
            Mark Ready
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

## Best Practices

### 1. Connection Management

```javascript
// ✅ Good - Single connection instance
const socket = io(SERVER_URL, { auth: { token } });

// ❌ Bad - Multiple connections
function Component1() {
  const socket = io(SERVER_URL); // Creates new connection
}
function Component2() {
  const socket = io(SERVER_URL); // Creates another connection
}

// ✅ Good - Use Context/Redux to share socket instance
const SocketContext = createContext();

function SocketProvider({ children }) {
  const [socket] = useState(() => io(SERVER_URL));
  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}
```

### 2. Clean Up Event Listeners

```javascript
useEffect(() => {
  const handleStatusChange = (data) => {
    console.log('Status:', data);
  };

  socket.on('order:status_changed', handleStatusChange);

  // ✅ Clean up listener on unmount
  return () => {
    socket.off('order:status_changed', handleStatusChange);
  };
}, [socket]);
```

### 3. Reconnection Handling

```javascript
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') {
    // Server forcefully disconnected - manual reconnect
    socket.connect();
  }
  // Otherwise, socket.io will auto-reconnect
});

socket.on('reconnect', (attemptNumber) => {
  console.log('Reconnected after', attemptNumber, 'attempts');

  // Re-join order rooms
  socket.emit('order:join', { order_id: currentOrderId });
});
```

### 4. Battery Optimization (Mobile Apps)

```javascript
// Reduce location update frequency when app is in background
let updateInterval = 5000; // 5 seconds when active

AppState.addEventListener('change', (state) => {
  if (state === 'background') {
    updateInterval = 30000; // 30 seconds in background
  } else {
    updateInterval = 5000; // 5 seconds when active
  }
});
```

---

## Troubleshooting

### Connection Fails

**Issue:** `connect_error` event fired

**Solutions:**
```javascript
socket.on('connect_error', (error) => {
  console.error('Error:', error.message);

  // Common causes:
  // 1. Invalid token - Get fresh token and reconnect
  // 2. Server down - Check server status
  // 3. Network issue - Check internet connection
});
```

### Not Receiving Events

**Check:**
1. Did you join the order room?
   ```javascript
   socket.emit('order:join', { order_id: 'order_123' });
   ```

2. Are you listening to the right event?
   ```javascript
   socket.on('order:status_changed', callback); // ✅
   socket.on('order:status_change', callback);  // ❌ Wrong event name
   ```

3. Is the socket connected?
   ```javascript
   console.log('Connected:', socket.connected);
   ```

### Location Not Updating

**For Delivery Partners:**
```javascript
// Ensure you're sending order_id
socket.emit('location:update', {
  latitude: lat,
  longitude: lng,
  order_id: currentOrderId // ⚠️ Required for customers to see updates
});
```

---

## Event Flow Diagram

```
Customer Places Order
        ↓
[order:new] → Restaurant
        ↓
Restaurant Accepts
        ↓
[order:status_changed: 'confirmed'] → Customer
        ↓
Restaurant Prepares Food
        ↓
[order:status_changed: 'preparing'] → Customer
        ↓
Food Ready
        ↓
[order:status_changed: 'ready'] → Customer + Delivery Partner
        ↓
Partner Picks Up Order
        ↓
[order:status_changed: 'out_for_delivery'] → Customer
[delivery:location] → Customer (every 5s)
        ↓
Delivered
        ↓
[order:status_changed: 'delivered'] → Customer
```

---

## Support

For issues or questions:
- Check server logs
- Verify JWT token is valid
- Ensure correct event names
- Check Socket.io documentation: https://socket.io/docs/

---

**End of Socket.io Client Guide**
