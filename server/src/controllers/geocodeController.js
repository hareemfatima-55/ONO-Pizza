// Keeps the LocationIQ API key on the server.
export async function reverseGeocode(req, res) {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ message: "lat and lon query parameters are required" });
  }

  const apiKey = process.env.LOCATIONIQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ message: "Geocoding is not configured on the server" });
  }

  try {
    const params = new URLSearchParams({
      key: apiKey,
      lat: String(lat),
      lon: String(lon),
      format: "json",
      addressdetails: "1",
    });
    const response = await fetch(`https://us1.locationiq.com/v1/reverse?${params}`);

    if (!response.ok) {
      return res.status(502).json({ message: "Could not determine address from this location" });
    }

    const data = await response.json();

    const a = data.address || {};
    const parts = [
      a.house_number,
      a.road,
      a.neighbourhood || a.suburb,
      a.city_district || a.city || a.town,
    ].filter(Boolean);

    // Vague result: fall back to display_name minus country/postcode
    let address = parts.join(", ");
    if (parts.length < 2 && data.display_name) {
      const segments = String(data.display_name).split(",").map((s) => s.trim());
      address = segments.slice(0, Math.max(segments.length - 2, 2)).join(", ");
    }

    res.json({ address: address || data.display_name });
  } catch (error) {
    res.status(500).json({ message: "Geocoding request failed", error: String(error) });
  }
}
