require("dotenv").config();
const express = require("express");
const cors = require("cors");


const { GoogleGenerativeAI } = require("@google/generative-ai");


const app = express();

app.use(cors());
app.use(express.json());


// ===============================
// GEMINI AI SETUP
// ===============================
const genAI = new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
);
const model = genAI.getGenerativeModel({
    model: "models/gemini-pro"
});



// ===============================
// SAFETY DATABASE
// ===============================

const safetyData = {

    delhi: {
        risk: "High",
        safeAreas: [
            "Connaught Place",
            "Dwarka",
            "Saket"
        ],
        advice:
        "Avoid isolated places at night and prefer trusted transport."
    },

    mumbai: {
        risk: "Medium",
        safeAreas: [
            "Powai",
            "Bandra",
            "Andheri"
        ],
        advice:
        "Stay alert in crowded tourist places."
    },

    bangalore: {
        risk: "Medium",
        safeAreas: [
            "Indiranagar",
            "Whitefield",
            "Jayanagar"
        ],
        advice:
        "Use trusted cabs and avoid isolated roads late at night."
    },

    hyderabad: {
        risk: "Medium",
        safeAreas: [
            "Hitech City",
            "Banjara Hills"
        ],
        advice:
        "Avoid isolated areas and stay connected during night travel."
    },

    chennai: {
        risk: "Low",
        safeAreas: [
            "Adyar",
            "T Nagar"
        ],
        advice:
        "Keep emergency contacts ready and use trusted transport."
    },

    kolkata: {
        risk: "Low",
        safeAreas: [
            "Salt Lake",
            "Park Street"
        ],
        advice:
        "Generally safer but stay cautious at night."
    },

    jaipur: {
        risk: "Low",
        safeAreas: [
            "Malviya Nagar",
            "Vaishali Nagar"
        ],
        advice:
        "Stay careful in crowded tourist markets."
    },

    goa: {
        risk: "Medium",
        safeAreas: [
            "Panaji",
            "Dona Paula"
        ],
        advice:
        "Beware of tourist scams and avoid isolated beaches at night."
    }

};


    


// ===============================
//  GEMINI AI FUNCTION
// ===============================

async function getAISuggestion(userInput) {

    const model = genAI.getGenerativeModel({
        model: "gemini-pro"
    });

    const prompt = `
    Give short and practical travel safety advice for:
    ${userInput}

    Keep it beginner-friendly.
    `;

    const result = await model.generateContent(prompt);

    return result.response.text();
}


// ===============================
// API ROUTE
// ===============================
app.post("/get-advice", async (req, res) => {
    try {
        let input = req.body.input
            .toLowerCase()
            .trim()
            .replace(/\s/g, "");

        let cityName = Object.keys(safetyData).find(city => {
            let cityClean = city.toLowerCase().replace(/\s/g, "");
            return input.includes(cityClean);
        });
        // =========================
        // AI SUGGESTION
        // =========================
        let aiAdvice = "AI suggestion currently unavailable.";

        try {
            aiAdvice = await getAISuggestion(input);
        } catch (error) {
            console.log("Gemini Error:", error.message);
        }

        // =========================
        // IF CITY FOUND
        // =========================
        if (cityName) {
            let city = safetyData[cityName];

            return res.json({
                advice: `
⚠️ Risk Level: ${city.risk}

✅ Safer Areas:
${city.safeAreas.join(", ")}

💡 Local Advice:
${city.advice}

🤖 AI Suggestion:
${aiAdvice}
                `
            });
        }

        // =========================
        // IF CITY NOT FOUND
        // =========================
        else {
            return res.json({
                advice: `
⚠️ No specific local database found.

🤖 AI Suggestion:
${aiAdvice}
                `
            });
        }

    } catch (error) {
        console.log("FULL ERROR:", error);

        return res.json({
            advice: "⚠️ AI error occurred. Please try again."
        });
    }
});




// ===============================
// SERVER START
// ===============================

app.listen(5000, () => {
    console.log("🔥 AI Server running at http://localhost:5000");
});