import type { Product } from "@/types/types";
import { mixProducts } from "@/data/mixProducts";

// Source of truth for the catalogue. Every `_id` must be the Stripe Price ID
// for that product — it is passed straight to Stripe Checkout as the line item.
export const products: Product[] = [
  {
    _id: "price_1UA9cKCTQhRcTCnZEgjfaYAM",
    translations: {
      en: { name: "3D Leaf Ashtray", description: "Black 3D-printed ashtray with a yellow leaf at its centre.", composition: "To be confirmed", care: "Wipe with a damp cloth. Not dishwasher safe." },
      pt: { name: "Cinzeiro Folha 3D", description: "Cinzeiro preto impresso em 3D, com uma folha amarela em destaque no centro.", composition: "A confirmar", care: "Limpa com um pano húmido. Não vai à máquina de lavar loiça." },
      es: { name: "Cenicero Hoja 3D", description: "Cenicero negro impreso en 3D, con una hoja amarilla en el centro.", composition: "Por confirmar", care: "Limpia con un paño húmedo. No apto para lavavajillas." },
    },
    price: 10,
    categories: ["3dworks"],
    images: [
      "/images/products/ashtray-set-1/1.webp",
      "/images/products/ashtray-set-1/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9cKCTQhRcTCnZbIwpmV1u",
    translations: {
      en: { name: "3D Pentagram Ashtray", description: "Round black 3D-printed ashtray with a red pentagram inside.", composition: "To be confirmed", care: "Wipe with a damp cloth. Not dishwasher safe." },
      pt: { name: "Cinzeiro Pentagrama 3D", description: "Cinzeiro redondo preto impresso em 3D, com um pentagrama vermelho no fundo.", composition: "A confirmar", care: "Limpa com um pano húmido. Não vai à máquina de lavar loiça." },
      es: { name: "Cenicero Pentagrama 3D", description: "Cenicero redondo negro impreso en 3D, con un pentagrama rojo en el fondo.", composition: "Por confirmar", care: "Limpia con un paño húmedo. No apto para lavavajillas." },
    },
    price: 13,
    categories: ["3dworks"],
    images: [
      "/images/products/ashtray-set-2/1.webp",
      "/images/products/ashtray-set-2/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1RcpQdCTQhRcTCnZnYk8yxli",
    translations: {
      en: { name: "3D Hex Case", description: "Grey 3D-printed case with a hexagon pattern and a yellow-and-grey lid. Fits in a pocket.", composition: "To be confirmed", care: "Wipe with a damp cloth. Not dishwasher safe." },
      pt: { name: "Caixa Hexagonal 3D", description: "Caixa cinzenta impressa em 3D, com padrão hexagonal e tampa amarela e cinzenta. Cabe no bolso.", composition: "A confirmar", care: "Limpa com um pano húmido. Não vai à máquina de lavar loiça." },
      es: { name: "Caja Hexagonal 3D", description: "Caja gris impresa en 3D, con patrón hexagonal y tapa amarilla y gris. Cabe en el bolsillo.", composition: "Por confirmar", care: "Limpia con un paño húmedo. No apto para lavavajillas." },
    },
    price: 15,
    categories: ["3dworks"],
    images: [
      "/images/products/box-set-1/1.webp",
      "/images/products/box-set-1/2.webp",
    ],
    colors: ["Grey"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9cLCTQhRcTCnZGag54zzs",
    translations: {
      en: { name: "3D Amp Pick Holder", description: "Pick holder shaped like a mini amp, 3D printed. Keeps your picks at hand, right by the guitar.", composition: "To be confirmed", care: "Wipe with a damp cloth. Not dishwasher safe." },
      pt: { name: "Suporte de Palhetas 3D", description: "Suporte de palhetas em forma de mini amplificador, impresso em 3D. As tuas palhetas sempre à mão, ao lado da guitarra.", composition: "A confirmar", care: "Limpa com um pano húmido. Não vai à máquina de lavar loiça." },
      es: { name: "Soporte de Púas 3D", description: "Soporte para púas con forma de mini amplificador, impreso en 3D. Tus púas siempre a mano, junto a la guitarra.", composition: "Por confirmar", care: "Limpia con un paño húmedo. No apto para lavavajillas." },
    },
    price: 10,
    categories: ["3dworks"],
    images: [
      "/images/products/guitar-picks/1.webp",
      "/images/products/guitar-picks/2.webp",
    ],
    colors: ["Orange"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9cMCTQhRcTCnZrsyUGosz",
    translations: {
      en: { name: "3D Frog Reco-Reco", description: "Frog-shaped guiro, 3D printed, with a stick: run it along the frog's back and hear it croak.", composition: "To be confirmed", care: "Wipe with a damp cloth. Not dishwasher safe." },
      pt: { name: "Reco-Reco Sapo 3D", description: "Reco-reco em forma de sapo, impresso em 3D, com baqueta: passa-a pelas costas do sapo e ouve-o coaxar.", composition: "A confirmar", care: "Limpa com um pano húmido. Não vai à máquina de lavar loiça." },
      es: { name: "Güiro Rana 3D", description: "Güiro con forma de rana, impreso en 3D, con baqueta: pásala por el lomo de la rana y escúchala croar.", composition: "Por confirmar", care: "Limpia con un paño húmedo. No apto para lavavajillas." },
    },
    price: 10,
    categories: ["3dworks"],
    images: [
      "/images/products/reco-reco/1.webp",
      "/images/products/reco-reco/2.webp",
    ],
    colors: ["Green"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9cNCTQhRcTCnZutnrWr17",
    translations: {
      en: { name: "Montijo Apron", description: "Black apron with a colour image of Montijo and the words “Montijo, Portugal”. For cooking with hometown pride.", composition: "To be confirmed", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Avental Montijo", description: "Avental preto com uma imagem a cores do Montijo e a assinatura «Montijo, Portugal». Para cozinhar com orgulho na terra.", composition: "A confirmar", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Delantal Montijo", description: "Delantal negro con una imagen a color de Montijo y la firma «Montijo, Portugal». Para cocinar con orgullo de tu tierra.", composition: "Por confirmar", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 13,
    categories: ["accessories"],
    images: [
      "/images/products/montijo-apron/1.webp",
      "/images/products/montijo-apron/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1RgOxCCTQhRcTCnZBUQuVBzN",
    translations: {
      en: { name: "FM Cap", description: "Mesh-back cap with the FM logo embroidered on the front. In black, or black with a white mesh; you also pick the thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Boné FM", description: "Boné com rede atrás e o logótipo FM bordado à frente. Em preto ou preto com rede branca; escolhe também a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Gorra FM", description: "Gorra con rejilla trasera y el logotipo FM bordado delante. En negro o negro con rejilla blanca; también eliges el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 17,
    categories: ["hats"],
    images: [
      "/images/products/fm-hat/1.webp",
      "/images/products/fm-hat/2.webp",
    ],
    colors: ["Black", "Black/White"],
    sizes: ["Tamanho Único"],
    threadColors: "all",
  },
  {
    _id: "price_1T3fFPCTQhRcTCnZ3aaI3igs",
    translations: {
      en: { name: "MandalaKaos Baseline Panama Hat", description: "Bucket hat with “MandalaKaos · Freak Minimalism” embroidered on the side. In partnership with MandalaKaos. Made to order: pick the colour and thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Panamá MandalaKaos Baseline", description: "Chapéu panamá com «MandalaKaos · Freak Minimalism» bordado de lado. Em parceria com a MandalaKaos. Por encomenda: escolhe a cor e a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Panamá MandalaKaos Baseline", description: "Sombrero de pescador con «MandalaKaos · Freak Minimalism» bordado en el lateral. En colaboración con MandalaKaos. Por encargo: elige el color y el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 18,
    categories: ["hats", "parcerias"],
    images: [
      "/images/products/mandalakaos-baseline-hat/1.webp",
      "/images/products/mandalakaos-baseline-hat/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
    blank: "chapeus-panama",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cOCTQhRcTCnZE80dbic3",
    translations: {
      en: { name: "MandalaKaos Panama Hat", description: "Bucket hat with a geometric icosahedron embroidered on the front. In partnership with MandalaKaos. Made to order: pick the colour and thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Panamá MandalaKaos", description: "Chapéu panamá com um icosaedro geométrico bordado à frente. Em parceria com a MandalaKaos. Por encomenda: escolhe a cor e a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Panamá MandalaKaos", description: "Sombrero de pescador con un icosaedro geométrico bordado delante. En colaboración con MandalaKaos. Por encargo: elige el color y el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 18,
    categories: ["hats", "parcerias"],
    images: [
      "/images/products/mandalakaos-hat-set-1/1.webp",
      "/images/products/mandalakaos-hat-set-1/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
    blank: "chapeus-panama",
    threadColors: "all",
  },
  {
    _id: "price_1T3f5kCTQhRcTCnZzgLMsVcW",
    translations: {
      en: { name: "Pokemon Panama Hat", description: "Bucket hat with a Poké Ball embroidered on the front. Made to order: pick the colour and thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Panamá Pokemon", description: "Chapéu panamá com uma Poké Ball bordada à frente. Por encomenda: escolhe a cor e a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Panamá Pokemon", description: "Sombrero de pescador con una Poké Ball bordada delante. Por encargo: elige el color y el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 17,
    categories: ["hats"],
    images: [
      "/images/products/pokemon-hat/1.webp",
      "/images/products/pokemon-hat/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
    blank: "chapeus-panama",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cSCTQhRcTCnZVjwDl8cf",
    translations: {
      en: { name: "FREAK Beanie", description: "Beanie with “FREAK” embroidered on a front patch. Made to order: pick the colour and thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Gorro FREAK", description: "Gorro com «FREAK» bordado num patch à frente. Por encomenda: escolhe a cor e a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Gorro FREAK", description: "Gorro con «FREAK» bordado en un parche delantero. Por encargo: elige el color y el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 10,
    categories: ["hats"],
    images: [
      "/images/products/freak-beanie/1.webp",
      "/images/products/freak-beanie/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
    blank: "chapeus-gorro",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cSCTQhRcTCnZCtBPrhm5",
    translations: {
      en: { name: "FREAK Goggles Beanie", description: "Beanie with a pair of goggles embroidered on a front patch. Made to order: pick the colour and thread colour.", composition: "To be confirmed", care: "Hand wash in cold water and let it air dry." },
      pt: { name: "Gorro FREAK Goggles", description: "Gorro com uns óculos de aviador bordados num patch à frente. Por encomenda: escolhe a cor e a cor da linha.", composition: "A confirmar", care: "Lava à mão em água fria e deixa secar ao ar." },
      es: { name: "Gorro FREAK Goggles", description: "Gorro con unas gafas de aviador bordadas en un parche delantero. Por encargo: elige el color y el color del hilo.", composition: "Por confirmar", care: "Lava a mano en agua fría y deja secar al aire." },
    },
    price: 10,
    categories: ["hats"],
    images: [
      "/images/products/freak-beanie-set-1/1.webp",
      "/images/products/freak-beanie-set-1/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
    blank: "chapeus-gorro",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cTCTQhRcTCnZIjUQ6TD7",
    translations: {
      en: { name: "Velhote Hoodie", description: "Hoodie with the Velhote (the old timer) embroidered on the chest: striped cap, bushy moustache and plenty of attitude. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Hoodie Velhote", description: "Hoodie com o Velhote bordado no peito: boné às riscas, bigode farfalhudo e muita pinta. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Sudadera Velhote", description: "Sudadera con capucha con el Velhote (el abuelo) bordado en el pecho: gorra de rayas, bigote poblado y mucho estilo. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 36,
    categories: ["man"],
    images: [
      "/images/products/courage-dog-hoodie/1.webp",
      "/images/products/courage-dog-hoodie/2.webp",
    ],
    colors: ["Magenta"],
    sizes: ["M"],
    blank: "king-hood",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cUCTQhRcTCnZEfqP16OD",
    translations: {
      en: { name: "Fading Smile Hoodie", description: "Hoodie with a melting red smiley, green eyes and golden stars, embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Hoodie Fading Smile", description: "Hoodie com um smile vermelho a derreter, de olhos verdes e estrelas douradas, bordado à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Sudadera Fading Smile", description: "Sudadera con capucha con una cara sonriente roja que se derrite, ojos verdes y estrellas doradas, bordada delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 36,
    categories: ["man"],
    images: [
      "/images/products/fading-smile-hoodie/1.webp",
      "/images/products/fading-smile-hoodie/2.webp",
    ],
    colors: ["Grey"],
    sizes: ["M"],
    blank: "king-hood",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cVCTQhRcTCnZwUEPhkTk",
    translations: {
      en: { name: "Nami Hoodie", description: "Hoodie with Nami embroidered small on the chest, a subtle detail. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Hoodie Nami", description: "Hoodie com a Nami bordada em pequeno no peito, num detalhe discreto. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Sudadera Nami", description: "Sudadera con capucha con Nami bordada en pequeño en el pecho, un detalle discreto. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 36,
    categories: ["woman"],
    images: [
      "/images/products/nami-hoodie/1.webp",
      "/images/products/nami-hoodie/2.webp",
    ],
    colors: ["Dark Grey"],
    sizes: ["M"],
    blank: "queen-hood",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cWCTQhRcTCnZH9ldnB14",
    translations: {
      en: { name: "Sun & Moon Hoodie", description: "Hoodie with a sun and moon face in gold and cream, embroidered on the chest. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Hoodie Sol e Lua", description: "Hoodie com um sol e uma lua de rosto, em dourado e creme, bordados no peito. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Sudadera Sol y Luna", description: "Sudadera con capucha con un sol y una luna con rostro, en dorado y crema, bordados en el pecho. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 36,
    categories: ["woman"],
    images: [
      "/images/products/sun-moon-hoodie/1.webp",
      "/images/products/sun-moon-hoodie/2.webp",
    ],
    colors: ["Dark Grey"],
    sizes: ["M"],
    blank: "queen-hood",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cXCTQhRcTCnZmCgzM7C7",
    translations: {
      en: { name: "MandalaKaos Keychain", description: "Keychain on a dark green herringbone strap, with the FM logo embroidered in aqua and a metal ring. In partnership with MandalaKaos.", composition: "To be confirmed", care: "Wipe with a damp cloth." },
      pt: { name: "Porta-Chaves MandalaKaos", description: "Porta-chaves em fita espinhada verde-escura, com o logótipo FM bordado a verde-água e argola de metal. Em parceria com a MandalaKaos.", composition: "A confirmar", care: "Limpa com um pano húmido." },
      es: { name: "Llavero MandalaKaos", description: "Llavero de cinta de espiga verde oscuro, con el logotipo FM bordado en verde agua y anilla de metal. En colaboración con MandalaKaos.", composition: "Por confirmar", care: "Limpia con un paño húmedo." },
    },
    price: 7.5,
    categories: ["accessories", "parcerias"],
    images: [
      "/images/products/mandalakaos-keychain/1.webp",
      "/images/products/mandalakaos-keychain/2.webp",
    ],
    colors: ["Green"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9cZCTQhRcTCnZETSOCvlK",
    translations: {
      en: { name: "Courage Dog Sweatshirt 2", description: "Black sweatshirt with Courage the Cowardly Dog embroidered large on the back, running off with red eyes. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Sweat Courage Dog 2", description: "Sweat preta com o Courage, o cão cobarde, bordado em grande nas costas, a fugir de olhos vermelhos. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Sudadera Courage Dog 2", description: "Sudadera negra con Coraje, el perro cobarde, bordado en grande en la espalda, huyendo con los ojos rojos. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 45,
    categories: ["man"],
    images: [
      "/images/products/courage-dog-set-2/1.webp",
      "/images/products/courage-dog-set-2/2.webp",
    ],
    colors: ["Black"],
    sizes: ["M"],
    blank: "king-sweat",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cbCTQhRcTCnZMibfPIke",
    translations: {
      en: { name: "MandalaKaos Towel", description: "Grey towel with a line-drawn snake and the Freak Minimalism logo. In partnership with MandalaKaos.", composition: "To be confirmed", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Toalha MandalaKaos", description: "Toalha cinzenta com uma serpente desenhada em linha e o logótipo Freak Minimalism. Em parceria com a MandalaKaos.", composition: "A confirmar", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Toalla MandalaKaos", description: "Toalla gris con una serpiente dibujada en línea y el logotipo Freak Minimalism. En colaboración con MandalaKaos.", composition: "Por confirmar", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 37,
    categories: ["accessories", "parcerias"],
    images: [
      "/images/products/mandalakaos-towel/1.webp",
      "/images/products/mandalakaos-towel/2.webp",
      "/images/products/mandalakaos-towel/3.webp",
      "/images/products/mandalakaos-towel/4.webp",
    ],
    colors: ["Grey"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UA9ccCTQhRcTCnZdDqQi6qD",
    translations: {
      en: { name: "Freedom T-Shirt", description: "T-shirt with a black and pink outline butterfly and the word “Freedom” embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Freedom", description: "T-shirt com uma borboleta em traço preto e cor-de-rosa e a palavra «Freedom» bordadas à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Freedom", description: "Camiseta con una mariposa en trazo negro y rosa y la palabra «Freedom» bordadas delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["woman"],
    images: [
      "/images/products/freedom-tshirt/1.webp",
      "/images/products/freedom-tshirt/2.webp",
    ],
    colors: ["White"],
    sizes: ["M"],
    blank: "queen-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cdCTQhRcTCnZ28vj3v8U",
    translations: {
      en: { name: "F.T.C. T-Shirt", description: "T-shirt with “F.T.C.” embroidered in pink across the chest. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt F.T.C.", description: "T-shirt com «F.T.C.» bordado a cor-de-rosa no peito. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta F.T.C.", description: "Camiseta con «F.T.C.» bordado en rosa en el pecho. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["man"],
    images: [
      "/images/products/ftc-tshirt/1.webp",
      "/images/products/ftc-tshirt/2.webp",
    ],
    colors: ["Black"],
    sizes: ["M"],
    blank: "king-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9ceCTQhRcTCnZ9T6KYVZx",
    translations: {
      en: { name: "Japan Mask T-Shirt", description: "T-shirt with a Japanese fox mask (kitsune) in white and pink, and a katana, embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Máscara Japonesa", description: "T-shirt com uma máscara japonesa de raposa (kitsune), em branco e cor-de-rosa, e uma katana, bordadas à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Máscara Japonesa", description: "Camiseta con una máscara japonesa de zorro (kitsune), en blanco y rosa, y una katana, bordadas delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["woman"],
    images: [
      "/images/products/japan-mask-tshirt/1.webp",
      "/images/products/japan-mask-tshirt/2.webp",
    ],
    colors: ["White"],
    sizes: ["M"],
    blank: "queen-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cfCTQhRcTCnZx8GPMNeV",
    translations: {
      en: { name: "Minnie T-Shirt", description: "Kids' T-shirt with Minnie surrounded by hearts, embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Minnie", description: "T-shirt de criança com a Minnie rodeada de corações, bordada à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Minnie", description: "Camiseta infantil con Minnie rodeada de corazones, bordada delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["kids"],
    images: [
      "/images/products/minnie-tshirt/1.webp",
      "/images/products/minnie-tshirt/2.webp",
    ],
    colors: ["Black"],
    sizes: ["M"],
    blank: "kid-t-shirt",
    threadColors: "all",
  },
  {
    _id: "price_1UpVr4CTQhRcTCnZY180Zamp",
    translations: {
      en: { name: "Montijo T-Shirt", description: "T-shirt with a colour image of Montijo and the words “Montijo, Portugal”. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Montijo", description: "T-shirt com uma imagem a cores do Montijo e a assinatura «Montijo, Portugal». Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Montijo", description: "Camiseta con una imagen a color de Montijo y la firma «Montijo, Portugal». Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 12,
    categories: ["man"],
    images: [
      "/images/products/montijo-tshirt/1.webp",
      "/images/products/montijo-tshirt/2.webp",
      "/images/products/montijo-tshirt/3.webp",
      "/images/products/montijo-tshirt/4.webp",
    ],
    colors: ["White"],
    sizes: ["M"],
    blank: "king-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9chCTQhRcTCnZx5boo6ol",
    translations: {
      en: { name: "Nezuko T-Shirt", description: "T-shirt with Nezuko's face, pink eyes and bamboo muzzle, embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Nezuko", description: "T-shirt com o rosto da Nezuko, de olhos cor-de-rosa e bambu na boca, bordado à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Nezuko", description: "Camiseta con el rostro de Nezuko, ojos rosas y bambú en la boca, bordado delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["woman"],
    images: [
      "/images/products/nezuko-tshirt/1.webp",
      "/images/products/nezuko-tshirt/2.webp",
    ],
    colors: ["White"],
    sizes: ["M"],
    blank: "queen-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9chCTQhRcTCnZy8A3QWyX",
    translations: {
      en: { name: "Solo Leveling T-Shirt", description: "T-shirt with the chilling grin from Solo Leveling, in shades of blue, on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Solo Leveling", description: "T-shirt com o sorriso arrepiante de Solo Leveling, em tons de azul, à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Solo Leveling", description: "Camiseta con la sonrisa escalofriante de Solo Leveling, en tonos azules, delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["man"],
    images: [
      "/images/products/solo-leveling-tshirt/1.webp",
      "/images/products/solo-leveling-tshirt/2.webp",
    ],
    colors: ["White"],
    sizes: ["M"],
    blank: "king-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UA9cjCTQhRcTCnZXAlqZZLt",
    translations: {
      en: { name: "Sunflower T-Shirt", description: "T-shirt with a golden sunflower and pink flowers embroidered on the front. Made to order: pick the size, colour and thread colour.", composition: "100% cotton", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "T-Shirt Girassol", description: "T-shirt com um girassol dourado e flores cor-de-rosa bordados à frente. Por encomenda: escolhe o tamanho, a cor e a cor da linha.", composition: "100% algodão", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Camiseta Girasol", description: "Camiseta con un girasol dorado y flores rosas bordados delante. Por encargo: elige la talla, el color y el color del hilo.", composition: "100% algodón", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 17,
    categories: ["woman"],
    images: [
      "/images/products/sunflower-tshirt/1.webp",
      "/images/products/sunflower-tshirt/2.webp",
    ],
    colors: ["Black"],
    sizes: ["M"],
    blank: "queen-t-shirt-150",
    threadColors: "all",
  },
  {
    _id: "price_1UEpN8CTQhRcTCnZRFdNcLLf",
    translations: {
      en: { name: "Montijo Tote Bag", description: "Black tote bag with a colour image of Montijo and the words “Montijo, Portugal”.", composition: "To be confirmed", care: "Wash inside out at 30 °C. Don't iron over the design or tumble dry." },
      pt: { name: "Tote Bag Montijo", description: "Saco de pano preto com uma imagem a cores do Montijo e a assinatura «Montijo, Portugal».", composition: "A confirmar", care: "Lava do avesso a 30 °C. Não passes a ferro por cima do design nem uses a máquina de secar." },
      es: { name: "Tote bag Montijo", description: "Bolsa de tela negra con una imagen a color de Montijo y la firma «Montijo, Portugal».", composition: "Por confirmar", care: "Lava del revés a 30 °C. No planches sobre el diseño ni uses la secadora." },
    },
    price: 10,
    categories: ["accessories"],
    images: [
      "/images/products/montijo-totebag/1.webp",
      "/images/products/montijo-totebag/2.webp",
    ],
    colors: ["Black"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UEpN9CTQhRcTCnZ5dLMtRT0",
    translations: {
      en: { name: "Feather Earring", description: "Handmade earring with pink and white feathers and beads. One-off piece: there is only this one.", composition: "To be confirmed", care: "Keep away from water, perfume and creams. Store somewhere dry." },
      pt: { name: "Brinco Pena", description: "Brinco feito à mão, com penas cor-de-rosa e brancas e contas. Peça única: só existe esta.", composition: "A confirmar", care: "Evita o contacto com água, perfume e cremes. Guarda num sítio seco." },
      es: { name: "Pendiente Pluma", description: "Pendiente hecho a mano, con plumas rosas y blancas y cuentas. Pieza única: solo existe esta.", composition: "Por confirmar", care: "Evita el contacto con agua, perfume y cremas. Guárdala en un lugar seco." },
    },
    edition: "unique",
    price: 5,
    categories: ["artesanato"],
    images: [
      "/images/products/feather-earring/1.webp",
      "/images/products/feather-earring/2.webp",
    ],
    colors: ["Pink"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UEpNACTQhRcTCnZggfFb7bX",
    translations: {
      en: { name: "Medium Dreamcatcher", description: "Handmade dreamcatcher in purple and lilac, with tassels and a clip to hang it. One-off piece: there is only this one.", composition: "To be confirmed", care: "Dust gently with a dry cloth or a soft brush." },
      pt: { name: "Espanta-Espíritos Médio", description: "Espanta-espíritos feito à mão, em roxo e lilás, com franjas e mosquetão para pendurar. Peça única: só existe esta.", composition: "A confirmar", care: "Tira o pó com cuidado, com um pano seco ou um pincel macio." },
      es: { name: "Atrapasueños Mediano", description: "Atrapasueños hecho a mano, en morado y lila, con flecos y mosquetón para colgar. Pieza única: solo existe esta.", composition: "Por confirmar", care: "Quita el polvo con cuidado, con un paño seco o un pincel suave." },
    },
    edition: "unique",
    price: 10,
    categories: ["artesanato"],
    images: [
      "/images/products/dreamcatcher-medium/1.webp",
      "/images/products/dreamcatcher-medium/2.webp",
    ],
    colors: ["Purple"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UEpNBCTQhRcTCnZZX0dcdRD",
    translations: {
      en: { name: "Beaded Bracelet", description: "Handmade bracelet with purple and lilac beads on a cord. One-off piece: there is only this one.", composition: "To be confirmed", care: "Keep away from water, perfume and creams. Store somewhere dry." },
      pt: { name: "Pulseira de Contas", description: "Pulseira feita à mão, com contas roxas e lilás num cordão. Peça única: só existe esta.", composition: "A confirmar", care: "Evita o contacto com água, perfume e cremes. Guarda num sítio seco." },
      es: { name: "Pulsera de Cuentas", description: "Pulsera hecha a mano, con cuentas moradas y lilas en un cordón. Pieza única: solo existe esta.", composition: "Por confirmar", care: "Evita el contacto con agua, perfume y cremas. Guárdala en un lugar seco." },
    },
    edition: "unique",
    price: 2.5,
    categories: ["artesanato"],
    images: [
      "/images/products/beaded-bracelet/1.webp",
      "/images/products/beaded-bracelet/2.webp",
    ],
    colors: ["Purple"],
    sizes: ["Tamanho Único"],
  },
  {
    _id: "price_1UEpNDCTQhRcTCnZVzw3sfYC",
    translations: {
      en: { name: "Painting “-”", description: "Abstract painting: geometric shapes in aqua, orange and black, with fluid swirls of purple and blue. One-off piece: there is only this one.", composition: "To be confirmed", care: "Hang away from direct sunlight and damp. Dust with a soft, dry cloth." },
      pt: { name: "Pintura «-»", description: "Pintura abstrata: formas geométricas em verde-água, laranja e preto, com manchas fluidas em roxo e azul. Peça única: só existe esta.", composition: "A confirmar", care: "Pendura longe da luz direta do sol e da humidade. Tira o pó com um pano seco e macio." },
      es: { name: "Pintura «-»", description: "Pintura abstracta: formas geométricas en verde agua, naranja y negro, con manchas fluidas en morado y azul. Pieza única: solo existe esta.", composition: "Por confirmar", care: "Cuélgala lejos de la luz directa del sol y de la humedad. Quita el polvo con un paño seco y suave." },
    },
    edition: "unique",
    price: 90,
    categories: ["art"],
    images: [
      "/images/products/painting-dash/1.webp",
      "/images/products/painting-dash/2.webp",
    ],
    colors: ["Green"],
    sizes: ["Tamanho Único"],
  },
];

// Ordered for display rather than for maintenance: mixProducts interleaves the
// categories so the grid never shows one solid block per family. Use this for
// any customer-facing listing (home page, search); `products` stays complete and
// in source order so direct product URLs and generateStaticParams keep working.
//
// Anything tagged `test` is excluded: add such an entry to run a real checkout
// against a cheap product without exposing it to customers. It stays reachable
// at /test/<price-id>, is left out of "you might also like", renders
// noindex/nofollow, and is exempt from the shipping rate.
export const storefrontProducts: Product[] = mixProducts(
  products.filter((product) => !product.categories.includes("test")),
);
