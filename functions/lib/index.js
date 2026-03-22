"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyPlayerState = void 0;
const https_1 = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const vertexai_1 = require("@google-cloud/vertexai");
admin.initializeApp();
const db = admin.firestore();
// Real credentials provided by the user
const project = 'pixel-meadow-studio';
const location = 'us-central1';
const vertexAI = new vertexai_1.VertexAI({ project, location });
const generativeModel = vertexAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
});
exports.classifyPlayerState = (0, https_1.onCall)(async (request) => {
    var _a, _b, _c, _d;
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const uid = request.auth.uid;
    const telemetry = request.data.telemetry;
    if (!telemetry) {
        throw new https_1.HttpsError('invalid-argument', 'Telemetry data is required');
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
        let classification = (_d = (_c = (_b = (_a = chatResponse.response.candidates) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.content.parts[0]) === null || _c === void 0 ? void 0 : _c.text) === null || _d === void 0 ? void 0 : _d.trim().replace(/['"]/g, '');
        const validElements = ['Water', 'Fire', 'Earth', 'Wind'];
        const element = validElements.includes(classification) ? classification : 'Water';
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
    }
    catch (error) {
        console.error("Error classifying player state:", error);
        throw new https_1.HttpsError('internal', 'Failed to classify player state.');
    }
});
//# sourceMappingURL=index.js.map