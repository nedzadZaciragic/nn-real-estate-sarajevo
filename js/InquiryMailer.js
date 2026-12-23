export class InquiryMailer {
  constructor(endpoint) {
    if (typeof endpoint !== "string" || endpoint.trim().length === 0) {
      throw new Error("[InquiryMailer] A form endpoint is required.");
    }
    this.endpoint = endpoint.trim();
  }

  async send(payload, inquiryText) {
    if (!payload || typeof inquiryText !== "string" || inquiryText.trim().length === 0) {
      throw new Error("[send] Inquiry payload and text are required.");
    }
    console.log("[send] Posting inquiry to the mail endpoint.");

    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        _subject: `Novaire upit — ${payload.ownerName}`,
        _template: "table",
        _captcha: "false",
        _replyto: payload.ownerEmail,
        _honey: payload.honey,
        Ime: payload.ownerName,
        Email: payload.ownerEmail,
        Adresa: payload.address,
        "Lokacija na mapi": payload.mapLabel,
        Koordinate: `${payload.lat}, ${payload.lon}`,
        Model: payload.cooperationModelLabel,
        Status: payload.listingStatusLabel,
        Napomena: payload.note.length > 0 ? payload.note : "—",
        Izvor: payload.source,
        Upit: inquiryText
      })
    });

    if (!response.ok) {
      throw new Error(`[send] Mail endpoint returned ${response.status}.`);
    }

    const data = await response.json();
    console.log("[send] Mail endpoint response:", data);

    if (data.success !== true && data.success !== "true") {
      const detail = typeof data.message === "string" && data.message.length > 0
        ? data.message
        : "Mail endpoint rejected the inquiry.";
      throw new Error(`[send] ${detail}`);
    }

    return data;
  }
}
