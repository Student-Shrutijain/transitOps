const express = require('express');
const router = express.Router();

// Helper to call Gemini API
async function callGemini(prompt, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      ...(mimeType ? { generationConfig: { responseMimeType: mimeType } } : {})
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('No content returned from Gemini');
  }
  return text;
}

// POST /api/ai/recommend
router.post('/recommend', async (req, res) => {
  const { cargoWeight, vehicles, drivers } = req.body;
  const weight = Number(cargoWeight || 0);

  const hasApiKey = !!process.env.GEMINI_API_KEY;

  if (hasApiKey) {
    try {
      const prompt = `You are a fleet routing assistant.
Given a cargo weight of ${weight} kg, select the best vehicle from this list:
${JSON.stringify(vehicles.map(v => ({ id: v._id, plateNumber: v.plateNumber, model: v.model, status: v.status, fuelType: v.fuelType })))}
and select the best driver from this list:
${JSON.stringify(drivers.map(d => ({ id: d._id, name: d.name, status: d.status, vehicleCategory: d.vehicleCategory })))}

Rules:
1. Match the vehicle's capacity/type to the cargo weight (e.g. Maruti Suzuki Super Carry / Omni for lighter loads under 800kg, Mahindra Bolero for medium loads 800kg-2000kg, Mahindra Blazo/BharatBenz/Tata Prima for heavy loads above 2000kg).
2. Choose a vehicle and driver that are currently "Available". If no available match exists, pick the next best option.
3. Recommend a driver whose vehicleCategory fits the vehicle type (e.g., if heavy truck, prefer Truck driver).

Return ONLY a JSON object:
{
  "vehicleId": "MongoDB ID of recommended vehicle",
  "driverId": "MongoDB ID of recommended driver",
  "reasoning": "A short 1-2 sentence explanation of why they were recommended"
}
Do not wrap in markdown. Return raw JSON.`;

      const responseText = await callGemini(prompt, 'application/json');
      const recommendation = JSON.parse(responseText);
      return res.json({ ...recommendation, isAi: true });
    } catch (err) {
      console.error('AI Recommendation failed, falling back to rule-based:', err.message);
    }
  }

  // Fallback Rule-Based Recommendation
  let recommendedVehicle = null;
  let recommendedDriver = null;
  let reasoning = '';

  const availableVehicles = vehicles.filter(v => v.status === 'Available' || v.status === 'Active');
  const availableDrivers = drivers.filter(d => d.status === 'Available');

  if (availableVehicles.length > 0) {
    // Categorize vehicles
    const lowerModel = (m) => (m || '').toLowerCase();
    const isHeavy = (v) => lowerModel(v.model).includes('blazo') || lowerModel(v.model).includes('benz') || lowerModel(v.model).includes('prima') || lowerModel(v.model).includes('truck');
    const isMedium = (v) => lowerModel(v.model).includes('bolero') || lowerModel(v.model).includes('sprinter');
    const isSmall = (v) => lowerModel(v.model).includes('omni') || lowerModel(v.model).includes('carry') || lowerModel(v.model).includes('car');

    let targetVehicles = [];
    if (weight <= 800) {
      targetVehicles = availableVehicles.filter(isSmall);
      reasoning = `Light cargo (${weight} kg) is best suited for small fuel-efficient utility vehicles.`;
    } else if (weight <= 2000) {
      targetVehicles = availableVehicles.filter(isMedium);
      reasoning = `Medium cargo (${weight} kg) is best carried by mid-range transport trucks like the Bolero.`;
    } else {
      targetVehicles = availableVehicles.filter(isHeavy);
      reasoning = `Heavy cargo (${weight} kg) requires a heavy-duty commercial carrier like the Blazo/BharatBenz.`;
    }

    if (targetVehicles.length > 0) {
      recommendedVehicle = targetVehicles[0];
    } else {
      recommendedVehicle = availableVehicles[0];
      reasoning = `Selected first available vehicle (${recommendedVehicle.model}) as no ideal class vehicle was free for ${weight} kg.`;
    }
  }

  if (availableDrivers.length > 0) {
    if (recommendedVehicle) {
      const isHeavyVeh = (m) => (m || '').toLowerCase().includes('blazo') || (m || '').toLowerCase().includes('benz') || (m || '').toLowerCase().includes('prima');
      const preferredCategory = isHeavyVeh(recommendedVehicle.model) ? 'Truck' : 'Van';
      const matchingDrivers = availableDrivers.filter(d => d.vehicleCategory === preferredCategory);
      recommendedDriver = matchingDrivers.length > 0 ? matchingDrivers[0] : availableDrivers[0];
    } else {
      recommendedDriver = availableDrivers[0];
    }
  }

  res.json({
    vehicleId: recommendedVehicle ? recommendedVehicle._id : null,
    driverId: recommendedDriver ? recommendedDriver._id : null,
    reasoning: reasoning || 'First available vehicle/driver recommended.',
    isAi: false,
    needsKey: !hasApiKey
  });
});

// POST /api/ai/copilot
router.post('/copilot', async (req, res) => {
  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({
      response: `To enable the AI Copilot, please get a free Gemini API Key from Google AI Studio (https://aistudio.google.com/) and add it to your server's .env file:
      
GEMINI_API_KEY=your_key_here`,
      needsKey: true
    });
  }

  try {
    const prompt = `You are the TransitOps AI Copilot, an expert assistant in logistics, fleet management, and driver routing.
The user is asking: "${message}".
Please answer their question in a helpful, concise, and professional manner. You can suggest vehicle categories, maintenance schedules, or how to solve routing issues. Use markdown formatting.`;

    const text = await callGemini(prompt);
    res.json({ response: text, isAi: true });
  } catch (err) {
    console.error('Copilot error:', err.message);
    const isQuota = err.message.includes('429') || err.message.includes('RESOURCE_EXHAUSTED') || err.message.includes('quota');
    const isNotFound = err.message.includes('404') || err.message.includes('NOT_FOUND');
    let friendlyMsg = 'I encountered an error. Please try again in a moment.';
    if (isQuota) {
      friendlyMsg = '⚠️ Your free Gemini API quota has been exceeded for today (limit: 20 requests/day on the free tier). Your quota resets daily. Please wait until tomorrow or upgrade your Google AI Studio plan at https://aistudio.google.com/ to increase limits.';
    } else if (isNotFound) {
      friendlyMsg = '⚠️ The AI model is temporarily unavailable. Please try again.';
    }
    res.json({ response: friendlyMsg, isAi: false, quotaExceeded: isQuota });
  }
});

module.exports = router;
