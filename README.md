# TravelWiki

TravelWiki is a travel-focused social platform where users can share their experiences, discover places, and interact with posts from other travelers. Users can create accounts, publish posts associated with locations, upload photos, rate places, and interact with other users through likes and comments.

<img width="1900" height="1027" alt="image" src="https://github.com/user-attachments/assets/6eb9cf60-81c5-4b08-af6d-2e596c2b3026" />


## Features

- **User Authentication:** Create an account and log in using Supabase Authentication.
- **Travel Posts:** Create posts with a description, location, rating, and 1–4 photos.
- **Explore Posts:** Browse posts shared by other travelers.
- **User Profiles:** View your own profile and posts or visit another user's profile.
- **Likes and Comments:** Like or unlike posts and leave comments.
- **Places:** Browse approved locations and view places associated with posts.
- **Top-Rated Places:** Discover highly rated locations.

## Technologies Used

- React
- JavaScript
- HTML and CSS
- Vite
- Supabase (Database, Authentication, and Storage)
- React Router
- Lucide React

## Prerequisites

Before running the project, make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS version recommended)
- npm (included with Node.js)
- [Git](https://git-scm.com/)

You will also need access to the existing TravelWiki Supabase project credentials.

## Installation and Setup

### 1. Clone the Repository

Clone the repository and navigate into the application directory:

```bash
git clone https://github.com/DaniRomaya/TravelWiki.git
cd TravelWiki/travel-wiki
```

### 2. Install Dependencies

Install the required project dependencies:

```bash
npm install
```

### 3. Configure Environment Variables

The application connects to an existing Supabase project. Database tables, authentication, and storage have already been configured.

The `.env` file is excluded from version control for security reasons. Each developer must create their own local `.env` file inside the `travel-wiki` directory.

Create a file named `.env` alongside `package.json` and add the following:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Replace the placeholders with the credentials for the existing TravelWiki Supabase project.

The credentials can be obtained from the Supabase project dashboard under **Project Settings → API** (or API Keys, depending on the dashboard layout).

**Important:**
- Do not commit the `.env` file to GitHub.
- Do not expose Supabase service-role or secret keys in frontend code.
- The publishable/anon key is intended for frontend use with appropriate Row Level Security (RLS) policies.

### 4. Supabase Configuration

TravelWiki uses an existing Supabase project for its database, authentication, and image storage.

The project includes the following database tables:

- `PROFILE`
- `POST`
- `PLACE`
- `PHOTO`
- `POST_LIKE`
- `COMMENT`

The Supabase project also contains the required database relationships, PostgreSQL functions, Row Level Security policies, and a Storage bucket named `Post_Images`.

**You do not need to recreate the database or storage bucket when setting up the application.** You need the correct project credentials and access to the existing Supabase project.

### 5. Start the Development Server

From inside the `travel-wiki` directory, run:

```bash
npm run dev
```

Vite will provide a local development URL, typically:

```text
http://localhost:5173/
```

Open the URL in your browser to access TravelWiki.

## Project Structure

The repository contains the React application inside the `travel-wiki` directory.

```text
TravelWiki/
├── README.md
└── travel-wiki/
    ├── public/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   │   └── PostCard.jsx
    │   ├── pages/
    │   │   ├── AccountPage.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── PlacesManagementPage.jsx
    │   │   ├── PlacesPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── style.css
    │   └── supabaseClient.js
    ├── .env
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── README.md
    └── vite.config.js
```

The `.env` file is created locally and is not included in the repository. The `node_modules` directory is also excluded from version control and is recreated by running `npm install`.

## Development Commands

Run the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Security

- Environment variables are excluded from version control.
- Supabase Row Level Security policies control access to database records.
- Users should only be able to modify or delete content they are authorized to manage.

## Project Purpose

TravelWiki provides a platform for sharing travel experiences and discovering destinations through user-generated content. It combines social networking features with location-based posts to help users explore places and learn from other travelers.
