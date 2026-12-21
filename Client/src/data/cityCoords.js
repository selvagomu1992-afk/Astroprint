// Built-in Indian & Global Birthplace Coordinates (Latitude, Longitude, Timezone Offset Hours)
export const CITY_COORDS = [
  // Tamil Nadu
  { name: 'Chennai, Tamil Nadu', lat: 13.0827, lon: 80.2707, tz: 5.5 },
  { name: 'Coimbatore, Tamil Nadu', lat: 11.0168, lon: 76.9558, tz: 5.5 },
  { name: 'Madurai, Tamil Nadu', lat: 9.9252, lon: 78.1198, tz: 5.5 },
  { name: 'Tiruchirappalli (Trichy), Tamil Nadu', lat: 10.7905, lon: 78.7047, tz: 5.5 },
  { name: 'Salem, Tamil Nadu', lat: 11.6643, lon: 78.1460, tz: 5.5 },
  { name: 'Tirunelveli, Tamil Nadu', lat: 8.7139, lon: 77.7567, tz: 5.5 },
  { name: 'Erode, Tamil Nadu', lat: 11.3410, lon: 77.7172, tz: 5.5 },
  { name: 'Vellore, Tamil Nadu', lat: 12.9165, lon: 79.1325, tz: 5.5 },
  { name: 'Thoothukudi (Tuticorin), Tamil Nadu', lat: 8.7642, lon: 78.1348, tz: 5.5 },
  { name: 'Thanjavur, Tamil Nadu', lat: 10.7870, lon: 79.1378, tz: 5.5 },
  { name: 'Kumbakonam, Tamil Nadu', lat: 10.9601, lon: 79.3845, tz: 5.5 },
  { name: 'Dindigul, Tamil Nadu', lat: 10.3673, lon: 77.9803, tz: 5.5 },
  { name: 'Tiruppur, Tamil Nadu', lat: 11.1085, lon: 77.3411, tz: 5.5 },
  { name: 'Kanchipuram, Tamil Nadu', lat: 12.8342, lon: 79.7036, tz: 5.5 },
  { name: 'Nagercoil, Tamil Nadu', lat: 8.1833, lon: 77.4119, tz: 5.5 },
  { name: 'Kanyakumari, Tamil Nadu', lat: 8.0883, lon: 77.5385, tz: 5.5 },
  { name: 'Karur, Tamil Nadu', lat: 10.9601, lon: 78.0766, tz: 5.5 },
  { name: 'Namakkal, Tamil Nadu', lat: 11.2189, lon: 78.1674, tz: 5.5 },
  { name: 'Sivakasi, Tamil Nadu', lat: 9.4533, lon: 77.8024, tz: 5.5 },
  { name: 'Hosur, Tamil Nadu', lat: 12.7409, lon: 77.8253, tz: 5.5 },
  { name: 'Ooty, Tamil Nadu', lat: 11.4102, lon: 76.6950, tz: 5.5 },
  { name: 'Puducherry (Pondicherry)', lat: 11.9416, lon: 79.8083, tz: 5.5 },
  // Karnataka & Kerala & Andhra & Telangana
  { name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946, tz: 5.5 },
  { name: 'Mysuru, Karnataka', lat: 12.2958, lon: 76.6394, tz: 5.5 },
  { name: 'Mangaluru, Karnataka', lat: 12.9141, lon: 74.8560, tz: 5.5 },
  { name: 'Hubballi, Karnataka', lat: 15.3647, lon: 75.1240, tz: 5.5 },
  { name: 'Belagavi, Karnataka', lat: 15.8497, lon: 74.4977, tz: 5.5 },
  { name: 'Udupi, Karnataka', lat: 13.3409, lon: 74.7421, tz: 5.5 },
  { name: 'Kochi, Kerala', lat: 9.9312, lon: 76.2673, tz: 5.5 },
  { name: 'Thiruvananthapuram, Kerala', lat: 8.5241, lon: 76.9366, tz: 5.5 },
  { name: 'Kozhikode, Kerala', lat: 11.2588, lon: 75.7804, tz: 5.5 },
  { name: 'Thrissur, Kerala', lat: 10.5276, lon: 76.2144, tz: 5.5 },
  { name: 'Palakkad, Kerala', lat: 10.7867, lon: 76.6548, tz: 5.5 },
  { name: 'Kottayam, Kerala', lat: 9.5916, lon: 76.5222, tz: 5.5 },
  { name: 'Kollam, Kerala', lat: 8.8932, lon: 76.6141, tz: 5.5 },
  { name: 'Kannur, Kerala', lat: 11.8745, lon: 75.3704, tz: 5.5 },
  { name: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867, tz: 5.5 },
  { name: 'Warangal, Telangana', lat: 17.9689, lon: 79.5941, tz: 5.5 },
  { name: 'Visakhapatnam, Andhra Pradesh', lat: 17.6868, lon: 83.2185, tz: 5.5 },
  { name: 'Vijayawada, Andhra Pradesh', lat: 16.5062, lon: 80.6480, tz: 5.5 },
  { name: 'Tirupati, Andhra Pradesh', lat: 13.6288, lon: 79.4192, tz: 5.5 },
  { name: 'Guntur, Andhra Pradesh', lat: 16.3067, lon: 80.4365, tz: 5.5 },
  { name: 'Nellore, Andhra Pradesh', lat: 14.4426, lon: 79.9865, tz: 5.5 },
  { name: 'Kurnool, Andhra Pradesh', lat: 15.8281, lon: 78.0373, tz: 5.5 },
  // West, North, Central & East India
  { name: 'Mumbai, Maharashtra', lat: 19.0760, lon: 72.8777, tz: 5.5 },
  { name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567, tz: 5.5 },
  { name: 'Nagpur, Maharashtra', lat: 21.1458, lon: 79.0882, tz: 5.5 },
  { name: 'Nashik, Maharashtra', lat: 19.9975, lon: 73.7898, tz: 5.5 },
  { name: 'Thane, Maharashtra', lat: 19.2183, lon: 72.9781, tz: 5.5 },
  { name: 'Panaji, Goa', lat: 15.4909, lon: 73.8278, tz: 5.5 },
  { name: 'Ahmedabad, Gujarat', lat: 23.0225, lon: 72.5714, tz: 5.5 },
  { name: 'Surat, Gujarat', lat: 21.1702, lon: 72.8311, tz: 5.5 },
  { name: 'Vadodara, Gujarat', lat: 22.3072, lon: 73.1812, tz: 5.5 },
  { name: 'Rajkot, Gujarat', lat: 22.3039, lon: 70.8022, tz: 5.5 },
  { name: 'New Delhi, Delhi', lat: 28.6139, lon: 77.2090, tz: 5.5 },
  { name: 'Noida, Uttar Pradesh', lat: 28.5355, lon: 77.3910, tz: 5.5 },
  { name: 'Gurugram, Haryana', lat: 28.4595, lon: 77.0266, tz: 5.5 },
  { name: 'Jaipur, Rajasthan', lat: 26.9124, lon: 75.7873, tz: 5.5 },
  { name: 'Jodhpur, Rajasthan', lat: 26.2389, lon: 73.0243, tz: 5.5 },
  { name: 'Udaipur, Rajasthan', lat: 24.5854, lon: 73.7125, tz: 5.5 },
  { name: 'Lucknow, Uttar Pradesh', lat: 26.8467, lon: 80.9462, tz: 5.5 },
  { name: 'Varanasi, Uttar Pradesh', lat: 25.3176, lon: 82.9739, tz: 5.5 },
  { name: 'Kanpur, Uttar Pradesh', lat: 26.4499, lon: 80.3319, tz: 5.5 },
  { name: 'Prayagraj, Uttar Pradesh', lat: 25.4358, lon: 81.8463, tz: 5.5 },
  { name: 'Agra, Uttar Pradesh', lat: 27.1767, lon: 78.0081, tz: 5.5 },
  { name: 'Chandigarh', lat: 30.7333, lon: 76.7794, tz: 5.5 },
  { name: 'Amritsar, Punjab', lat: 31.6340, lon: 74.8723, tz: 5.5 },
  { name: 'Ludhiana, Punjab', lat: 30.9010, lon: 75.8573, tz: 5.5 },
  { name: 'Dehradun, Uttarakhand', lat: 30.3165, lon: 78.0322, tz: 5.5 },
  { name: 'Shimla, Himachal Pradesh', lat: 31.1048, lon: 77.1734, tz: 5.5 },
  { name: 'Srinagar, Jammu & Kashmir', lat: 34.0837, lon: 74.7973, tz: 5.5 },
  { name: 'Jammu, Jammu & Kashmir', lat: 32.7266, lon: 74.8570, tz: 5.5 },
  { name: 'Bhopal, Madhya Pradesh', lat: 23.2599, lon: 77.4126, tz: 5.5 },
  { name: 'Indore, Madhya Pradesh', lat: 22.7196, lon: 75.8577, tz: 5.5 },
  { name: 'Raipur, Chhattisgarh', lat: 21.2514, lon: 81.6296, tz: 5.5 },
  { name: 'Patna, Bihar', lat: 25.5941, lon: 85.1376, tz: 5.5 },
  { name: 'Ranchi, Jharkhand', lat: 23.3441, lon: 85.3096, tz: 5.5 },
  { name: 'Kolkata, West Bengal', lat: 22.5726, lon: 88.3639, tz: 5.5 },
  { name: 'Siliguri, West Bengal', lat: 26.7271, lon: 88.3953, tz: 5.5 },
  { name: 'Bhubaneswar, Odisha', lat: 20.2961, lon: 85.8245, tz: 5.5 },
  { name: 'Cuttack, Odisha', lat: 20.4625, lon: 85.8830, tz: 5.5 },
  { name: 'Puri, Odisha', lat: 19.8135, lon: 85.8312, tz: 5.5 },
  { name: 'Guwahati, Assam', lat: 26.1445, lon: 91.7362, tz: 5.5 },
  { name: 'Imphal, Manipur', lat: 24.8170, lon: 93.9368, tz: 5.5 },
  { name: 'Shillong, Meghalaya', lat: 25.5788, lon: 91.8933, tz: 5.5 },
  { name: 'Agartala, Tripura', lat: 23.8315, lon: 91.2868, tz: 5.5 },
  { name: 'Gangtok, Sikkim', lat: 27.3389, lon: 88.6065, tz: 5.5 },
  // Popular International Cities
  { name: 'Colombo, Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 5.5 },
  { name: 'Jaffna, Sri Lanka', lat: 9.6615, lon: 80.0255, tz: 5.5 },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 8.0 },
  { name: 'Kuala Lumpur, Malaysia', lat: 3.1390, lon: 101.6869, tz: 8.0 },
  { name: 'Dubai, UAE', lat: 25.2048, lon: 55.2708, tz: 4.0 },
  { name: 'London, UK', lat: 51.5072, lon: -0.1276, tz: 0.0 },
  { name: 'New York, USA', lat: 40.7128, lon: -74.0060, tz: -5.0 },
  { name: 'San Francisco, USA', lat: 37.7749, lon: -122.4194, tz: -8.0 },
  { name: 'Toronto, Canada', lat: 43.6532, lon: -79.3832, tz: -5.0 },
  { name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093, tz: 10.0 },
];

export function findCityMatch(placeText = '') {
  const q = String(placeText || '').trim().toLowerCase();
  if (!q) return null;

  // Exact match
  const exact = CITY_COORDS.find((c) => c.name.toLowerCase() === q);
  if (exact) return exact;

  // Match first token / city name
  const firstToken = q.split(',')[0].trim();
  const partial = CITY_COORDS.find((c) => {
    const cityOnly = c.name.split(',')[0].toLowerCase();
    return cityOnly === firstToken || cityOnly.includes(firstToken) || firstToken.includes(cityOnly.split(' ')[0]);
  });
  return partial || null;
}

export async function geocodePlaceOnline(placeText) {
  const q = String(placeText || '').trim();
  if (!q) return null;
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
    { headers: { Accept: 'application/json' } },
  );
  if (!res.ok) return null;
  const arr = await res.json();
  if (!Array.isArray(arr) || !arr[0]) return null;
  const lat = Number(arr[0].lat);
  const lon = Number(arr[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  // Estimate timezone offset (default IST 5.5 for India bounding box)
  const isIndia = lat >= 6 && lat <= 37 && lon >= 68 && lon <= 98;
  const tz = isIndia ? 5.5 : Math.round((lon / 15) * 2) / 2;
  return {
    name: arr[0].display_name?.split(',').slice(0, 2).join(', ') || q,
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    tz,
  };
}
