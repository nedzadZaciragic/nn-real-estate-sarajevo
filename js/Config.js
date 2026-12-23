/**
 * Site configuration for the public inquiry form.
 */
export class Config {
  static FORM_ENDPOINT = "https://formsubmit.co/ajax/nedzadzaciragic7@gmail.com";
  static CONTACT_EMAIL = "";

  static isEndpointConfigured() {
    if (typeof Config.FORM_ENDPOINT !== "string" || Config.FORM_ENDPOINT.trim().length === 0) {
      throw new Error("[isEndpointConfigured] FORM_ENDPOINT is missing.");
    }
    return true;
  }

  static isEmailConfigured() {
    return typeof Config.CONTACT_EMAIL === "string" && Config.CONTACT_EMAIL.trim().length > 0;
  }
}
