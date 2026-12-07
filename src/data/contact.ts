// Dane kontaktowe — numer wspólny z czatem (WhatsApp kancelarii).
export const CONTACT = {
  phone: "+48 539 999 549",
  phoneRaw: "+48539999549",
  whatsapp: "48539999549",
  email: "kontakt@emigrante.pl",
};

/**
 * Podmiot prowadzący serwis emigrante.pl — jedno źródło prawdy dla stopki,
 * notek pod artykułami, regulaminu i polityki prywatności.
 * Zmiana od 7 grudnia 2026 r.: wcześniej serwis prowadziła Kancelaria Dariusza Włodarczyka.
 */
export const OPERATOR = {
  nazwa: "Yondalabs sp. z o.o.",
  nip: "9512621721",
  ulica: "Aleje Jerozolimskie 109",
  kod: "02-011",
  miasto: "Warszawa",
  get adres() {
    return `${this.ulica}, ${this.kod} ${this.miasto}`;
  },
  get pelny() {
    return `${this.nazwa}, ${this.adres}, NIP ${this.nip}`;
  },
};
