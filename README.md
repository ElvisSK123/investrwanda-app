# InvestRwanda 🇷🇼

🔗 **Live website**: https://investrwanda.vercel.app

InvestRwanda is investment marketplace designed to connect global capital with Rwanda’s most promising industrial, tech, and economic opportunities. The platform provides a transparent, secure, and professionally structured environment for investors and entrepreneurs to collaborate on the nation's renaissance.

## 🚀 Key Features

### 🌍 Investor Portal
*   **Discovery Marketplace**: Explore high-quality listings verified with professional financials.
*   **Interactive Satellite Maps**: Visualize project locations using integrated Google Satellite imagery and dynamic Rwandan District mapping.
*   **Real-time Engagement**: Messaging and meeting scheduling with founders via WebSockets.
*   **Portfolio Management**: Track saved listings and monitor investment opportunities.

### 🏗️ Founder (Entrepreneur) Portal
*   **Sophisticated Project Creation**: Multi-step flow to input basic info, financials, media, and legal docs.
*   **Performance Analytics**: Monitor listing engagement through real-time view and save counters.
*   **Integrated Scheduling**: Manage availability and bookings with a native calendar or personalized Google Calendar injection.
*   **Organization Management**: Formalize business identity and team structure.

### ⚡ Technical Excellence
*   **Real-time Sync**: Socket.io integration for instant notifications and message delivery.
*   **Hybrid Architecture**: Dual-port routing to maintain clean separation between Investor (`30020`) and Founder (`20003`) services.
*   **Modern Stack**: Built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and **PostgreSQL**.

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js**: v18.x or higher
- **PostgreSQL**: v14.x or higher

### Environment Setup
Create a `.env` file in the root directory with the following variables:
```env
PORT=5000
DATABASE_URL=postgres://user:password@localhost:5432/invest_rwanda
JWT_SECRET=your_super_secret_key
```

### Installation
```bash
# Install dependencies
npm install

# Start the Backend Server
npm run server

# Start the Frontend (Vite)
npm run dev
```

## 🏗️ Technical Architecture

### Port Mapping
*   **30020**: Public Marketplace & Investor Dashboard
*   **20003**: Founder/Entrepreneur Dashboard
*   **5000**: Backend API & WebSocket Server

### Core Directories
- `/src/pages/public`: Landing page, marketplace, and detail views.
- `/src/pages/investor`: Authorized investor features.
- `/src/pages/founder`: Project management and analytics.
- `/server/routes`: Business logic and database interactions.

---

Designed and optimized for Rwanda’s Industrial and Tech Renaissance.
