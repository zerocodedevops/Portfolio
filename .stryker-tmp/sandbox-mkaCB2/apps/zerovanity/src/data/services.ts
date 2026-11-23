// @ts-nocheck
export type ServiceItem = {
  id: string;
  title: string;
  description?: string;
  duration: string;
  price?: number;
};

export type ServiceCategory = {
  id: string;
  title: string;
  services: ServiceItem[];
};

export const SERVICE_CATALOG: ServiceCategory[] = [
  {
    id: "color",
    title: "COLOR",
    services: [
      {
        id: "henna",
        title: "Henna",
        description: "Henna raices",
        duration: "1h 10 min",
        price: 60,
      },
      {
        id: "tinte-raiz",
        title: "Tinte Raiz",
        description: "Retoque de raices",
        duration: "1h 15 min",
        price: 45,
      },
      {
        id: "mechas",
        title: "Mechas",
        description:
          "Nuestra famosa técnica Mix&Match, sutiles brillos que iluminan",
        duration: "1h 55 min",
        price: 85,
      },
      {
        id: "retoque-mechas",
        title: "Retoque de mechas",
        description: "Media cabeza de mechas. Zona superior y laterales",
        duration: "1h 40 min",
        price: 70,
      },
      {
        id: "medio-retoque-mechas",
        title: "Medio retoque de mechas",
        description: "Solo contorno y zona superior",
        duration: "1h 20 min",
        price: 55,
      },
      {
        id: "apano-mechas",
        title: "Apaño mechas",
        description: "Solo contorno y raya",
        duration: "1h 10 min",
        price: 45,
      },
      {
        id: "babylight",
        title: "Babylight",
        description: "Mechas extra finas por todo el cabello",
        duration: "1h 55 min",
        price: 95,
      },
      {
        id: "balayage",
        title: "Balayage",
        description: "Mechas a mano alzada degradadas y con falsa raíz",
        duration: "2h 5 min",
        price: 120,
      },
      {
        id: "puntos-luz",
        title: "Puntos de luz PPC",
        description:
          "Puntos de luz en toda la melena para dar un punto de color natural",
        duration: "1h 55 min",
        price: 65,
      },
      {
        id: "mechas-henna",
        title: "Mechas y henna",
        description:
          "Mechas en todo el cabello más nuestro barro/ henna para cubrir canas",
        duration: "2h 5 min",
        price: 110,
      },
      {
        id: "tinte-reflejos",
        title: "Tinte y reflejos",
        description: "Retoque de raíz más reflejos en todo el cabello",
        duration: "2h",
        price: 90,
      },
      {
        id: "retoque-henna",
        title: "Retoque de Henna",
        description:
          "Retoque de raíces en media cabeza, zona superior y laterales",
        duration: "1h 5 min",
        price: 50,
      },
      {
        id: "retoque-tinte",
        title: "Retoque tinte",
        description: "Raíces de media cabeza, zona superior y laterales",
        duration: "1h 5 min",
        price: 40,
      },
      {
        id: "mini-apano",
        title: "Mini apaño",
        description: "Retoque de contorno y raya.",
        duration: "1h 5 min",
        price: 35,
      },
      {
        id: "matiz",
        title: "Matiz",
        description:
          "Coloración suave para cambiar el tono de la melena y dar brillo",
        duration: "20 min",
        price: 30,
      },
      {
        id: "agua-clara",
        title: "Agua clara",
        description:
          "Clarificante para base natural que desea dar un toque más claro",
        duration: "55 min",
        price: 45,
      },
      {
        id: "decoloracion",
        title: "Decoloración",
        description:
          "Decoración de raíz para dejar el pelo rubio o eliminar un tinte",
        duration: "1h 20 min",
        price: 80,
      },
      {
        id: "mechas-manicura",
        title: "Mechas y Manicura",
        description: "Trabajo de mechas de cualquier tipo. Incluye manicura",
        duration: "1h 50 min",
        price: 110,
      },
      {
        id: "tinte-manicura",
        title: "Tinte y Manicura",
        description:
          "Aplicación tinte y en tiempo de exposición manicura completa",
        duration: "1h 20 min",
        price: 70,
      },
    ],
  },
  {
    id: "cortes",
    title: "CORTES",
    services: [
      {
        id: "lavar-corte",
        title: "Lavar y corte",
        description: "Solo Corte y lavar *NO INCLUYE PEINADO",
        duration: "40 min",
        price: 35,
      },
      {
        id: "corte-hombre",
        title: "Corte hombre",
        description: "CORTE CON ESTILO",
        duration: "35 min",
        price: 25,
      },
      {
        id: "corte-nino",
        title: "Corte niño/A",
        description: "Corte niñ@ hasta 8 años",
        duration: "20 min",
        price: 20,
      },
      {
        id: "corte-flequillo",
        title: "Corte de flequillo",
        description: "Retoque de flequillo",
        duration: "10 min",
        price: 10,
      },
    ],
  },
  {
    id: "peinar",
    title: "PEINAR Y SECAR",
    services: [
      {
        id: "peinar-servicio",
        title: "Peinar",
        description: "Servicio para añadir al corte o a servicio de color",
        duration: "25 min",
        price: 25,
      },
      {
        id: "peinar-tenacilla",
        title: "Peinar tenacilla/plancha",
        description: "TENACILLA/PLANCHA",
        duration: "45 min",
        price: 35,
      },
      {
        id: "lavar-peinar",
        title: "Lavar+ Peinar",
        description: "Solo para servicio único de peinado, incluye el lavado",
        duration: "40 min",
        price: 40,
      },
      {
        id: "secar-frontal",
        title: "Secar frontal",
        description:
          "Secado del cabello al aire con peinado en la zona del contorno",
        duration: "10 min",
        price: 15,
      },
      {
        id: "secar-difusor",
        title: "Secar difusor",
        description: "Secado del cabello con difusor",
        duration: "15 min",
        price: 15,
      },
      {
        id: "recogido",
        title: "Recogido",
        description: "Recogido, incluye lavado y peinado",
        duration: "1h 15 min",
        price: 60,
      },
      {
        id: "trenza-semi",
        title: "Trenza o semirecogido",
        description: "Peinado y trenza o semirecogido, incluye lavado",
        duration: "1h",
        price: 50,
      },
    ],
  },
  {
    id: "tratamientos",
    title: "TRATAMIENTOS",
    services: [
      {
        id: "shift-detox",
        title: "Shift Detoxificante",
        description:
          "TRATAMIENTO DETOXIFICANTE CAPILAR, PARA UN CUERO CABELLUDO GRASO O CON CASPA",
        duration: "35 min",
        price: 45,
      },
      {
        id: "olaplex",
        title: "Olaplex Reestructuración",
        description: "TRATAMIENTO RECONSTRUCTIVO Y FORTALECEDOR",
        duration: "1h 20 min",
        price: 60,
      },
      {
        id: "inner-hidratacion",
        title: "Inner hidratación",
        description: "TRATAMIENTO HIDRATANTE PARA RELLENAR EL PELO DE AGUA",
        duration: "50 min",
        price: 50,
      },
      {
        id: "nourishing",
        title: "Nourising nutrición",
        description:
          "TRATAMIENTO BIFÁSICO NUTRITIVO PARA ENGROSAR Y DAR BRILLO",
        duration: "1h 15 min",
        price: 70,
      },
      {
        id: "nourishing-inner",
        title: "Nourising Inner",
        description:
          "TRATAMIENTO BIFÁSICO, COMBINA LOS INGREDIENTES MAS HUMECTANTES",
        duration: "1h",
        price: 65,
      },
      {
        id: "repumpling",
        title: "Repumpling Hidratación",
        description:
          "TRATAMIENTO BIFÁSICO HIDRATANTE Y HUMECTANTE DE ÁCIDO HIALURÓNICO",
        duration: "45 min",
        price: 55,
      },
      {
        id: "proshield",
        title: "Proshild Proteínas",
        description:
          "Tratamiento antioxidante para engrosar, dar fuerza y aportar proteínas",
        duration: "1h",
        price: 55,
      },
      {
        id: "stain-glass",
        title: "Stain Glass Baño Brillo",
        description:
          "BAÑO DE BRILLO efecto espejo. Cuando la luz choque contra el cabello deslumbrará",
        duration: "1h",
        price: 40,
      },
      {
        id: "antifrizz",
        title: "Antifrizz",
        description: "TRATAMIENTO ANTIENCRESPAMIENTO",
        duration: "2h 40 min",
        price: 180,
      },
      {
        id: "alisado",
        title: "Alisado",
        description: "TRATAMIENTO TERMOACTIVO PARA ALISAR EL CABELLO",
        duration: "2h 30 min",
        price: 200,
      },
      {
        id: "inner-promo",
        title: "Inner promo",
        duration: "40 min",
        price: 40,
      },
      {
        id: "arkitech",
        title: "Arkitech",
        description: "TRATAMIENTO DE REESTRUCTURACION , APORTA BRILLO Y FUERZA",
        duration: "35 min",
        price: 45,
      },
      { id: "no-breaker", title: "NO BREAKER", duration: "45 min", price: 35 },
      {
        id: "colageno",
        title: "Colágeno",
        description:
          "Tratamiento de hidratación y fuerza, de un brillo espectacular",
        duration: "30 min",
        price: 45,
      },
    ],
  },
  {
    id: "nails",
    title: "NAILS",
    services: [
      {
        id: "manicura-expres",
        title: "Manicura exprés",
        description:
          "Limar, hidratación de cutículas y manos, esmaltado color.",
        duration: "20 min",
        price: 15,
      },
      {
        id: "esmaltar",
        title: "Esmaltar uñas",
        description: "Solo incluye esmaltado de uñas con OPI",
        duration: "10 min",
        price: 12,
      },
      {
        id: "manicura",
        title: "Manicura",
        description:
          "Manicura completa by OPI. Limar, exfoliante de cutícula, retirar pieles",
        duration: "30 min",
        price: 25,
      },
      {
        id: "manicura-hombre",
        title: "Manicura hombre",
        duration: "25 min",
        price: 20,
      },
      { id: "gel-opi", title: "Gel Opi", duration: "20 min", price: 30 },
      {
        id: "pedicura-opi",
        title: "Pedicura by OPI",
        description:
          "Pedicura completa, limado de planta con la fabulosa lima de OPI",
        duration: "1h",
        price: 45,
      },
      {
        id: "pedicura-express",
        title: "Pedicura expréss",
        description: "Limar,hidratacion de cutículas , masaje y esmaltado",
        duration: "30 min",
        price: 30,
      },
    ],
  },
  {
    id: "makeup-depil",
    title: "MAQUILLAJE Y DEPILACIÓN",
    services: [
      {
        id: "maquillaje",
        title: "Maquillaje",
        description: "MAKE UP DE LO MÁS NATURAL Y FAVORECEDOR",
        duration: "55 min",
        price: 50,
      },
      {
        id: "limpieza-cejas",
        title: "Limpieza cejas",
        duration: "10 min",
        price: 10,
      },
      { id: "labio", title: "Labio", duration: "10 min", price: 8 },
    ],
  },
  {
    id: "extensiones",
    title: "EXTENSIONES",
    services: [
      {
        id: "poner-extensiones",
        title: "Poner extensiones",
        description:
          "Poner extensiónes. Contactar con el salón, es un servicio complejo",
        duration: "25 min",
        price: 100,
      },
      {
        id: "quitar-extensiones",
        title: "Quitar extensiones",
        description: "Quitar extensiones adhesivas",
        duration: "40 min",
        price: 50,
      },
    ],
  },
];
