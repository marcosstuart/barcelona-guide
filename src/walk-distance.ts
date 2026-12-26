/** Distâncias dos percursos a pé, como aparecem na tela. Sem dependências: também usado nos testes. */
const ten = (m: number) => Math.max(10, Math.round(m / 10) * 10)
/** "90 m"; "1,09 km". Sempre a 10 m, para a soma dos trechos dar o total. */
export const formatWalk = (m: number) => (ten(m) < 1000 ? `${ten(m)} m` : `${String(ten(m) / 1000).replace('.', ',')} km`)
export const walkTotal = (legs: { m: number }[]) => legs.reduce((n, t) => n + ten(t.m), 0)
