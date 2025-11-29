# LAN Unauthorized Access Detection System (Mini IDS)

Hệ thống phát hiện truy cập trái phép trong mạng LAN với workflow phê duyệt thiết bị.

## Tính năng chính

- Quét và phát hiện thiết bị trong mạng LAN (ARP/DHCP/Nmap)
- Workflow phê duyệt: PENDING → APPROVED / REJECTED
- Dashboard realtime theo dõi thiết bị
- Cảnh báo đa kênh: Web notification, Email, Telegram
- Quản lý whitelist thiết bị
- Lưu log và audit trail đầy đủ

## Kiến trúc hệ thống

```
┌─────────────────────┐
│  Network Collector  │  (Python - ARP/DHCP/Nmap)
│     (Python)        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Backend API       │  (NodeJS + TypeScript)
│  (NodeJS + TS)      │  - REST API
└──────────┬──────────┘  - Workflow Engine
           │              - Alert Service
           ▼
┌─────────────────────┐
│     MongoDB         │  (Database)
└─────────────────────┘
           ▲
           │
┌──────────┴──────────┐
│   Frontend Web      │  (React + Vite + TypeScript)
│  (React + Vite)     │  - Dashboard
└─────────────────────┘  - Device Management
```

## Cấu trúc thư mục

```
lan-ids-system/
├── backend/              # NodeJS + TypeScript Backend
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   └── config/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/             # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── types/
│   ├── package.json
│   └── tsconfig.json
│
├── collector/            # Python Network Collector
│   ├── scanner.py
│   ├── arp_scanner.py
│   ├── dhcp_monitor.py
│   ├── nmap_scanner.py
│   └── requirements.txt
│
└── README.md
```

## Yêu cầu hệ thống

### Backend & Frontend
- Node.js >= 18.x
- MongoDB >= 6.0
- npm hoặc yarn

### Network Collector
- Python >= 3.9
- Nmap
- Quyền administrator/root để quét mạng

## Cài đặt

### 1. Clone repository

```bash
git clone <repository-url>
cd lan-ids-system
```

### 2. Cài đặt Backend

```bash
cd backend
npm install
cp .env.example .env
# Chỉnh sửa file .env với cấu hình của bạn
npm run dev
```

### 3. Cài đặt Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Chỉnh sửa file .env với API endpoint
npm run dev
```

### 4. Cài đặt Network Collector

```bash
cd collector
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp config.example.json config.json
# Chỉnh sửa config.json
```

## Chạy hệ thống

### Development

```bash
# Terminal 1 - MongoDB
mongod

# Terminal 2 - Backend
cd backend
npm run dev

# Terminal 3 - Frontend
cd frontend
npm run dev

# Terminal 4 - Collector (cần quyền admin)
cd collector
sudo python scanner.py  # Windows: chạy cmd as Administrator
```

### Production

```bash
# Build Frontend
cd frontend
npm run build

# Build Backend
cd backend
npm run build
npm start

# Collector chạy như service
cd collector
python scanner.py --daemon
```

## Cấu hình

### Backend (.env)

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/lan-ids
JWT_SECRET=your-secret-key

# Email Alert
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Telegram Alert
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

### Collector (config.json)

```json
{
  "network": {
    "interface": "eth0",
    "subnet": "192.168.1.0/24"
  },
  "api": {
    "endpoint": "http://localhost:3000/api",
    "token": "your-api-token"
  },
  "scan_interval": 60
}
```

## API Endpoints

### Devices
- `GET /api/devices` - Lấy danh sách thiết bị
- `GET /api/devices/:id` - Chi tiết thiết bị
- `POST /api/devices/approve/:id` - Phê duyệt thiết bị
- `POST /api/devices/reject/:id` - Từ chối thiết bị

### Events
- `GET /api/events` - Lấy danh sách sự kiện
- `GET /api/events/:id` - Chi tiết sự kiện

### Whitelist
- `GET /api/whitelist` - Danh sách whitelist
- `POST /api/whitelist` - Thêm vào whitelist
- `DELETE /api/whitelist/:id` - Xóa khỏi whitelist

## Workflow

1. **Network Collector** quét mạng LAN định kỳ
2. Phát hiện thiết bị mới → gửi thông tin lên Backend
3. Backend kiểm tra whitelist:
   - Có trong whitelist → APPROVED
   - Không có → PENDING (chờ phê duyệt)
4. Alert Service gửi thông báo cho admin
5. Admin xem trên Dashboard và quyết định:
   - APPROVE → thêm vào whitelist
   - REJECT → ghi log và theo dõi

## Bảo mật

- API sử dụng JWT authentication
- Rate limiting cho API endpoints
- Input validation và sanitization
- CORS configuration
- Secure headers (helmet)

## Giấy phép

MIT License

## Tác giả

Đồ án Quản lý Mạng - 2025
