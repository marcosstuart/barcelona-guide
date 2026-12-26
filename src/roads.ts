import carJson from './data/car-times.json'
import linesJson from './data/trips-lines.json'

/** Percursos de carro dos passeios e roteiros, calculados sobre o OpenStreetMap. */
export const roads = linesJson as unknown as Record<string, { m: number; min: number; line: [number, number][] }>
export const roadTime = (min: number) => { const r = Math.round(min / 5) * 5, h = Math.floor(r / 60), m = r % 60; return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min` }
export const roadText = (key: string) => { const r = roads[key]; return r && `cerca de ${Math.round(r.m / 1000)} km e ${roadTime(r.min)} ao volante, sem trânsito nem paradas` }
/** Tempo de carro de Barcelona até um lugar, só a ida (src/data/car-times.json); vazio se o guia não o calculou. */
export const driveTime = (id: string) => { const c = (carJson as Record<string, { min: number; km: number }>)[id]; return c && roadTime(c.min) }
