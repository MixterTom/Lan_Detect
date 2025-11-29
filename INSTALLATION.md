# Huong dan cai dat chi tiet

## Yeu cau he thong

### Backend & Frontend
- Node.js >= 18.x
- MongoDB >= 6.0
- npm hoac yarn

### Network Collector
- Python >= 3.9
- Nmap
- Quyen administrator/root

## Buoc 1: Cai dat MongoDB

### Windows
1. Tai MongoDB Community Server tu https://www.mongodb.com/try/download/community
2. Cai dat va chay MongoDB service
3. Kiem tra MongoDB dang chay:
```bash
mongod --version
```

### Linux
```bash
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

## Buoc 2: Cai dat Nmap

### Windows
1. Tai Nmap tu https://nmap.org/download.html
2. Cai dat va them vao PATH

### Linux
```bash
sudo apt-get install nmap
```

## Buoc 3: Cai dat Backend

```bash
cd backend
npm install
```

Tao file `.env` tu `.env.example`:
```bash
cp .env.example .env
```

Chinh sua file `.env` voi cau hinh cua ban:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/lan-ids
JWT_SECRET=your-secret-key-here

# Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Telegram (optional)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
TELEGRAM_ENABLED=false

ALERT_EMAIL_ENABLED=true
```

### Tao App Password cho Gmail
1. Truy cap https://myaccount.google.com/security
2. Bat 2-Step Verification
3. Tao App Password cho "Mail"
4. Copy password vao SMTP_PASS

## Buoc 4: Cai dat Frontend

```bash
cd frontend
npm install
```

Tao file `.env`:
```bash
cp .env.example .env
```

Noi dung:
```env
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=http://localhost:3000
```

## Buoc 5: Cai dat Network Collector

```bash
cd collector
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

Tao file `config.json`:
```bash
cp config.example.json config.json
```

Chinh sua `config.json`:
```json
{
  "network": {
    "interface": "eth0",
    "subnet": "192.168.1.0/24"
  },
  "api": {
    "endpoint": "http://localhost:3000/api",
    "token": ""
  },
  "scan_interval": 60
}
```

## Buoc 6: Chay he thong

### Terminal 1 - MongoDB (neu chua chay)
```bash
mongod
```

### Terminal 2 - Backend
```bash
cd backend
npm run dev
```

### Terminal 3 - Frontend
```bash
cd frontend
npm run dev
```

### Terminal 4 - Collector (can quyen admin)

#### Windows (Run as Administrator)
```bash
cd collector
venv\Scripts\activate
python scanner.py
```

#### Linux
```bash
cd collector
source venv/bin/activate
sudo python scanner.py
```

## Buoc 7: Truy cap he thong

Mo trinh duyet va truy cap:
```
http://localhost:5173
```

## Cau hinh Telegram Bot (Optional)

1. Tao bot moi voi @BotFather tren Telegram
2. Lay Bot Token
3. Lay Chat ID:
   - Gui tin nhan cho bot
   - Truy cap: https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   - Tim "chat":{"id": YOUR_CHAT_ID}
4. Cap nhat file `.env`:
```env
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
TELEGRAM_ENABLED=true
ALERT_TELEGRAM_ENABLED=true
```

## Khac phuc su co

### Loi: Cannot connect to MongoDB
- Kiem tra MongoDB dang chay
- Kiem tra MONGODB_URI trong .env

### Loi: Permission denied (Collector)
- Chay voi quyen administrator/root
- Tren Windows: Right-click > Run as Administrator
- Tren Linux: sudo python scanner.py

### Loi: Nmap not found
- Cai dat Nmap
- Them Nmap vao PATH

### Loi: Port 3000 already in use
- Thay doi PORT trong backend/.env
- Cap nhat VITE_API_URL trong frontend/.env

## Production Deployment

### Build Frontend
```bash
cd frontend
npm run build
```

### Build Backend
```bash
cd backend
npm run build
```

### Chay Production
```bash
# Backend
cd backend
npm start

# Collector (as service)
cd collector
python scanner.py --daemon
```

### Su dung PM2 (recommended)
```bash
npm install -g pm2

# Backend
cd backend
pm2 start dist/index.js --name lan-ids-backend

# Frontend (serve static)
pm2 serve frontend/dist 5173 --name lan-ids-frontend
```
