# Kien truc he thong LAN IDS

## Tong quan

He thong LAN IDS (Intrusion Detection System) la giai phap giam sat va phat hien truy cap trai phep trong mang LAN. He thong su dung kien truc 3 tang:

1. **Network Collector** - Thu thap thong tin thiet bi
2. **Backend API** - Xu ly logic va luu tru du lieu
3. **Frontend Dashboard** - Giao dien quan tri

## So do kien truc

```
┌─────────────────────────────────────────────────────────────┐
│                        LAN Network                          │
│                    (192.168.1.0/24)                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ ARP/Nmap Scan
                     │
┌────────────────────▼────────────────────────────────────────┐
│              Network Collector (Python)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ ARP Scanner  │  │ Nmap Scanner │  │  API Client  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTP POST /api/devices/scan
                     │
┌────────────────────▼────────────────────────────────────────┐
│                Backend API (NodeJS + TypeScript)            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                   REST API Layer                      │  │
│  │  /devices  /events  /whitelist  /pending             │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │              Business Logic Layer                     │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │  │
│  │  │DeviceService │  │ EventService │  │AlertService│ │  │
│  │  └──────────────┘  └──────────────┘  └────────────┘ │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │                 Data Layer (Mongoose)                 │  │
│  │  ┌────────┐  ┌────────┐  ┌─────────┐  ┌─────────┐  │  │
│  │  │ Device │  │ Event  │  │Whitelist│  │  Alert  │  │  │
│  │  └────────┘  └────────┘  └─────────┘  └─────────┘  │  │
│  └────────────────────┬─────────────────────────────────┘  │
└───────────────────────┼─────────────────────────────────────┘
                        │
                        │ MongoDB Connection
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                    MongoDB Database                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Collections: devices, events, whitelists, alerts    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                        │
                        │ HTTP GET/POST
                        │
┌───────────────────────▼─────────────────────────────────────┐
│            Frontend (React + Vite + TypeScript)             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    Pages Layer                        │  │
│  │  Dashboard  Devices  Pending  Events  Whitelist      │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │              Components Layer                         │  │
│  │  Layout  DeviceTable  EventList  ApprovalCard        │  │
│  └────────────────────┬─────────────────────────────────┘  │
│                       │                                     │
│  ┌────────────────────▼─────────────────────────────────┐  │
│  │               Services Layer                          │  │
│  │  API Client (Axios)  React Query  Socket.io          │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                        │
                        │ Alert Notifications
                        │
┌───────────────────────▼─────────────────────────────────────┐
│                  Alert Channels                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Email     │  │   Telegram   │  │ Web Notif.   │     │
│  │   (SMTP)     │  │   Bot API    │  │ (Socket.io)  │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

## Luong du lieu (Data Flow)

### 1. Qua trinh phat hien thiet bi

```
1. Network Collector quet mang (ARP/Nmap)
   ↓
2. Thu thap thong tin: IP, MAC, Hostname, Vendor
   ↓
3. Gui du lieu len Backend API (POST /api/devices/scan)
   ↓
4. Backend kiem tra Whitelist
   ├─ Co trong whitelist → Status = APPROVED
   └─ Khong co → Status = PENDING
   ↓
5. Luu vao MongoDB (Device + Event)
   ↓
6. Neu PENDING → Gui canh bao (Email/Telegram)
   ↓
7. Frontend hien thi realtime (Socket.io)
```

### 2. Workflow phe duyet

```
1. Admin xem danh sach PENDING tren Dashboard
   ↓
2. Admin nhan "Phe duyet" hoac "Tu choi"
   ↓
3. Frontend gui request: POST /api/devices/approve/:id
   ↓
4. Backend cap nhat Device.status
   ├─ APPROVED → Them vao Whitelist
   └─ REJECTED → Ghi log
   ↓
5. Tao Event (DEVICE_APPROVED / DEVICE_REJECTED)
   ↓
6. Cap nhat Dashboard realtime
```

## Cac thanh phan chinh

### 1. Network Collector (Python)

**Chuc nang:**
- Quet mang LAN dinh ky
- Thu thap thong tin thiet bi
- Gui du lieu len Backend

**Cong nghe:**
- `scapy` - ARP scanning
- `python-nmap` - Nmap integration
- `requests` - HTTP client

**File quan trong:**
- `scanner.py` - Main entry point
- `arp_scanner.py` - ARP scan logic
- `nmap_scanner.py` - Nmap scan logic
- `api_client.py` - Backend communication

### 2. Backend API (NodeJS + TypeScript)

**Chuc nang:**
- REST API endpoints
- Business logic
- Database operations
- Alert management

**Cong nghe:**
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `socket.io` - Realtime communication
- `nodemailer` - Email alerts
- `node-telegram-bot-api` - Telegram alerts

**Cau truc:**
```
backend/src/
├── config/          # Cau hinh (DB, Logger)
├── models/          # MongoDB schemas
├── controllers/     # Request handlers
├── services/        # Business logic
├── routes/          # API routes
├── middleware/      # Express middleware
└── types/           # TypeScript types
```

### 3. Frontend (React + Vite + TypeScript)

**Chuc nang:**
- Dashboard hien thi tong quan
- Quan ly thiet bi
- Phe duyet/tu choi thiet bi
- Xem lich su su kien
- Quan ly whitelist

**Cong nghe:**
- `react` - UI framework
- `react-router-dom` - Routing
- `@tanstack/react-query` - Data fetching
- `axios` - HTTP client
- `tailwindcss` - Styling
- `lucide-react` - Icons

**Cau truc:**
```
frontend/src/
├── components/      # UI components
├── pages/           # Page components
├── lib/             # Utilities (API, utils)
├── types/           # TypeScript types
└── hooks/           # Custom React hooks
```

## Database Schema

### Device Collection
```javascript
{
  _id: ObjectId,
  ipAddress: String,
  macAddress: String (unique),
  hostname: String,
  vendor: String,
  status: Enum['PENDING', 'APPROVED', 'REJECTED'],
  firstSeen: Date,
  lastSeen: Date,
  approvedBy: String,
  approvedAt: Date,
  rejectedBy: String,
  rejectedAt: Date,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Event Collection
```javascript
{
  _id: ObjectId,
  deviceId: String,
  eventType: Enum[...],
  ipAddress: String,
  macAddress: String,
  hostname: String,
  timestamp: Date,
  details: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Whitelist Collection
```javascript
{
  _id: ObjectId,
  macAddress: String (unique),
  ipAddress: String,
  hostname: String,
  description: String,
  addedBy: String,
  addedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Bao mat

1. **API Security:**
   - Rate limiting
   - Input validation (Joi)
   - CORS configuration
   - Helmet security headers

2. **Network Security:**
   - Collector can quyen admin
   - Chi quet mang noi bo
   - Khong can thiep vao network traffic

3. **Data Security:**
   - MongoDB authentication
   - Environment variables cho sensitive data
   - Log rotation

## Mo rong

He thong co the mo rong:

1. **Authentication:**
   - Them JWT authentication
   - User roles (Admin, Viewer)

2. **Advanced Detection:**
   - Port scanning
   - Service detection
   - Vulnerability scanning

3. **Reporting:**
   - Export reports (PDF, CSV)
   - Scheduled reports

4. **Integration:**
   - SIEM integration
   - Webhook notifications
   - Slack integration
