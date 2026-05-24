import axios from 'axios';

// Local Fallback Caption Generator
const generateLocalCaption = (location, country, category, description) => {
  const hashtags = `#travel #wanderlust #explore #${category.toLowerCase()} #${location.replace(/\s+/g, '')}`;
  const templates = [
    `Wanderlust checked. Currently soaking in the beauty of ${location}, ${country}! 🌍✨ ${hashtags}`,
    `Collect moments, not things. Unforgettable experiences here in ${location}. 🗺️❤️ ${hashtags}`,
    `Finding paradise wherever I go, but ${location} has a special piece of my heart. 🏔️🏖️ ${hashtags}`,
    `From ${location} with love. Exploring this beautiful world, one story at a time. 🌟🚗 ${hashtags}`,
    `Adventures in ${location}, ${country}. Living life in full color! 🎨✈️ ${hashtags}`,
  ];
  const randomIndex = Math.floor(Math.random() * templates.length);
  return templates[randomIndex];
};

// Local Fallback Summary Generator
const generateLocalSummary = (title, location, country, category, description) => {
  return `A scenic ${category.toLowerCase()} journey to ${location}, ${country}. Highlighted by the story "${title}": "${description.slice(0, 150)}..." A memorable experience capturing the essence of local exploration and visual wonders.`;
};

// Local Fallback Story Beautifier
const generateLocalBeautifiedStory = (text) => {
  const variations = [
    `The air was crisp and the path ahead was full of promise. As I set out, I realized that ${text.toLowerCase()}, turning a simple excursion into a series of beautiful, lasting memories. Every corner revealed something new, and the local hospitality was truly inspiring.`,
    `A journey is best measured in friends, rather than miles. Reflecting on this, I recall how ${text.toLowerCase()}. The sunset cast a golden glow over the horizon, painting a picture that no camera could truly capture. It was a moment of absolute serenity.`,
    `Stepping off the beaten path is always rewarding. It reminds me of when ${text.toLowerCase()}. There is something magical about exploring a destination with open eyes and an open heart, gathering stories that will be told for years to come.`
  ];
  const idx = Math.floor(Math.random() * variations.length);
  return variations[idx];
};

// Local Fallback Trip Planner
const generateLocalTripPlan = (destination, budget, days, type) => {
  const itinerary = [];
  for (let i = 1; i <= days; i++) {
    itinerary.push({
      day: i,
      title: `Day ${i}: Exploring ${destination}`,
      activities: [
        `Morning: City highlights tour tailored to a ${budget.toLowerCase()} budget.`,
        `Afternoon: Local food tour and cultural sights (Perfect for ${type.toLowerCase()} travelers).`,
        `Evening: Sunset walk and relaxation in the center of ${destination}.`
      ]
    });
  }
  return {
    destination,
    budget,
    days,
    type,
    itinerary,
    recommendations: [
      "Carry local currency for smaller street vendors.",
      "Wear comfortable walking shoes.",
      "Respect local dress codes at religious sites."
    ]
  };
};

// @desc    Generate an AI travel caption
// @route   POST /api/ai/caption
// @access  Private
export const generateCaption = async (req, res, next) => {
  try {
    const { location, country, category, keywords } = req.body;

    if (!location || !country || !category) {
      res.status(400);
      throw new Error('Location, country, and category are required');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const fallback = generateLocalCaption(location, country, category, keywords || '');
      return res.status(200).json({ caption: fallback, source: 'local_fallback' });
    }

    const prompt = `Write a short, engaging, and creative travel social media caption for a post about visiting ${location}, ${country}. Category: ${category}. Optional context/keywords: ${keywords || ''}. Include appropriate emojis and relevant travel hashtags. Keep it under 3 sentences.`;
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await axios.post(geminiUrl, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const caption = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 
                    generateLocalCaption(location, country, category, keywords || '');

    res.status(200).json({ caption, source: 'gemini' });
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    const { location, country, category, keywords } = req.body;
    const fallback = generateLocalCaption(location, country, category, keywords || '');
    res.status(200).json({ caption: fallback, source: 'local_fallback_on_error', error: error.message });
  }
};

// @desc    Generate an AI travel summary
// @route   POST /api/ai/summary
// @access  Private
export const generateSummary = async (req, res, next) => {
  try {
    const { title, location, country, category, description } = req.body;

    if (!title || !location || !country || !description) {
      res.status(400);
      throw new Error('Title, location, country, and description are required');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const fallback = generateLocalSummary(title, location, country, category || 'general', description);
      return res.status(200).json({ summary: fallback, source: 'local_fallback' });
    }

    const prompt = `Create a highly professional and engaging travel summary for a blog post titled "${title}", located in ${location}, ${country}. Description: "${description}". Keep the summary concise (around 2-3 sentences), summarizing the experience and the main takeaways.`;
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await axios.post(geminiUrl, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const summary = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 
                    generateLocalSummary(title, location, country, category || 'general', description);

    res.status(200).json({ summary, source: 'gemini' });
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    const { title, location, country, category, description } = req.body;
    const fallback = generateLocalSummary(title, location, country, category || 'general', description);
    res.status(200).json({ summary: fallback, source: 'local_fallback_on_error', error: error.message });
  }
};

// @desc    Beautify basic story text
// @route   POST /api/ai/beautify
// @access  Private
export const beautifyStory = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      res.status(400);
      throw new Error('Text to beautify is required');
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      const beautified = generateLocalBeautifiedStory(text);
      return res.status(200).json({ beautified, source: 'local_fallback' });
    }

    const prompt = `Convert the following basic text into a beautiful, engaging, and professional travel storyteller narrative. Raw text: "${text}". Keep it descriptive, inspiring, and rich, around 100-200 words.`;
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await axios.post(geminiUrl, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const beautified = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || 
                       generateLocalBeautifiedStory(text);

    res.status(200).json({ beautified, source: 'gemini' });
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    const { text } = req.body;
    const fallback = generateLocalBeautifiedStory(text);
    res.status(200).json({ beautified: fallback, source: 'local_fallback_on_error', error: error.message });
  }
};

// @desc    Generate a trip planner itinerary
// @route   POST /api/ai/plan
// @access  Private
export const planTrip = async (req, res, next) => {
  try {
    const { destination, budget, days, type } = req.body;

    if (!destination || !budget || !days || !type) {
      res.status(400);
      throw new Error('Destination, budget, days, and type are required');
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const daysInt = parseInt(days);

    if (!apiKey) {
      const plan = generateLocalTripPlan(destination, budget, daysInt, type);
      return res.status(200).json({ plan, source: 'local_fallback' });
    }

    const prompt = `Generate a detailed day-by-day travel itinerary for a ${daysInt}-day trip to ${destination}. The budget level is ${budget} and the travel style/mood is ${type}. Respond in JSON format only (no markdown code blocks, just raw JSON text) with this structure:
{
  "destination": "${destination}",
  "budget": "${budget}",
  "days": ${daysInt},
  "type": "${type}",
  "itinerary": [
    {
      "day": 1,
      "title": "Day 1: Title of activities",
      "activities": ["Activity 1 details", "Activity 2 details", "Activity 3 details"]
    }
  ],
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"]
}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await axios.post(geminiUrl, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    
    // Clean potential markdown wrap
    let cleanJson = rawText;
    if (cleanJson.startsWith('```json')) {
      cleanJson = cleanJson.slice(7, -3).trim();
    } else if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.slice(3, -3).trim();
    }

    try {
      const parsedPlan = JSON.parse(cleanJson);
      res.status(200).json({ plan: parsedPlan, source: 'gemini' });
    } catch (parseError) {
      console.error('JSON parsing failed from Gemini response, raw content was:', rawText);
      const fallback = generateLocalTripPlan(destination, budget, daysInt, type);
      res.status(200).json({ plan: fallback, source: 'local_fallback_on_parse_error' });
    }
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    const { destination, budget, days, type } = req.body;
    const fallback = generateLocalTripPlan(destination, budget, parseInt(days), type);
    res.status(200).json({ plan: fallback, source: 'local_fallback_on_error', error: error.message });
  }
};
