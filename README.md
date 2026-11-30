<div align="center">
  <img src="images/LOGO.png" alt="YuedLeaw logo" width="140">
  <h1>YuedLeaw</h1>
  <p>Full-stack T-shirt design and customization store, built with Node.js, Express and MySQL</p>
</div>

## Overview

YuedLeaw is a Thai e-commerce site for T-shirts. Customers browse pre-designed collections or upload their own artwork, pick a size and colour, and place an order. Admins manage the product catalogue and review custom orders through a separate dashboard.

It was a university group project at Mahidol University (ICT).

## My role

I was **Ponlapat Subsaenudom**, the UI/UX designer and a front-end and back-end developer. My work included:

- Building the back-end server in Express (`backend/backend.js`), including the product, collection, custom-order and login endpoints
- Writing the SQL queries against MySQL with the `mysql2` connection pool and parameterised queries
- Handling image uploads with `multer` and organising the files by collection, product and user
- Building pages on the front end and routing them through the Express front-end server

## Features

- Browse T-shirt collections, with search and filters on the advanced search page
- Custom design: upload an image, then choose a size and colour
- Separate login for customers and administrators
- Admin dashboard: add or delete products with images in several colours, and approve or update the status of custom orders
- Login activity logged for users and admins

## Architecture

```
Browser ──► Front-end server (Express, :3030) ── serves HTML/CSS/JS
   │
   └──────► REST API (Express, :3100) ──► MySQL (YuedLeaw_db)
                    │
                    └── image storage (backend/images)
```

**Main tables:** `t_shirt`, `pre_designed`, `customized`, `color_option_list`, `size_option_list`, `product_list`, `order`, `contains`, `added_to`, `user`, `admin`, `user_log`, `admin_log`

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/user/login` | Customer login (username or email) |
| POST | `/api/user/logout` | Customer logout |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/collections` | List collections |
| GET | `/api/productsview` | Products with their colour and size options |
| GET | `/api/products` | Product list for the admin view |
| POST | `/api/products` | Create a product |
| DELETE | `/api/products/:id` | Delete a product |
| POST | `/api/upload` | Upload an image |
| GET | `/api/customized` | List custom orders |
| POST | `/api/customized` | Submit a custom design |
| PUT | `/api/customized/:id/status` | Update a custom order's status |

## Tech stack

**Front end:** HTML, CSS, JavaScript · **Back end:** Node.js, Express 5, Multer · **Database:** MySQL 8

## Project structure

```
├── backend/          REST API (backend.js) and stored T-shirt images
├── frontend/         Front-end server (app.js) and html/ pages, css, js, img
├── database/         MySQL dump
├── docs/             Project report (PDF)
└── images/           README assets
```

## Getting started

**Requirements:** Node.js 18 or later and MySQL 8

**1. Database**

```sql
CREATE DATABASE YuedLeaw_db;
CREATE USER 'yuedleaw'@'%' IDENTIFIED BY 'change_me';
GRANT ALL ON YuedLeaw_db.* TO 'yuedleaw'@'%';
```

Import the dump:

```bash
mysql -u root -p YuedLeaw_db < database/yuedleaw_db.sql
```

**2. Back end**

```bash
cd backend
cp .env.example .env      # set DB_PASSWORD to the password you chose above
npm install
npm start                 # http://localhost:3100/api
```

**3. Front end** (in a second terminal)

```bash
cd frontend
npm install
npm start                 # http://localhost:3030
```

Then open **http://localhost:3030/home**. Use `npm run dev` in either folder to auto-reload while you edit.

## Team

| Name | Role |
|---|---|
| Jirath Anuduang | Project lead |
| Saahil Bhawnani | Front-end developer |
| Phurinat Intawichian | UX/UI designer, database designer |
| **Ponlapat Subsaenudom** | UI/UX designer, front-end and back-end developer |
| Bunyakorn Wongchadakul | Front-end developer |

The full write-up is in [docs/project-report.pdf](docs/project-report.pdf).
