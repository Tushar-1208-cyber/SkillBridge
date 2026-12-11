# SkillBridge — Peer-to-Peer Skill Exchange platform 🪙

SkillBridge is a high-performance, responsive peer-to-peer barter platform where users exchange their knowledge instead of currency. Learn Python coding, graphic designs, French fluency, piano or fitness from experienced mentors in exchange for teaching what you are passionate about. 

---

## 🚀 Key Features

1. **AI Match Compatibility Scoring**: Combines user offered and wanted categories, levels, stars rating, and completed swap metrics to calculate match compatibility indices (max 100%).
2. **Escrow credit system**: Grants **+100 welcome credits** on registration. Secures standard **-50 credit cost** in system escrow immediately upon confirming a booking, releasing it to the teacher only upon successful completion. Handles refund compensations on cancellations.
3. **Interactive Workspace Sockets**: Live video meeting calls (Daily.co integration) bundled with real-time synchronized whiteboard notes and chat messages over Socket.io.
4. **Multi-Step profile wizards**: 4-Step wizard collecting password strengths, real-time username availability, offered/wanted levels, and drag & drop profile photos.

---

## 🛠 Tech Stack

* **Frontend**: Next.js 14 (App Router, TypeScript), Tailwind CSS, Framer Motion, TanStack Query, Zustand, Axios, Recharts, Socket.io-client.
* **Backend**: Node.js, Express.js (TypeScript), Prisma ORM, PostgreSQL, Redis cache layers, JWT silent refresh tokens, Bcrypt hashing, Passport Google OAuth, Helmet security.
* **DevOps**: Docker, Docker Compose, GitHub Actions workflow tests.

---

## ⚙️ Running Locally

### Prerequisites
Make sure you have [Docker & Docker Compose](https://www.docker.com/) installed locally.

### Start services in 1 command
Run the following at the workspace root directory:
```bash
docker-compose up --build
```
This automatically spins up:
* **PostgreSQL** database on port `5432`
* **Redis** caching service on port `6379`
* **Express.js API Backend** on port `5000`
* **Next.js 14 Client Frontend** on port `3000`

### Initialize Database migrations
Open a terminal and run database schema tables mapping and pre-seeded skill tag directories:
```bash
cd backend
npx prisma migrate dev --name init
npm run seed
```
You can now open `http://localhost:3000` in your web browser and start exchanging!
