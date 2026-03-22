import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { VertexAI } from "@google-cloud/vertexai";

admin.initializeApp();
const db = admin.firestore();

// Real credentials provided by the user
const project = 'pixel-meadow-studio';
const location = 'us-central1';

const vertexAI = new VertexAI({ project, location });
const generativeModel = vertexAI.getGenerativeModel({
  model: 'gemini-1.5-flash', 
});

export const classifyPlayerState = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }

  const uid = request.auth.uid;
  const telemetry = request.data.telemetry;

  if (!telemetry) {
    throw new HttpsError('invalid-argument', 'Telemetry data is required');
  }

  try {
    const prompt = `
      You are an AI specialized in evaluating "conscious computing" and mindful gameplay telemetry.
      Review the following player telemetry data from an arcade session:
      ${JSON.stringify(telemetry)}
      
      Determine their energetic state and classify them into exactly one of these Elements based on their playstyle:
      - "Water" (Efficient routing, minimal idle, calm)
      - "Fire" (Rapid clicks, fast/erratic movements)
      - "Earth" (Resilient, defensive, high idle/thoughtful pauses)
      - "Wind" (Sprawling evasion, sweeping movements)
      
      Respond with ONLY the Element name (Water, Fire, Earth, Wind).
    `;

    const chatResponse = await generativeModel.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });
    
    // Extract classification and handle any potential formatting issues
    let classification = chatResponse.response.candidates?.[0]?.content.parts[0]?.text?.trim().replace(/['"]/g, '');
    
    const validElements = ['Water', 'Fire', 'Earth', 'Wind'];
    const element = validElements.includes(classification as string) ? classification : 'Water';

    // Formulate the "Ancient Knowledge" fragment
    const fragment = {
      element,
      earnedAt: admin.firestore.FieldValue.serverTimestamp(),
      gameId: telemetry.gameId || 'Unknown',
      description: `Ancient Knowledge of ${element} earned through mindful play.`
    };

    // Save to Firestore securely (prevents client-side manipulation of fragments)
    await db.collection('users').doc(uid).collection('knowledge_fragments').add(fragment);

    return { 
      success: true, 
      element, 
      message: `You earned an Ancient Knowledge fragment of ${element}!` 
    };

  } catch (error) {
    console.error("Error classifying player state:", error);
    throw new HttpsError('internal', 'Failed to classify player state.');
  }
});
