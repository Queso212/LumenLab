export const contactPhones = ["954 242 0039", "238 164 0461"] as const;

export function whatsappUrl(phone: string) {
  const number = `52${phone.replace(/\D/g, "")}`;
  const message = "Hola, Lumen Lab. Me gustaría recibir información sobre sus servicios.";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}