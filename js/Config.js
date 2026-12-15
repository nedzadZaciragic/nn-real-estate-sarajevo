/**
 * Site configuration. Leave endpoint/email empty until confirmed.
 */
export class Config {
  static FORM_ENDPOINT = "";
  static CONTACT_EMAIL = "";

  static isEndpointConfigured() {
    return typeof Config.FORM_ENDPOINT === "string" && Config.FORM_ENDPOINT.trim().length > 0;
  }

  static isEmailConfigured() {
    return typeof Config.CONTACT_EMAIL === "string" && Config.CONTACT_EMAIL.trim().length > 0;
  }
}
