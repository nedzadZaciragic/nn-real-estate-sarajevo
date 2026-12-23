/**
 * Site configuration for the public inquiry form.
 */
export class Config {
  static FORM_ENDPOINT = "https://api.web3forms.com/submit";
  static FORM_ACCESS_KEY = "dec8e1e6-1a27-487d-9e4a-9b5422a90260";
  static CONTACT_EMAIL = "";

  static isEndpointConfigured() {
    if (typeof Config.FORM_ENDPOINT !== "string" || Config.FORM_ENDPOINT.trim().length === 0) {
      throw new Error("[isEndpointConfigured] FORM_ENDPOINT is missing.");
    }
    if (typeof Config.FORM_ACCESS_KEY !== "string" || Config.FORM_ACCESS_KEY.trim().length === 0) {
      throw new Error("[isEndpointConfigured] FORM_ACCESS_KEY is missing.");
    }
    return true;
  }

  static isEmailConfigured() {
    return typeof Config.CONTACT_EMAIL === "string" && Config.CONTACT_EMAIL.trim().length > 0;
  }
}
