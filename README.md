# 🎥 100ms Video Conferencing App (Next.js + Express)

A simple video conferencing application built using **Next.js (App Router)** and **100ms Live SDK**, with an **Express.js backend** to create rooms and generate auth tokens.

---

## 🚀 Features

- Create video meeting rooms
- Join rooms as **Host** or **Guest**
- Audio mute/unmute
- Video on/off
- Leave meeting
- **Host-only**: End room for all participants
- Secure token generation via backend
- Clean UI with Tailwind CSS

---

## 🛠 Tech Stack

### Frontend
- Next.js (App Router)
- React
- Tailwind CSS
- `@100mslive/react-sdk`

### Backend
- Node.js
- Express.js
- `@100mslive/server-sdk`
- dotenv
- CORS

---

## 📂 Project Structure

project-root/
│
├── app/
│ ├── page.tsx # Home page (Create / Join room)
│ └── room/[roomid]/page.tsx # Video room page
│
├── lib/
│ └── api.ts # API helpers (createRoom, getToken)
│
├── server/
│ ├── index.js # Express server
│ ├── package.json
│ └── .env
│
├── README.md
└── package.json


## Install Frontend Dependencies

npm install

## Install Backend Dependencies

cd server
npm install


## Start the Backend Server

cd server
node index.js

## Start the Frontend

cd ..
npm run dev

---