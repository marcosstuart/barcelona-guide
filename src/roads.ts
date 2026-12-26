import linesJson from './data/trips-lines.json'

/** Percursos de carro dos passeios e roteiros, calculados sobre o OpenStreetMap. */
export const roads = linesJson as unknown as Record<string, { m: number; min: number; line: [number, number][] }>
export const roadTime = (min: number) => { const r = Math.round(min / 5) * 5, h = Math.floor(r / 60), m = r % 60; return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min` }
export const roadText = (key: string) => { const r = roads[key]; return r && `cerca de ${Math.round(r.m / 1000)} km e ${roadTime(r.min)} ao volante, sem trânsito nem paradas` }
