import { getVenues, getCrowdData } from "@/lib/api";
import { VenueRow, CrowdDataRow } from "@/types";

interface PredictionResult {
  venueId: string;
  predictedDensity: number;
}

interface RiskAssessmentResult {
  venueId: string;
  riskScore: number;
  riskLevel: "Low" | "Medium" | "High" | "Critical";
}

export async function predictCrowdDensity(): Promise<PredictionResult[]> {
  try {
    const venues = await getVenues();
    const crowdData = await getCrowdData();

    const predictions: PredictionResult[] = [];

    for (const venue of venues) {
      const venueCrowdData = crowdData.filter(cd => cd.venue_id === venue.id);
      if (venueCrowdData.length > 0) {
        // Simple prediction logic (replace with actual AI model)
        const totalPeople = venueCrowdData.reduce((acc, cd) => acc + cd.people_count, 0);
        const predictedDensity = totalPeople / venue.capacity;
        predictions.push({ venueId: venue.id, predictedDensity });
      }
    }

    return predictions;
  } catch (error) {
    console.error("Error predicting crowd density:", error);
    throw error;
  }
}

export async function assessRisk(): Promise<RiskAssessmentResult[]> {
  try {
    const venues = await getVenues();
    const crowdData = await getCrowdDensity();

    const assessments: RiskAssessmentResult[] = [];

    for (const venue of venues) {
      const venueCrowdData = crowdData.find(cd => cd.venue_id === venue.id);
      if (venueCrowdData) {
        // Simple risk assessment logic (replace with actual AI model)
        const density = venueCrowdData.predictedDensity;
        const growthRate = 0.1; // Placeholder value
        const holidayFactor = 0.5; // Placeholder value
        const weatherFactor = 0.3; // Placeholder value

        const riskScore = (density * growthRate) / (venue.capacity * holidayFactor * weatherFactor);
        const riskLevel = riskScore < 1 ? "Low" : riskScore < 2 ? "Medium" : riskScore < 3 ? "High" : "Critical";

        assessments.push({ venueId: venue.id, riskScore, riskLevel });
      }
    }

    return assessments;
  } catch (error) {
    console.error("Error assessing risk:", error);
    throw error;
  }
}
