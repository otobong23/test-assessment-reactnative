export const mockHealthData: HealthData = {
  user: {
    name: "David",
    date: "Thursday, June 26, 2025"
  },
  checkIn: {
    generalWellbeing: {
      symptoms: ["Fever", "Fatigue"],
      energyLevel: "more",
      additionalNotes: "I'm not feeling too good"
    },
    physicalSymptoms: {
      symptoms: ["Fever", "Fatigue"],
      energyLevel: "more", 
      additionalNotes: "I'm not feeling too good"
    },
    dailyFunctionality: {
      symptoms: ["Fever", "Fatigue"],
      energyLevel: "more",
      additionalNotes: "I'm not feeling too good"
    }
  },
  vitalSigns: {
    heartRate: 72,
    hrv: 45,
    sleep: "7h 32m",
    steps: 8247
  },
  healthStatus: {
    status: "You May Be Unwell",
    confidence: 49,
    prediction: "unwell"
  },
  aiInsights: "Based on your response, you may need rest and stress management. Consider getting adequate sleep, staying hydrated and perhaps consulting with a healthcare provider if symptoms persist. Your elevated stress levels combined with physical symptoms suggest your body may be telling you to slow down."
};