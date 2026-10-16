import type { StoreSettings } from "./types";

/** Store-level constants. Editable values also live in Firestore (storeSettings/public). */
export const CURRENCY = "USD";
export const PRODUCER_NAME = "Mussy";

const REVIEW_EN =
  "DRAFT — The owner must review and adapt this text for their jurisdiction before launch.";
const REVIEW_PT =
  "RASCUNHO — O proprietário deve revisar e adaptar este texto para sua jurisdição antes do lançamento.";

export const DEFAULT_SETTINGS: StoreSettings = {
  artistName: "Mussy",
  tagline: {
    en: "Original beats to shape your next track.",
    pt: "Beats autorais para dar forma à sua próxima faixa.",
  },
  about: {
    en: "Mussy is an independent producer crafting original instrumentals — from dusty boom bap to late-night trap and warm R&B. Every beat in this store is made in-house, licensed directly, and delivered by Payhip after payment.",
    pt: "Mussy é um produtor independente que cria instrumentais autorais — do boom bap empoeirado ao trap de madrugada e R&B aconchegante. Todo beat desta loja é produzido internamente, licenciado diretamente e entregue pela Payhip após o pagamento.",
  },
  contactEmail: "",
  instagram: "",
  youtube: "",
  tiktok: "",
  sellerCountry: "",
  terms: {
    en: `${REVIEW_EN}\n\nBy purchasing a license on this store you agree to the specific terms of the license you selected. Licenses are granted to the buyer named at checkout. Payment and file delivery are handled by Payhip, a third-party provider; this store never stores card data or the delivered files.`,
    pt: `${REVIEW_PT}\n\nAo comprar uma licença nesta loja, você concorda com os termos específicos da licença escolhida. As licenças são concedidas ao comprador informado no checkout. O pagamento e a entrega dos arquivos são feitos pela Payhip, um provedor terceirizado; esta loja nunca armazena dados de cartão nem os arquivos entregues.`,
  },
  privacy: {
    en: `${REVIEW_EN}\n\nPayment details and file delivery are handled by Payhip, a third-party payment provider. We never see or store your card data, and this store does not host the purchased files. We do not sell your data. Contact us to request access or deletion of your data.`,
    pt: `${REVIEW_PT}\n\nOs dados de pagamento e a entrega dos arquivos são tratados pela Payhip, um provedor de pagamento terceirizado. Nunca vemos nem armazenamos os dados do seu cartão, e esta loja não hospeda os arquivos comprados. Não vendemos seus dados. Fale conosco para solicitar acesso ou exclusão dos seus dados.`,
  },
};
