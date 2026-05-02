// Mock data for Smart City Dashboard
// In a real project, these would come from APIs

export const generateAQI = () => ({
  aqi: Math.floor(Math.random() * 200) + 30,
  pm25: (Math.random() * 80 + 10).toFixed(1),
  pm10: (Math.random() * 120 + 20).toFixed(1),
  no2: (Math.random() * 50 + 5).toFixed(1),
  o3: (Math.random() * 80 + 20).toFixed(1),
  co: (Math.random() * 2 + 0.5).toFixed(2),
  updatedAt: new Date().toLocaleTimeString(),
});

export const getAQIStatus = (aqi) => {
  if (aqi <= 50) return { label: "Good", color: "#22c55e", badge: "badge-green" };
  if (aqi <= 100) return { label: "Moderate", color: "#eab308", badge: "badge-yellow" };
  if (aqi <= 150) return { label: "Unhealthy for Sensitive", color: "#f97316", badge: "badge-yellow" };
  if (aqi <= 200) return { label: "Unhealthy", color: "#ef4444", badge: "badge-red" };
  return { label: "Very Unhealthy", color: "#7c3aed", badge: "badge-red" };
};

export const zones = [
  { id: 1, name: "Connaught Place", lat: 28.6304, lng: 77.2177, type: "commercial" },
  { id: 2, name: "Dwarka Sector 10", lat: 28.5921, lng: 77.0460, type: "residential" },
  { id: 3, name: "Okhla Industrial", lat: 28.5506, lng: 77.2688, type: "industrial" },
  { id: 4, name: "Lajpat Nagar", lat: 28.5672, lng: 77.2429, type: "commercial" },
  { id: 5, name: "Rohini Sector 3", lat: 28.7144, lng: 77.1025, type: "residential" },
  { id: 6, name: "Narela GIDC", lat: 28.8544, lng: 77.0975, type: "industrial" },
];

export const generateTrafficData = () =>
  zones.map(z => ({
    ...z,
    vehicles: Math.floor(Math.random() * 2000) + 200,
    avgSpeed: Math.floor(Math.random() * 50) + 10,
    congestion: Math.random() > 0.6 ? "High" : Math.random() > 0.3 ? "Medium" : "Low",
    incidents: Math.floor(Math.random() * 3),
  }));

export const generateWaterData = () => [
  { zone: "Zone A - North", supply: 85, demand: 90, wastage: 12, quality: "Good", ph: 7.2 },
  { zone: "Zone B - South", supply: 72, demand: 78, wastage: 18, quality: "Moderate", ph: 7.5 },
  { zone: "Zone C - East", supply: 91, demand: 85, wastage: 8, quality: "Good", ph: 7.1 },
  { zone: "Zone D - West", supply: 65, demand: 80, wastage: 22, quality: "Poor", ph: 7.8 },
  { zone: "Zone E - Central", supply: 95, demand: 92, wastage: 6, quality: "Excellent", ph: 7.0 },
];

export const generateEnergyData = () => [
  { hour: "00:00", consumption: 420, solar: 0, grid: 420 },
  { hour: "04:00", consumption: 350, solar: 0, grid: 350 },
  { hour: "08:00", consumption: 680, solar: 220, grid: 460 },
  { hour: "12:00", consumption: 920, solar: 580, grid: 340 },
  { hour: "16:00", consumption: 850, solar: 420, grid: 430 },
  { hour: "20:00", consumption: 760, solar: 60, grid: 700 },
  { hour: "23:00", consumption: 520, solar: 0, grid: 520 },
];

export const COMPLAINTS_KEY = "city_complaints";

export const defaultComplaints = [
  { id: 1, title: "Broken streetlight on MG Road", category: "Lighting", status: "In Progress", priority: "High", date: "2025-04-28", citizen: "Ramesh Gupta", upvotes: 24 },
  { id: 2, title: "Pothole near Sector 14 crossing", category: "Roads", status: "Pending", priority: "Medium", date: "2025-04-30", citizen: "Sunita Sharma", upvotes: 18 },
  { id: 3, title: "Garbage not collected for 3 days", category: "Sanitation", status: "Resolved", priority: "High", date: "2025-04-25", citizen: "Vikram Singh", upvotes: 45 },
  { id: 4, title: "Water supply disruption", category: "Water", status: "In Progress", priority: "Critical", date: "2025-05-01", citizen: "Meena Patel", upvotes: 67 },
  { id: 5, title: "Illegal parking blocking lane", category: "Traffic", status: "Pending", priority: "Low", date: "2025-05-02", citizen: "Arjun Nair", upvotes: 8 },
];

export const getComplaints = () => {
  try {
    const saved = localStorage.getItem(COMPLAINTS_KEY);
    return saved ? JSON.parse(saved) : defaultComplaints;
  } catch {
    return defaultComplaints;
  }
};

export const saveComplaints = (data) => {
  try { localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(data)); } catch(e) {}
};

// Simulate fetching weather (using Open-Meteo - free, no key needed)
export const fetchWeatherData = async () => {
  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.2090&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia/Kolkata"
    );
    const data = await res.json();
    return {
      temp: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      wind: data.current.wind_speed_10m,
      code: data.current.weather_code,
    };
  } catch {
    // fallback mock
    return { temp: 32, humidity: 68, wind: 14, code: 1 };
  }
};

export const weatherCodeToDesc = (code) => {
  if (code === 0) return "Clear Sky ☀️";
  if (code <= 3) return "Partly Cloudy 🌤️";
  if (code <= 9) return "Foggy 🌫️";
  if (code <= 19) return "Drizzle 🌦️";
  if (code <= 29) return "Rain 🌧️";
  if (code <= 39) return "Snow 🌨️";
  return "Thunderstorm ⛈️";
};

export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = React.useState(value);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
};
