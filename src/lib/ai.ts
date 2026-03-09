import { getVenues, getCrowdData } from "@/lib/api";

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
      const venueCrowd = crowdData.filter(
        (cd: any) => cd.venue_id === venue.id
      );

      if (venueCrowd.length > 0) {
        const totalPeople = venueCrowd.reduce(
          (acc: number, cd: any) => acc + (cd.detected_count ?? 0),
          0
        );

        const predictedDensity =
          venue.capacity > 0 ? totalPeople / venue.capacity : 0;

        predictions.push({
          venueId: venue.id,
          predictedDensity,
        });
      }
    }

    return predictions;
  } catch (error) {
    console.error("Error predicting crowd density:", error);
    return [];
  }
}

export async function assessRisk(): Promise<RiskAssessmentResult[]> {
  try {
    const predictions = await predictCrowdDensity();

    const assessments: RiskAssessmentResult[] = [];

    for (const p of predictions) {
      const density = p.predictedDensity;

      const riskScore = density * 10; // simplified risk formula

      const riskLevel =
        riskScore < 2
          ? "Low"
          : riskScore < 4
          ? "Medium"
          : riskScore < 7
          ? "High"
          : "Critical";

      assessments.push({
        venueId: p.venueId,
        riskScore,
        riskLevel,
      });
    }

    return assessments;
  } catch (error) {
    console.error("Error assessing risk:", error);
    return [];
  }
}
