import { crearImagenOG, OG_SIZE, OG_CONTENT_TYPE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'NOM-015-STPS y las condiciones térmicas elevadas en el trabajo';

export default function Image() {
  return crearImagenOG({
    eyebrow: 'Normativa · NOM-015-STPS-2001',
    titulo: 'El calor en tu planta es una obligación que se inspecciona',
    pie: 'Qué obliga la norma y qué cuenta como medida de control.',
    dato: '38 °C',
    datoPie: 'Umbral corporal',
  });
}
