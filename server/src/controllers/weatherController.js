import axios from 'axios';

// Deterministic hash function to make mock weather consistent for the same location
const hashCode = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

// Generates simulated weather info based on location name
const generateMockWeather = (location) => {
  const hash = hashCode(location.toLowerCase());
  
  // Decide temperature range based on location keywords or hash
  let baseTemp = 18; // Default mild
  let desc = 'Partly Cloudy';
  let icon = '03d'; // OpenWeatherMap icon code equivalent

  const lowerLoc = location.toLowerCase();
  if (lowerLoc.includes('beach') || lowerLoc.includes('bali') || lowerLoc.includes('thailand') || lowerLoc.includes('goa') || lowerLoc.includes('egypt') || lowerLoc.includes('sahara') || lowerLoc.includes('hawaii')) {
    baseTemp = 28 + (hash % 6); // 28 - 33 C
    const conditions = ['Sunny', 'Clear Sky', 'Light Breeze'];
    desc = conditions[hash % conditions.length];
    icon = desc === 'Sunny' || desc === 'Clear Sky' ? '01d' : '02d';
  } else if (lowerLoc.includes('mountain') || lowerLoc.includes('swiss') || lowerLoc.includes('alps') || lowerLoc.includes('himalaya') || lowerLoc.includes('iceland') || lowerLoc.includes('winter') || lowerLoc.includes('canada')) {
    baseTemp = -2 + (hash % 10); // -2 - 7 C
    const conditions = ['Snowy', 'Foggy', 'Overcast', 'Freezing Clear'];
    desc = conditions[hash % conditions.length];
    icon = desc === 'Snowy' ? '13d' : '50d';
  } else if (lowerLoc.includes('london') || lowerLoc.includes('rain') || lowerLoc.includes('seattle') || lowerLoc.includes('scotland')) {
    baseTemp = 10 + (hash % 6); // 10 - 15 C
    const conditions = ['Light Rain', 'Showers', 'Drizzle', 'Overcast'];
    desc = conditions[hash % conditions.length];
    icon = '09d';
  } else {
    // General random-deterministic
    baseTemp = 15 + (hash % 12); // 15 - 26 C
    const conditions = ['Clear Sky', 'Few Clouds', 'Scattered Clouds', 'Broken Clouds', 'Light Rain'];
    desc = conditions[hash % conditions.length];
    const icons = ['01d', '02d', '03d', '04d', '10d'];
    icon = icons[hash % icons.length];
  }

  const humidity = 40 + (hash % 45); // 40% - 85%
  const windSpeed = (2.5 + (hash % 120) / 10).toFixed(1); // 2.5 - 14.5 m/s

  return {
    temp: Math.round(baseTemp),
    description: desc,
    humidity: humidity,
    wind_speed: parseFloat(windSpeed),
    icon: icon,
    is_mock: true,
  };
};

// @desc    Get current weather for a location
// @route   GET /api/weather
// @access  Public
export const getWeather = async (req, res, next) => {
  try {
    const { location } = req.query;

    if (!location) {
      res.status(400);
      throw new Error('Location query parameter is required');
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      const weather = generateMockWeather(location);
      return res.status(200).json(weather);
    }

    // Call OpenWeatherMap API
    const encodedLocation = encodeURIComponent(location);
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodedLocation}&appid=${apiKey}&units=metric`;

    const response = await axios.get(url);
    const data = response.data;

    const weather = {
      temp: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      wind_speed: data.wind.speed,
      icon: data.weather[0].icon,
      is_mock: false,
    };

    res.status(200).json(weather);
  } catch (error) {
    console.error('Weather API error:', error.message);
    // Silent fallback to mock data on error (e.g. rate limit, city not found)
    const { location } = req.query;
    const weather = generateMockWeather(location);
    res.status(200).json(weather);
  }
};
