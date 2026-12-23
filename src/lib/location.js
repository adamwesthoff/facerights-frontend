export const LOCATION_NOTE = 'We check your device location once to confirm your state. We keep the state and date, not your coordinates.'

// Resolves with coordinates, or rejects with a message that can be shown as is.
export function getDeviceLocation() {
  return new Promise((resolve, reject) => {
    const fail = (message) => reject(Object.assign(new Error(message), { isLocation: true }))
    if (!navigator.geolocation) return fail('Your browser cannot share a location.')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy }),
      (error) => fail(error.code === 1
        ? 'Location is blocked. Allow it for this site in your browser settings, then try again.'
        : 'We could not get your location. Turn on Wi-Fi or location services and try again.'),
      { timeout: 15000, maximumAge: 60000 },
    )
  })
}
