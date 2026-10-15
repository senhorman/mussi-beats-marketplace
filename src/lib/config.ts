import type { StoreSettings } from "./types";

/** Store-level constants. Editable values also live in Firestore (storeSettings/public). */
export const CURRENCY = "USD";
export const PRODUCER_NAME = "Mussi";
export const DOWNLOAD_LINK_HOURS = 24;

const REVIEW_EN =
  "DRAFT — The owner must review and adapt this text for their jurisdiction before launch.";
const REVIEW_PT =
  "RASCUNHO — O proprietário deve revisar e adaptar este texto para sua jurisdição antes do lançamento.";

export const DEFAULT_SETTINGS: StoreSettings = {
  artistName: "MUSSI",
  tagline: {
    en: "Original beats to shape your next track.",
    pt: "Beats autorais para dar forma à sua próxima faixa.",
  },
  about: {
    en: "Mussi is an independent producer crafting original instrumentals — from dusty boom bap to late-night trap and warm R&B. Every beat in this store is made in-house, licensed directly, and delivered instantly after payment.",
    pt: "Mussi é um produtor independente que cria instrumentais autorais — do boom bap empoeirado ao trap de madrugada e R&B aconchegante. Todo beat desta loja é produzido internamente, licenciado diretamente e entregue logo após o pagamento.",
  },
  contactEmail: "",
  instagram: "",
  youtube: "",
  tiktok: "",
  sellerCountry: "",
  terms: {
    en: `${REVIEW_EN}\n\nBy purchasing a license on this store you agree to the specific terms of the license you selected. Licenses are granted to the buyer named at checkout. Files are delivered digitally after the payment is confirmed by the payment provider. Payment processing is handled by a third-party provider; this store never stores card data.`,
    pt: `${REVIEW_PT}\n\nAo comprar uma licença nesta loja, você concorda com os termos específicos da licença escolhida. As licenças são concedidas ao comprador informado no checkout. Os arquivos são entregues digitalmente após a confirmação do pagamento pelo provedor. O processamento é feito por um provedor terceirizado; esta loja nunca armazena dados de cartão.`,
  },
  privacy: {
    en: `${REVIEW_EN}\n\nWe collect only your name and email to deliver your purchase and send the receipt. Payment details are handled by the payment provider. We do not sell your data. Contact us to request access or deletion of your data.`,
    pt: `${REVIEW_PT}\n\nColetamos apenas seu nome e e-mail para entregar a compra e enviar o recibo. Os dados de pagamento são tratados pelo provedor de pagamento. Não vendemos seus dados. Fale conosco para solicitar acesso ou exclusão dos seus dados.`,
  },
  downloadPolicy: {
    en: `Download links are generated from your order page and stay valid for ${DOWNLOAD_LINK_HOURS} hours. Open your order link again to generate fresh links, or contact us if you lost access.`,
    pt: `Os links de download são gerados na página do pedido e valem por ${DOWNLOAD_LINK_HOURS} horas. Abra novamente o link do pedido para gerar novos links, ou fale conosco se perdeu o acesso.`,
  },
};
