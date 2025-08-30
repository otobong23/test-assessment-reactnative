
interface HealthData {
   user: {
      name: string;
      date: string;
   };
   checkIn: {
      generalWellbeing: {
         symptoms: string[];
         energyLevel: 'more' | 'less' | 'no-change';
         additionalNotes: string;
      };
      physicalSymptoms: {
         symptoms: string[];
         energyLevel: 'more' | 'less' | 'no-change';
         additionalNotes: string;
      };
      dailyFunctionality: {
         symptoms: string[];
         energyLevel: 'more' | 'less' | 'no-change';
         additionalNotes: string;
      };
   };
   vitalSigns: {
      heartRate: number;
      hrv: number;
      sleep: string;
      steps: number;
   };
   healthStatus: {
      status: string;
      confidence: number;
      prediction: 'well' | 'unwell';
   };
   aiInsights: string;
}