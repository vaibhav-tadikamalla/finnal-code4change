# 🌙 NightLight SafeRouting

**AI-powered women's safety navigation using NASA satellite data**

Built for Code4Change 2024 | VIT-AP University

## 🚀 Quick Start

### 1. Install Dependencies

npm install

### 2. Set Up Environment

Create .env.local file:

NEXT_PUBLIC_SUPABASE_URL=https://zvrxdcujuzgclonlkdqy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key_here
ORS_API_KEY=your_openrouteservice_key
NEXT_PUBLIC_MAP_STYLE=https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json
NEXT_PUBLIC_DEFAULT_LAT=16.5062
NEXT_PUBLIC_DEFAULT_LNG=80.6480
NEXT_PUBLIC_DEFAULT_ZOOM=13

### 3. Set Up Database

Run this SQL in Supabase SQL Editor:

-- Create incidents table
CREATE TABLE incidents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) DEFAULT 'medium',
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  description TEXT,
  reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  verified_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  reporter_id UUID
);

-- Create light_data table
CREATE TABLE light_data (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  segment_id VARCHAR(100),
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  intensity INTEGER CHECK (intensity >= 0 AND intensity <= 100),
  source VARCHAR(50) DEFAULT 'VIIRS',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_incidents_location ON incidents(lat, lng);
CREATE INDEX idx_incidents_active ON incidents(is_active);
CREATE INDEX idx_light_data_location ON light_data(lat, lng);

-- Enable Row Level Security
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE light_data ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for demo)
CREATE POLICY "Allow all operations on incidents" ON incidents FOR ALL USING (true);
CREATE POLICY "Allow all operations on light_data" ON light_data FOR ALL USING (true);

### 4. Run Development Server

npm run dev

Open http://localhost:3000

### 5. Deploy to Vercel

npx vercel

## 🛰️ How It Works

- NASA VIIRS Data: Satellite captures nighttime light emissions
- Road Mapping: Light intensity mapped to road segments
- Safety Algorithm: Weighted scoring (lighting + crowds + time + history)
- Crowd Intelligence: Users report broken lights & unsafe areas
- Smart Routing: Routes optimized for safety, not just speed

## 📊 Safety Score Breakdown

| Factor | Weight | Source |
| --- | --- | --- |
| Street Lighting | 35% | NASA VIIRS |
| Crowd Reports | 25% | User submissions |
| Time of Day | 15% | Sunrise-Sunset API |
| Historical Incidents | 15% | Database |
| Foot Traffic | 10% | Estimation model |

## 🔗 APIs Used (All FREE)

- MapLibre GL JS - Maps (no API key)
- OpenStreetMap - Road data (no API key)
- OpenRouteService - Routing (free tier)
- Supabase - Database (free tier)
- Sunrise-Sunset API - Day/night detection (no API key)
- NASA VIIRS - Satellite data (pre-processed)

## 👥 Team

Built for Code4Change Hackathon 2024
VIT-AP University, Vijayawada

## 📄 License

MIT License
