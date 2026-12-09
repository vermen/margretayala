export interface ProcessScene {
  id: string;
  title: string;
  description: string;
  tone: "wine" | "pink" | "raspberry";
  photo?: { src: string; alt: string };
}

export const processScenes: readonly ProcessScene[] = [
  {
    id: "design",
    title: "Diseño a medida",
    description: "Conversamos sobre lo que imaginas y elegimos contigo la silueta y los materiales.",
    tone: "wine",
  },
  {
    id: "details",
    title: "El cuidado de cada detalle",
    description: "Damos forma a la prenda y cuidamos cada acabado para que refleje tu estilo.",
    tone: "pink",
  },
  {
    id: "fitting",
    title: "El ajuste final",
    description: "Probamos la prenda y afinamos el ajuste para que te sientas cómoda al llevarla.",
    tone: "raspberry",
  },
];
