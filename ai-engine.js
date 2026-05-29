/**
 * TRIP HELPER - OPERATIONAL LOGS PARSING & ANALYTICS ENGINE
 * Includes simulated NLP heuristic engine and online Gemini API pipeline.
 */
window.AIEngine = {

  /**
   * Process raw trip notes to generate a structured summary.
   * @param {string} notes Raw textual logs from driver/admin.
   * @param {string} customApiKey Optional Gemini API Key.
   * @returns {Promise<Object>} The compiled trip summary.
   */
  async processTripNotes(notes, customApiKey = null) {
    if (customApiKey) {
      try {
        return await this._queryGeminiApi(notes, customApiKey);
      } catch (error) {
        console.error("Gemini API call failed, falling back to simulated parser:", error);
        // Throw with a user-friendly error so app.js can show a notice, 
        // or optionally we let it fallback. Let's throw so the user knows, but allow manual fallback.
        throw error;
      }
    } else {
      // Fast simulated analysis
      return await this._runSimulatedHeuristics(notes);
    }
  },

  /**
   * Simulated heuristic-based parser.
   * Uses regular expressions and text pattern matchers to simulate advanced AI extraction.
   */
  async _runSimulatedHeuristics(notes) {
    // Artificial pipeline latency (800ms to 1200ms) to feel like real AI processing
    const delay = Math.random() * 400 + 800;
    await new Promise(resolve => setTimeout(resolve, delay));

    const cleaned = notes.toLowerCase();

    // 1. EXTRACT MILEAGE (regex)
    let distance = "150 miles"; // fallback default
    let distanceVal = 150;

    // Look for numbers followed by miles, mi, km, kilometers, etc.
    const milePatterns = [
      /(\d{1,4})\s*(?:miles|mile|mi)\b/i,
      /drove\s*(\d{1,4})\s*(?:miles|mile|mi)?\b/i,
      /(\d{1,4})\s*(?:kms|km|kilometers)\b/i
    ];

    for (let pattern of milePatterns) {
      const match = notes.match(pattern);
      if (match && match[1]) {
        distanceVal = parseInt(match[1], 10);
        distance = `${distanceVal} miles`;
        break;
      }
    }

    // 2. EXTRACT RATING (1-5)
    let rating = 4; // default to 4 stars (generally positive)

    const starMatch = notes.match(/(\d)\s*(?:-|\s)*(?:star|stars)\b/i);
    const fractionMatch = notes.match(/(\d)\s*\/\s*5\b/i);

    if (starMatch && starMatch[1]) {
      rating = Math.max(1, Math.min(5, parseInt(starMatch[1], 10)));
    } else if (fractionMatch && fractionMatch[1]) {
      rating = Math.max(1, Math.min(5, parseInt(fractionMatch[1], 10)));
    } else {
      // Heuristics based on lexicon sentiment
      const positiveWords = ["thrilled", "glowing", "perfect", "excellent", "awesome", "great", "extremely satisfied", "highly professional"];
      const normalWords = ["fine", "good", "satisfied", "happy", "okay", "on time", "normal"];
      const negativeWords = ["unhappy", "angry", "furious", "late", "damage", "smashed", "wet", "leak", "disappointed", "poor", "threatened", "chargeback", "complained"];

      let posCount = positiveWords.filter(w => cleaned.includes(w)).length;
      let negCount = negativeWords.filter(w => cleaned.includes(w)).length;
      let normCount = normalWords.filter(w => cleaned.includes(w)).length;

      if (negCount > 1) {
        rating = 1;
      } else if (negCount === 1) {
        rating = 2;
      } else if (posCount > 1) {
        rating = 5;
      } else if (normCount > 1) {
        rating = 4;
      } else {
        rating = 3; // Truly neutral
      }
    }

    // 3. SENTIMENT RATING MAPPING
    let sentiment = "Neutral";
    if (rating >= 4) sentiment = "Positive";
    if (rating <= 2) sentiment = "Negative";

    // 4. DETECT ISSUES
    const issueMap = [
      { keys: ["blizzard", "snow", "winter storm", "ice"], label: "Severe Weather Delay" },
      { keys: ["traffic", "gridlock", "congestion", "roadworks", "roadwork", "bumper-to-bumper"], label: "Traffic Route Delay" },
      { keys: ["late", "delayed", "delay"], label: "Delivery Time Delay" },
      { keys: ["tire", "puncture", "flat"], label: "Tire Securement / Damage" },
      { keys: ["seal", "rear door", "leak", "water ingress", "wet", "soaked"], label: "Rear Seal Integrity Leak" },
      { keys: ["damaged", "smashed", "broken", "crushed"], label: "Cargo Physical Damage" },
      { keys: ["coolant", "radiator", "overheating", "overheat", "temperature warning", "temp warning"], label: "Cooling System Anomaly" },
      { keys: ["chargeback", "dispute", "refusing to pay", "refund"], label: "Customer Billing Dispute" },
      { keys: ["straps", "securement", "loose", "strapping"], label: "Securement Gear Wear" }
    ];

    const issues = [];
    issueMap.forEach(item => {
      const hasKeyword = item.keys.some(key => cleaned.includes(key));
      if (hasKeyword && !issues.includes(item.label)) {
        issues.push(item.label);
      }
    });

    // 5. SYNTHESIZE NEXT ACTIONS
    const nextActions = [];
    const idSeed = Date.now();

    if (issues.includes("Tire Securement / Damage")) {
      nextActions.push({ id: `act_${idSeed}_t1`, text: "Schedule driver tyre inspection and tread-depth check", completed: false });
    }
    if (issues.includes("Cooling System Anomaly")) {
      nextActions.push({ id: `act_${idSeed}_c1`, text: "Schedule immediate radiator pressure test and coolant system flush", completed: false });
    }
    if (issues.includes("Rear Seal Integrity Leak")) {
      nextActions.push({ id: `act_${idSeed}_s1`, text: "Check rear door gasket seal and perform trailer water leak testing", completed: false });
    }
    if (issues.includes("Cargo Physical Damage")) {
      nextActions.push({ id: `act_${idSeed}_cg1`, text: "Initiate cargo damage review with the warehouse staging crew", completed: false });
    }
    if (issues.includes("Customer Billing Dispute") || sentiment === "Negative") {
      nextActions.push({ id: `act_${idSeed}_d1`, text: "Arrange manager follow-up call with customer billing coordinator", completed: false });
      nextActions.push({ id: `act_${idSeed}_d2`, text: "Initiate cargo freight insurance incident file", completed: false });
    }
    if (issues.includes("Securement Gear Wear")) {
      nextActions.push({ id: `act_${idSeed}_sg1`, text: "Inspect and replace worn cargo tie-down securement straps", completed: false });
    }
    if (issues.includes("Severe Weather Delay") || issues.includes("Traffic Route Delay")) {
      nextActions.push({ id: `act_${idSeed}_w1`, text: "Submit logbook driving waiver for force majeure transit delay", completed: false });
    }

    // Default Fallbacks if list is small or empty
    if (sentiment === "Positive" && rating === 5) {
      nextActions.push({ id: `act_${idSeed}_p1`, text: "Add preferred driver preference flag to customer client profile", completed: false });
      nextActions.push({ id: `act_${idSeed}_p2`, text: "Approve standard trip fuel surcharge reconciliation", completed: false });
    } else if (nextActions.length < 2) {
      nextActions.push({ id: `act_${idSeed}_def1`, text: "Verify driver Hours of Service (HOS) logs match gate times", completed: false });
      nextActions.push({ id: `act_${idSeed}_def2`, text: "Process dispatcher trip expense report and close log file", completed: false });
    }

    // Ensure we limit nextActions length to at most 4 items for layout comfort
    const finalActions = nextActions.slice(0, 4);

    // 6. EXTRACT ORIGIN AND DESTINATION (Route Trace)
    let origin = "Terminal Start";
    let destination = "Receiver Port";

    // A. Parse "from [City] to [City]"
    const fromToMatch = notes.match(/\bfrom\s+([a-zA-Z\s\.\-]{2,20})\s+to\s+([a-zA-Z\s\.\-]{2,20})\b/i);
    if (fromToMatch && fromToMatch[1] && fromToMatch[2]) {
      origin = cleanCityName(fromToMatch[1]);
      destination = cleanCityName(fromToMatch[2]);
    } else {
      // B. Parse "[City] to [City]" (typically capitalized route summaries)
      const cityToCityMatch = notes.match(/\b([A-Z][a-zA-Z\s\.\-]{1,19})\s+to\s+([A-Z][a-zA-Z\s\.\-]{1,19})\b/);
      if (cityToCityMatch && cityToCityMatch[1] && cityToCityMatch[2]) {
        origin = cleanCityName(cityToCityMatch[1]);
        destination = cleanCityName(cityToCityMatch[2]);
      }
    }

    function cleanCityName(name) {
      let cleaned = name.trim();
      // Remove common trailer words to keep it as a clean city name
      cleaned = cleaned.replace(/\b(terminal|docks|warehouse|distribution|distributor|center|city|route|run|hub|depot|station|pass)\b/gi, '').trim();
      return cleaned.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    return {
      origin,
      destination,
      distance,
      distanceVal,
      rating,
      sentiment,
      issues,
      nextActions: finalActions
    };
  },

  /**
   * Google Gemini Live API Pipeline
   */
  async _queryGeminiApi(notes, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const systemInstructions = `You are a logistics operations analyzer. You are provided with raw notes from truck drivers or dispatchers. 
    Analyze the text and respond with a STRICT JSON object representing the summary of the trip.
    
    You must extract:
    - origin: The starting city/location (e.g. 'Chicago', 'Seattle'). If none is mentioned, output 'Terminal Start'.
    - destination: The ending city/location (e.g. 'Philadelphia', 'Portland'). If none is mentioned, output 'Receiver Port'.
    - distance: The total distance driven as a string (e.g. '300 miles', '175 miles', 'Not specified').
    - rating: The customer satisfaction rating as an integer from 1 to 5 (look for rating terms or infer: 5 = exceptional/early, 3 = delayed/weather, 1 = water leak/cargo damage/angry).
    - sentiment: A string showing the customer's sentiment. Strictly choose one of: 'Positive', 'Neutral', 'Negative'.
    - issues: An array of strings representing operational issues, obstacles, delays, or alerts found (e.g., ['Tire Leak', 'Heavy Storm Delay', 'Rear Door Seal Leak', 'Damaged Cargo']). If no issues occurred, provide an empty array [].
    - nextActions: An array of strings representing concrete logistics follow-ups, fleet maintenance, or customer billing steps that the fleet owner needs to do (e.g., 'Schedule radiator pressure check', 'Process delay waiver'). Provide 2 to 4 action items.
    
    Sticking strictly to the JSON schema, do not include markdown blocks or any text other than the clean JSON string.`;

    const requestBody = {
      contents: [{
        parts: [{
          text: `Notes to analyze:\n"""\n${notes}\n"""`
        }]
      }],
      systemInstruction: {
        parts: [{
          text: systemInstructions
        }]
      },
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            origin: { type: "STRING", description: "The starting city or terminal, e.g. 'Chicago'" },
            destination: { type: "STRING", description: "The ending city or receiver, e.g. 'Philadelphia'" },
            distance: { type: "STRING", description: "Distance driven as a string with unit, e.g. '300 miles'" },
            rating: { type: "INTEGER", description: "Customer satisfaction rating from 1 to 5" },
            sentiment: { type: "STRING", enum: ["Positive", "Neutral", "Negative"], description: "Overall customer feedback sentiment" },
            issues: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "Array of detected logistics issues, road blocks, or mechanical errors. Empty if none."
            },
            nextActions: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "Action-oriented list of follow-ups, maintenance tasks, or financial actions required."
            }
          },
          required: ["origin", "destination", "distance", "rating", "sentiment", "issues", "nextActions"]
        }
      }
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg = errData.error?.message || `HTTP ${response.status}`;
      throw new Error(`Gemini API connection error: ${errMsg}`);
    }

    const resData = await response.json();
    const responseText = resData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error("Empty response received from Gemini API.");
    }

    const parsedJson = JSON.parse(responseText.trim());

    // Extract numerical value from distance for analytics calculations
    let distanceVal = 150;
    const distanceDigits = parsedJson.distance.match(/\d+/);
    if (distanceDigits) {
      distanceVal = parseInt(distanceDigits[0], 10);
    }

    // Convert string array of nextActions to structured array with IDs
    const idSeed = Date.now();
    const structuredActions = (parsedJson.nextActions || []).map((actionText, index) => {
      return {
        id: `act_${idSeed}_g${index}`,
        text: actionText,
        completed: false
      };
    });

    return {
      origin: parsedJson.origin || "Terminal Start",
      destination: parsedJson.destination || "Receiver Port",
      distance: parsedJson.distance || "Not specified",
      distanceVal: distanceVal,
      rating: Math.max(1, Math.min(5, parsedJson.rating || 3)),
      sentiment: parsedJson.sentiment || "Neutral",
      issues: parsedJson.issues || [],
      nextActions: structuredActions
    };
  },

  /**
   * Quick connection tester for Settings tab.
   */
  async testConnection(apiKey) {
    const testNotes = "Drove 120 miles. Delivered successfully on time. Customer gave a 5-star review.";
    try {
      const summary = await this._queryGeminiApi(testNotes, apiKey);
      return { success: true, rating: summary.rating };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

};
