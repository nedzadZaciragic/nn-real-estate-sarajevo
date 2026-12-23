export class InquiryMailer {
  constructor(endpoint, accessKey) {
    if (typeof endpoint !== "string" || endpoint.trim().length === 0) {
      throw new Error("[InquiryMailer] A form endpoint is required.");
    }
    if (typeof accessKey !== "string" || accessKey.trim().length === 0) {
      throw new Error("[InquiryMailer] A form access key is required.");
    }
    this.endpoint = endpoint.trim();
    this.accessKey = accessKey.trim();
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
        access_key: this.accessKey,
        subject: `Novaire upit — ${payload.ownerName}`,
        from_name: "Novaire",
        email: payload.ownerEmail,
        replyto: payload.ownerEmail,
        botcheck: payload.honey.length > 0,
        name: payload.ownerName,
        Ime: payload.ownerName,
        Email: payload.ownerEmail,
        Adresa: payload.address,
        "Lokacija na mapi": payload.mapLabel,
        Koordinate: `${payload.lat}, ${payload.lon}`,
        Model: payload.cooperationModelLabel,
        Status: payload.listingStatusLabel,
        Napomena: payload.note,
        Izvor: payload.source,
        Upit: inquiryText,
        message: inquiryText
      })
    });

    if (!response.ok) {
      throw new Error(`[send] Mail endpoint returned ${response.status}.`);
    }

    const data = await response.json();
    console.log("[send] Mail endpoint response:", data);

    if (data.success !== true) {
      throw new Error(`[send] Mail endpoint rejected the inquiry: ${JSON.stringify(data)}`);
    }

    return data;
  }
}
