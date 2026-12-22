export const LAB_HREFS = [['01', '#ekspertiza'], ['02', '#arxiv'], ['03', '#protokol'], ['04', '#savollar']];

// Namuna tuzilmasi: marks[i] — i-bo'lak belgilanganmi (n — belgi raqami)
export const SPEC = {
  sms: { id: 'UZ-8841', score: 92, marks: [null, { n: 1 }, null, { n: 2 }, null, { n: 3, tone: 'cobalt' }] },
  link: { id: 'URL-4092', score: 92, mono: true, marks: [null, { n: 1 }, null, { n: 2, tone: 'cobalt' }] },
  contract: { id: 'DOC-1120', score: 74, marks: [null, { n: 1 }, null, { n: 2, tone: 'cobalt' }, null] },
};