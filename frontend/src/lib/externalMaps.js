// Google Maps driving directions to a spot. Only ever used as the target of a link the user taps:
// phones hand the universal link to the Google Maps app, desktops open a new tab.
export function googleMapsDirectionsUrl(destination) {
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.lat},${destination.lng}`,
    travelmode: "driving",
  });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
