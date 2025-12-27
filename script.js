// API Configuration
const API_KEY = 'e02d378504e849f5c885ea7c6a2fc423'; 
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const cityName = document.getElementById('cityName');
const currentDateTime = document.getElementById('currentDateTime');
const currentTemp = document.getElementById('currentTemp');
const weatherIcon = document.getElementById('weatherIcon');
const weatherCondition = document.getElementById('weatherCondition');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const forecastDays = document.getElementById('forecastDays');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const body = document.body;

// Theme Toggle
themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    if (body.classList.contains('light-mode')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
});

const isDemoMode = API_KEY === 'YOUR_API'; 

// Initialize with default city
document.addEventListener('DOMContentLoaded', () => {
    if (isDemoMode) {
        loadDemoData();
    } else {
        getWeatherByCity('New York');
    }
});

// Search by city
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        if (isDemoMode) {
            showLoading();
            setTimeout(() => {
                loadDemoData();
                cityName.textContent = `${city}`;
            }, 500);
        } else {
            getWeatherByCity(city);
        }
    }
});

// Enter key to search
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            if (isDemoMode) {
                showLoading();
                setTimeout(() => {
                    loadDemoData();
                    cityName.textContent = `${city}`;
                }, 500);
            } else {
                getWeatherByCity(city);
            }
        }
    }
});

// Use current location
locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                
                if (isDemoMode) {
                    // In demo mode, just show a generic message
                    showLoading();
                    setTimeout(() => {
                        loadDemoData();
                        cityName.textContent = 'Your Location';
                    }, 500);
                } else {
                    // In real mode, get actual weather for coordinates
                    getWeatherByCoords(latitude, longitude);
                }
            },
            (error) => {
                let errorMsg = 'Unable to retrieve your location.';
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMsg = 'Location permission denied. Please allow location access.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMsg = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMsg = 'Location request timed out.';
                        break;
                }
                showError(errorMsg);
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
});

// Fetch weather by city name
async function getWeatherByCity(city) {
    showLoading();
    
    try {
        // Get current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`
        );
        
        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();
            throw new Error(errorData.message || 'City not found');
        }
        
        const currentData = await currentResponse.json();
        
        // Get forecast data
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );
        
        // Check if forecast response is ok
        if (!forecastResponse.ok) {
            throw new Error('Failed to fetch forecast data');
        }
        
        const forecastData = await forecastResponse.json();
        
        updateCurrentWeather(currentData);
        updateForecast(forecastData);
        hideLoading();
    } catch (error) {
        console.error('Error fetching weather:', error);
        showError(error.message);
    }
}

// Fetch weather by coordinates
async function getWeatherByCoords(lat, lon) {
    showLoading();
    
    try {
        // Get current weather
        const currentResponse = await fetch(
            `${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
        );
        
        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();
            throw new Error(errorData.message || 'Location not found');
        }
        
        const currentData = await currentResponse.json();
        
        // Get forecast data
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
        );
        
        if (!forecastResponse.ok) {
            throw new Error('Failed to fetch forecast data');
        }
        
        const forecastData = await forecastResponse.json();
        
        updateCurrentWeather(currentData);
        updateForecast(forecastData);
        hideLoading();
    } catch (error) {
        console.error('Error fetching weather:', error);
        showError(error.message);
    }
}

// Update current weather display
function updateCurrentWeather(data) {
    console.log('Current weather data:', data); // Debug log
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    currentTemp.textContent = Math.round(data.main.temp);
    weatherCondition.textContent = data.weather[0].main;
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    pressure.textContent = `${data.main.pressure} hPa`;
    
    // Update date and time
    updateDateTime();
    
    // Update weather icon and styling based on condition
    updateWeatherIcon(data.weather[0].id, data.weather[0].main);
    
    // Update temperature color
    updateTemperatureColor(data.main.temp);
}

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateTime.textContent = `${now.toLocaleDateString('en-US', options)} • ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
}

// Update 5-day forecast
function updateForecast(data) {
    console.log('Forecast data:', data); // Debug log
    
    // Clear previous forecast
    forecastDays.innerHTML = '';
    
    if (!data || !data.list || data.list.length === 0) {
        console.error('No forecast data available');
        forecastDays.innerHTML = '<div class="forecast-day">No forecast data</div>';
        return;
    }
    
    // We'll get one forecast per day (every 24 hours)
    const dailyForecasts = [];
    const seenDays = new Set();
    
    for (const forecast of data.list) {
        const date = new Date(forecast.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        // Only take one forecast per day (around noon)
        if (!seenDays.has(day) && date.getHours() >= 12) {
            seenDays.add(day);
            dailyForecasts.push({
                day,
                temp: Math.round(forecast.main.temp),
                temp_min: Math.round(forecast.main.temp_min),
                temp_max: Math.round(forecast.main.temp_max),
                condition: forecast.weather[0].main,
                conditionId: forecast.weather[0].id,
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            });
            
            // Stop when we have 5 days
            if (dailyForecasts.length >= 5) break;
        }
    }
    
    // If we didn't get 5 days with noon forecasts, take the first available each day
    if (dailyForecasts.length < 5) {
        dailyForecasts.length = 0;
        seenDays.clear();
        
        for (const forecast of data.list) {
            const date = new Date(forecast.dt * 1000);
            const day = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            if (!seenDays.has(day)) {
                seenDays.add(day);
                dailyForecasts.push({
                    day,
                    temp: Math.round(forecast.main.temp),
                    temp_min: Math.round(forecast.main.temp_min),
                    temp_max: Math.round(forecast.main.temp_max),
                    condition: forecast.weather[0].main,
                    conditionId: forecast.weather[0].id,
                    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                });
                
                if (dailyForecasts.length >= 5) break;
            }
        }
    }
    
    // Create forecast day elements
    dailyForecasts.forEach(dayData => {
        const dayElement = document.createElement('div');
        dayElement.className = 'forecast-day';
        
        // Determine weather icon class
        const iconClass = getWeatherIconClass(dayData.conditionId, dayData.condition);
        
        dayElement.innerHTML = `
            <div class="forecast-date">${dayData.day}<br>${dayData.date}</div>
            <div class="forecast-icon ${iconClass}">
                <i class="${getWeatherIcon(dayData.conditionId, dayData.condition)}"></i>
            </div>
            <div class="forecast-temp">
                <span class="forecast-high ${getTempColorClass(dayData.temp_max)}">${dayData.temp_max}°</span>
                <span class="forecast-low">${dayData.temp_min}°</span>
            </div>
            <div class="forecast-condition">${dayData.condition}</div>
        `;
        
        forecastDays.appendChild(dayElement);
    });
}

// Update weather icon based on condition
function updateWeatherIcon(conditionId, condition) {
    // Clear previous weather classes
    weatherIcon.className = 'fas fa-sun weather-icon sunny';
    
    // Set icon and color based on condition
    let icon = 'fa-sun';
    let colorClass = 'sunny';
    
    if (conditionId >= 200 && conditionId < 300) {
        // Thunderstorm
        icon = 'fa-bolt';
        colorClass = 'stormy';
    } else if (conditionId >= 300 && conditionId < 600) {
        // Rain/Drizzle
        icon = 'fa-cloud-rain';
        colorClass = 'rainy';
    } else if (conditionId >= 600 && conditionId < 700) {
        // Snow
        icon = 'fa-snowflake';
        colorClass = 'cloudy';
    } else if (conditionId >= 700 && conditionId < 800) {
        // Atmosphere (fog, mist, etc.)
        icon = 'fa-smog';
        colorClass = 'cloudy';
    } else if (conditionId === 800) {
        // Clear
        icon = 'fa-sun';
        colorClass = 'sunny';
    } else if (conditionId > 800) {
        // Clouds
        icon = 'fa-cloud';
        colorClass = 'cloudy';
    }
    
    weatherIcon.className = `fas ${icon} weather-icon ${colorClass}`;
}

// Get weather icon class for forecast
function getWeatherIconClass(conditionId, condition) {
    if (conditionId >= 200 && conditionId < 300) return 'stormy';
    if (conditionId >= 300 && conditionId < 600) return 'rainy';
    if (conditionId >= 600 && conditionId < 700) return 'cloudy';
    if (conditionId >= 700 && conditionId < 800) return 'cloudy';
    if (conditionId === 800) return 'sunny';
    if (conditionId > 800) return 'cloudy';
    return 'sunny';
}

// Get weather icon for forecast
function getWeatherIcon(conditionId, condition) {
    if (conditionId >= 200 && conditionId < 300) return 'fas fa-bolt';
    if (conditionId >= 300 && conditionId < 600) return 'fas fa-cloud-rain';
    if (conditionId >= 600 && conditionId < 700) return 'fas fa-snowflake';
    if (conditionId >= 700 && conditionId < 800) return 'fas fa-smog';
    if (conditionId === 800) return 'fas fa-sun';
    if (conditionId > 800) return 'fas fa-cloud';
    return 'fas fa-sun';
}

// Update temperature color
function updateTemperatureColor(temp) {
    // Remove previous temperature color classes
    currentTemp.classList.remove('temp-hot', 'temp-warm', 'temp-mild', 'temp-cold', 'temp-freezing');
    
    // Add appropriate temperature color class
    if (temp >= 30) {
        currentTemp.classList.add('temp-hot');
    } else if (temp >= 20) {
        currentTemp.classList.add('temp-warm');
    } else if (temp >= 10) {
        currentTemp.classList.add('temp-mild');
    } else if (temp >= 0) {
        currentTemp.classList.add('temp-cold');
    } else {
        currentTemp.classList.add('temp-freezing');
    }
}

// Get temperature color class for forecast
function getTempColorClass(temp) {
    if (temp >= 30) return 'temp-hot';
    if (temp >= 20) return 'temp-warm';
    if (temp >= 10) return 'temp-mild';
    if (temp >= 0) return 'temp-cold';
    return 'temp-freezing';
}

// Show loading indicator
function showLoading() {
    loadingIndicator.classList.remove('hidden');
    errorMessage.classList.add('hidden');
}

// Hide loading indicator
function hideLoading() {
    loadingIndicator.classList.add('hidden');
}

// Show error message
function showError(message) {
    errorMessage.innerHTML = `
        <i class="fas fa-exclamation-triangle fa-3x"></i>
        <p>${message}</p>
    `;
    errorMessage.classList.remove('hidden');
    loadingIndicator.classList.add('hidden');
}

// Demo data for when API key is not provided
function loadDemoData() {
    // Update with demo data
    cityName.textContent = 'New York, US';
    currentTemp.textContent = '22';
    weatherCondition.textContent = 'Sunny';
    feelsLike.textContent = '24°C';
    humidity.textContent = '65%';
    windSpeed.textContent = '12 km/h';
    pressure.textContent = '1013 hPa';
    
    // Update date and time
    updateDateTime();
    
    // Update temperature color
    updateTemperatureColor(22);
    
    // Create demo forecast
    const demoForecast = [
        { day: 'Tue', date: 'Sep 26', temp_max: 24, temp_min: 18, condition: 'Sunny', conditionId: 800 },
        { day: 'Wed', date: 'Sep 27', temp_max: 22, temp_min: 16, condition: 'Cloudy', conditionId: 804 },
        { day: 'Thu', date: 'Sep 28', temp_max: 19, temp_min: 14, condition: 'Rain', conditionId: 500 },
        { day: 'Fri', date: 'Sep 29', temp_max: 21, temp_min: 15, condition: 'Partly Cloudy', conditionId: 801 },
        { day: 'Sat', date: 'Sep 30', temp_max: 23, temp_min: 17, condition: 'Sunny', conditionId: 800 }
    ];
    
    // Update forecast display
    forecastDays.innerHTML = '';
    demoForecast.forEach(dayData => {
        const dayElement = document.createElement('div');
        dayElement.className = 'forecast-day';
        
        const iconClass = getWeatherIconClass(dayData.conditionId, dayData.condition);
        
        dayElement.innerHTML = `
            <div class="forecast-date">${dayData.day}<br>${dayData.date}</div>
            <div class="forecast-icon ${iconClass}">
                <i class="${getWeatherIcon(dayData.conditionId, dayData.condition)}"></i>
            </div>
            <div class="forecast-temp">
                <span class="forecast-high ${getTempColorClass(dayData.temp_max)}">${dayData.temp_max}°</span>
                <span class="forecast-low">${dayData.temp_min}°</span>
            </div>
            <div class="forecast-condition">${dayData.condition}</div>
        `;
        
        forecastDays.appendChild(dayElement);
    });
    
    hideLoading();
}

// If in demo mode, update the initial display
if (isDemoMode) {
    console.log('Running in demo mode. Add your OpenWeather API key for real weather data.');
} else {
    console.log('Running with real API key.');
}