// =========================
// OpenWeatherMap API Key
// =========================

const apiKey = "e95d28d5039583731a29af110228172e";

// =========================
// HTML Elements
// =========================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const weatherCard = document.getElementById("weatherCard");

const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const windDirection = document.getElementById("windDirection");

const minTemp = document.getElementById("minTemp");
const maxTemp = document.getElementById("maxTemp");

const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer = document.getElementById("forecastContainer");
const forecastTitle = document.getElementById("forecastTitle");

// =========================
// Search Button
// =========================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if(city===""){
        showError("Please enter a city.");
        return;
    }

    getWeather(city);

});

// =========================
// Enter Key
// =========================

cityInput.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){
        searchBtn.click();
    }

});

// =========================
// My Location Button
// =========================

locationBtn.addEventListener("click",()=>{

    if(!navigator.geolocation){

        showError("Geolocation is not supported.");
        return;

    }

    loading.classList.remove("hidden");

    navigator.geolocation.getCurrentPosition(

        async(position)=>{

            const lat=position.coords.latitude;
            const lon=position.coords.longitude;

            getWeatherByCoordinates(lat,lon);

        },

        ()=>{

            loading.classList.add("hidden");

            showError("Unable to get your location.");

        }

    );

});

// =========================
// Get Weather by City
// =========================

async function getWeather(city){

    loading.classList.remove("hidden");

    weatherCard.classList.add("hidden");

    forecastContainer.innerHTML="";

    forecastTitle.classList.add("hidden");

    error.classList.add("hidden");

    try{

        const weatherURL=
`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

        const response=await fetch(weatherURL);

        if(!response.ok){

            throw new Error("City not found");

        }

        const data=await response.json();

        displayWeather(data);

        localStorage.setItem("lastCity",city);

        getForecast(city);

    }

    catch(err){

        showError(err.message);

    }

    finally{

        loading.classList.add("hidden");

    }

}

// =========================
// Get Weather by GPS
// =========================

async function getWeatherByCoordinates(lat,lon){

    try{

        const url=
`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

        const response=await fetch(url);

        const data=await response.json();

        displayWeather(data);

        localStorage.setItem("lastCity",data.name);

        getForecast(data.name);

    }

    catch{

        showError("Unable to fetch weather.");

    }

    finally{

        loading.classList.add("hidden");

    }

}

// =========================
// Display Current Weather
// =========================

function displayWeather(data){

    cityName.innerHTML=`${data.name}, ${data.sys.country}`;

    temperature.innerHTML=`${Math.round(data.main.temp)}°C`;

    condition.innerHTML=data.weather[0].description;

    weatherIcon.src=
`https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    feelsLike.innerHTML=`${Math.round(data.main.feels_like)}°C`;

    humidity.innerHTML=`${data.main.humidity}%`;

    wind.innerHTML=`${data.wind.speed} m/s`;

    windDirection.innerHTML=getWindDirection(data.wind.deg);

    minTemp.innerHTML=`${Math.round(data.main.temp_min)}°C`;

    maxTemp.innerHTML=`${Math.round(data.main.temp_max)}°C`;

    pressure.innerHTML=`${data.main.pressure} hPa`;

    visibility.innerHTML=`${(data.visibility/1000).toFixed(1)} km`;

    sunrise.innerHTML=formatTime(data.sys.sunrise);

    sunset.innerHTML=formatTime(data.sys.sunset);

    weatherCard.classList.remove("hidden");

}
// =========================
// 5-Day Forecast
// =========================

async function getForecast(city){

    try{

        const url =
`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

        const response = await fetch(url);

        if(!response.ok){
            throw new Error("Forecast unavailable");
        }

        const data = await response.json();

        displayForecast(data);

    }

    catch(err){

        console.log(err);

    }

}

// =========================
// Display Forecast
// =========================

function displayForecast(data){

    forecastTitle.classList.remove("hidden");

    forecastContainer.innerHTML="";

    const dailyForecast=data.list.filter(item=>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.forEach(day=>{

        const card=document.createElement("div");

        card.className="forecast-card";

        const date=new Date(day.dt_txt);

        card.innerHTML=`

            <h3>${date.toDateString()}</h3>

            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

            <p><strong>${Math.round(day.main.temp)}°C</strong></p>

            <p>${capitalize(day.weather[0].description)}</p>

            <p>💧 ${day.main.humidity}%</p>

            <p>🌬 ${day.wind.speed} m/s</p>

        `;

        forecastContainer.appendChild(card);

    });

}

// =========================
// Wind Direction
// =========================

function getWindDirection(deg){

    const directions=[
        "N","NE","E","SE",
        "S","SW","W","NW"
    ];

    return directions[
        Math.round(deg/45)%8
    ];

}

// =========================
// Format Time
// =========================

function formatTime(unix){

    const date=new Date(unix*1000);

    return date.toLocaleTimeString([],{

        hour:"2-digit",

        minute:"2-digit"

    });

}

// =========================
// Capitalize
// =========================

function capitalize(text){

    return text
    .split(" ")
    .map(word=>
        word.charAt(0).toUpperCase()+word.slice(1)
    )
    .join(" ");

}

// =========================
// Error Message
// =========================

function showError(message){

    error.innerHTML=message;

    error.classList.remove("hidden");

    weatherCard.classList.add("hidden");

    forecastContainer.innerHTML="";

    forecastTitle.classList.add("hidden");

}

// =========================
// Auto Load Last City
// =========================

window.onload=()=>{

    const lastCity=localStorage.getItem("lastCity");

    if(lastCity){

        cityInput.value=lastCity;

        getWeather(lastCity);

    }

};