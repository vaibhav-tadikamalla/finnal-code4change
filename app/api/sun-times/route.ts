import { NextResponse } from 'next/server';

const LAT = 16.5062;
const LNG = 80.6480;

export async function GET() {
  try {
    const response = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${LAT}&lng=${LNG}&formatted=0`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch sun times');
    }

    const data = await response.json();
    const { sunrise, sunset } = data.results;

    const now = new Date();
    const sunriseTime = new Date(sunrise);
    const sunsetTime = new Date(sunset);

    const isNight = now < sunriseTime || now > sunsetTime;

    return NextResponse.json({
      isNight,
      sunrise: sunriseTime.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      sunset: sunsetTime.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      currentTime: now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      streetlightsExpected: isNight ? 'ON' : 'OFF',
    });
  } catch (error) {
    console.error('Sun times error:', error);

    const hour = new Date().getHours();
    const isNight = hour < 6 || hour >= 18;

    return NextResponse.json({
      isNight,
      sunrise: '06:00',
      sunset: '18:00',
      streetlightsExpected: isNight ? 'ON' : 'OFF',
    });
  }
}
