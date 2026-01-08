# MedFlow HMS 🏥

> **Modern Homeopathy Clinic Management System**
> *Built with Next.js 16, Prisma, and Tailwind CSS*

![Status](https://img.shields.io/badge/Status-Production-success)
![Stack](https://img.shields.io/badge/Stack-Next.js_16-black)

## ⚡ Overview
**MedFlow** is a specialized B2B SaaS platform designed for Homeopathy clinics. It replaces legacy paper-based workflows with a unified digital ecosystem, managing everything from patient history to inventory and appointments.

## 🚀 Key Features

### 👨‍⚕️ For Doctors
- **AI-Assisted Case Taking**: Rapidly record symptoms and generate repertory suggestions.
- **Patient Timeline**: Visual history of prescriptions, potency changes, and follow-ups.
- **Digital Materia Medica**: Integrated quick-reference guide.

### 🏥 For Administration
- **Smart Scheduling**: Conflict-free appointment booking with drag-and-drop interface.
- **Inventory Tracking**: Real-time stock alerts for medicines and potencies.
- **Billing & Analytics**: Automated invoicing and revenue visualization.

## 🛠️ Technical Architecture

This project utilizes a modern, type-safe stack:

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router)
- **Database**: [PostgreSQL](https://www.postgresql.org/) managed via [Prisma ORM](https://www.prisma.io/)
- **UI System**: [Tailwind CSS](https://tailwindcss.com/) with [Shadcn/UI](https://ui.shadcn.com/)
- **State Management**: React Server Components & Server Actions

## 📦 Project Structure

```bash
├── medflow-next/       # Main Next.js Application
│   ├── app/            # App Router pages
│   ├── components/     # Reusable UI components
│   ├── prisma/         # Database schema
│   └── lib/            # Server actions & utilities
└── docs/               # Architecture documentation
```

## 🏁 Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/uniqueabhishek/MedFlow-HMS.git
    ```

2.  **Install dependencies**
    ```bash
    cd medflow-next
    npm install
    ```

3.  **Setup Database**
    ```bash
    npx prisma generate
    npx prisma db push
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```

## 📄 License
MIT License.
