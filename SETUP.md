# Setup Guide for MedSense-360

Welcome to **MedSense-360**! Follow this guide to get the project running locally on your laptop using your own personal Supabase database.

## 📦 1. Installation

First, clone the repository or copy the project files to your laptop. Then open a terminal in the project folder and install all the Node.js packages:

```bash
npm install
```

## 🗄️ 2. Setting Up Your Supabase Backend

Because the app relies on user authentication and prescription archiving, you need to configure a Supabase project.

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Once your project is created, navigate to the **Settings > API** dashboard.
3. Keep this page open; you will need the **Project URL** and **anon public Key**.

### Excuting the Database Schema

You need two tables to make the app work (`profiles` and `prescription_history`). 
Go to the **SQL Editor** tab in your Supabase dashboard, paste the following SQL exactly as written, and click **Run**:

```sql
-- 1. Create the Profiles table (linked to auth)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create the Prescription History table
CREATE TABLE prescription_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  ocr_text TEXT,
  extracted_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Enable basic Row Level Security (RLS) policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own profile" 
ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can read their own profile" 
ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can read their own history" 
ON prescription_history FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own history" 
ON prescription_history FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### Enable Authentication

1. Go to the **Authentication** tab in your Supabase dashboard.
2. Go to **Providers** and ensure **Email** is enabled.
3. *(Highly Recommended)* If you are testing locally, turn OFF "Confirm email" in your Auth settings so that you can create dummy accounts instantly without needing to verify your email inbox.

## 🔑 3. Environment Variables

Create a file named exactly `.env` in the root folder of the project (next to `package.json`). Do not name it `.env.local` or `.env.txt`.

Copy your API keys from Supabase and paste them into the file like this:

```env
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

*(Note: The AI generation is entirely powered by Puter.js in the browser, so no hidden OpenAI/Gemini API keys are required in the `.env` file!)*

## 🚀 4. Run the Project

Everything is wired up! Fire up the Vite development server:

```bash
npm run dev
```

Open your browser to `http://localhost:5173`. You will instantly be greeted by the MedSense-360 landing page. Click **Login**, create a fresh account on your new Supabase instance, and start decoding prescriptions!
