
// Show selected farming tool

function showSection(id) {

    const sections = [
        "crop-section",
        "disease-section",
        "weather-section",
        "fertilizer-section",
        "irrigation-section"
    ];

    sections.forEach(function(sectionId) {
        document.getElementById(sectionId).hidden =
            sectionId !== id;
    });

    document.getElementById(id).scrollIntoView({
        behavior: "smooth"
    });
}


// Crop Recommendation

document.getElementById("cropForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const temp = Number(
        document.getElementById("temperature").value
    );

    const humidity = Number(
        document.getElementById("humidity").value
    );

    const rain = Number(
        document.getElementById("rainfall").value
    );

    let crop = "";

    if (rain >= 150 && humidity >= 70 &&
        temp >= 20 && temp <= 35) {

        crop = "Rice";

    } else if (rain < 100 &&
               temp >= 15 && temp <= 30) {

        crop = "Wheat";

    } else if (rain >= 50 && rain < 150 &&
               temp >= 20 && temp <= 35) {

        crop = "Maize";

    } else if (rain >= 80 &&
               temp >= 25 && temp <= 35) {

        crop = "Cotton";

    } else {

        crop = "Consult a local agricultural expert";
    }

    document.getElementById("result").innerText =
        "🌾 Suggested Crop: " + crop;
});


// Plant Leaf Analysis

let leafPhoto = null;
let currentUpload = 0;

document.getElementById("leafImage")
.addEventListener("change", function(event) {

    const file = event.target.files[0];
    const preview = document.getElementById("preview");
    const result = document.getElementById("diseaseResult");

    const uploadId = ++currentUpload;

    leafPhoto = null;
    preview.hidden = true;
    result.innerText = "";

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function() {

        const img = new Image();

        img.onload = function() {

            if (uploadId !== currentUpload) return;

            leafPhoto = img;
            preview.src = img.src;
            preview.hidden = false;
        };

        img.onerror = function() {
            result.innerText = "Unable to read image.";
        };

        img.src = reader.result;
    };

    reader.onerror = function() {
        result.innerText = "Error loading image.";
    };

    reader.readAsDataURL(file);
});


function analyzeLeaf() {

    const result = document.getElementById("diseaseResult");

    if (!leafPhoto) {
        result.innerText = "Please upload a leaf image first.";
        return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = 100;
    canvas.height = 100;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(leafPhoto, 0, 0, 100, 100);

    const pixels = ctx.getImageData(0, 0, 100, 100).data;

    let brown = 0;
    let green = 0;

    for (let i = 0; i < pixels.length; i += 4) {

        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];

        if (pixels[i + 3] < 128) continue;

        if (g > r && g > b) {
            green++;
        }

        if (r > g && g > b && r < 200) {
            brown++;
        }
    }

    if (green + brown === 0) {

        result.innerText = "No clear leaf colors detected.";

    } else if (brown / (green + brown) > 0.2) {

        result.innerText =
            "Possible leaf discoloration. Expert inspection needed.";

    } else {

        result.innerText =
            "Mostly green colors detected. No diagnosis confirmed.";
    }
}


// Live Weather Information

let weatherRequest = 0;

document.getElementById("weatherForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = document.getElementById("city").value.trim();
    const result = document.getElementById("weatherResult");

    const requestId = ++weatherRequest;

    if (!city) {
        result.textContent = "Enter a city name.";
        return;
    }

    result.textContent = "Loading weather information...";

    try {

        const geoResponse = await fetch(
            "https://geocoding-api.open-meteo.com/v1/search?name="
            + encodeURIComponent(city)
            + "&count=1&language=en"
        );

        if (!geoResponse.ok) {
            throw new Error("City search failed");
        }

        const geoData = await geoResponse.json();

        if (requestId !== weatherRequest) return;

        if (!geoData.results || geoData.results.length === 0) {
            result.textContent = "City not found.";
            return;
        }

        const location = geoData.results[0];

        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m&timezone=auto`
        );

        if (!response.ok) {
            throw new Error("Weather request failed");
        }

        const data = await response.json();
        const weather = data.current;

        if (requestId !== weatherRequest) return;

        if (!weather) {
            throw new Error("Weather unavailable");
        }

        let suggestion = "Check soil moisture before watering.";

        if (weather.rain > 0) {

            suggestion =
                "Rain is occurring. Check soil before irrigating.";

        } else if (weather.temperature_2m > 35) {

            suggestion =
                "High temperature. Monitor crops for heat stress.";
        }

        result.textContent =
            "🌦️ Weather in " + location.name +
            ", " + (location.country || "") +
            "\n🌡️ Temperature: " + weather.temperature_2m + " °C" +
            "\n💧 Humidity: " + weather.relative_humidity_2m + "%" +
            "\n🌧️ Rain: " + weather.rain + " mm" +
            "\n💨 Wind Speed: " + weather.wind_speed_10m + " km/h" +
            "\n🌱 Suggestion: " + suggestion;

    } catch (error) {

        if (requestId === weatherRequest) {
            result.textContent =
                "Unable to load weather. Check your internet connection.";
        }
    }
});


// Fertilizer Suggestion

document.getElementById("fertilizerForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const crop = document.getElementById("cropType").value;

    const n = document.getElementById("nLevel").value;
    const p = document.getElementById("pLevel").value;
    const k = document.getElementById("kLevel").value;

    let suggestions = [];

    if (n === "Low") {
        suggestions.push(
            "Nitrogen: Consider a nitrogen source such as urea."
        );
    }

    if (p === "Low") {
        suggestions.push(
            "Phosphorus: Consider a phosphate fertilizer such as SSP."
        );
    }

    if (k === "Low") {
        suggestions.push(
            "Potassium: Consider a potash fertilizer."
        );
    }

    if (suggestions.length === 0) {
        suggestions.push(
            "No low nutrient levels selected. Avoid unnecessary fertilizer."
        );
    }

    document.getElementById("fertilizerResult").innerText =
        "🌱 Crop: " + crop +
        "\n\nSuggested nutrient sources:\n\n" +
        suggestions.join("\n\n") +
        "\n\nConfirm application rates with an agricultural expert.";

});


// SMART IRRIGATION

document.getElementById("irrigationForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const moisture = Number(
        document.getElementById("moisture").value
    );

    const rain = Number(
        document.getElementById("rain").value
    );

    let suggestion = "";

    if (rain >= 10) {

        suggestion =
            "🌧️ Rain detected. Check soil before watering.";

    } else if (moisture < 25) {

        suggestion =
            "💧 Soil moisture is low. Watering may be needed.";

    } else if (moisture < 45) {

        suggestion =
            "🌱 Soil moisture is moderate. Monitor the field.";

    } else {

        suggestion =
            "✅ Soil moisture is sufficient for now.";
    }

    document.getElementById("irrigationResult").innerText =
        "Smart Irrigation Result\n\n" +
        "Soil Moisture: " + moisture + "%" +
        "\nRainfall: " + rain + " mm" +
        "\n\n" + suggestion;

});
