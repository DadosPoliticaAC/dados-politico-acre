const officialPhotos: Record<string, string> = {
  "gladson cameli": "https://upload.wikimedia.org/wikipedia/commons/f/f0/Retrato_oficial_Gladson_Cameli_2019.jpg",
};

const chamberIds: Record<string, string> = {
  "alan rick": "178836",
  "antonia lucia": "123756",
  "coronel ulysses": "220590",
  "eduardo velloso": "220589",
  "meire serafim": "220591",
  "roberto duarte": "220588",
  "socorro neri": "104552",
  "ze adriano": "230768",
  "zezinho barbary": "220592",
};

function normalizeName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function politicianPhoto(name: string, savedUrl?: string | null) {
  if (savedUrl) return savedUrl;
  const normalized = normalizeName(name);
  if (officialPhotos[normalized]) return officialPhotos[normalized];
  const id = chamberIds[normalized];
  return id ? `https://www.camara.leg.br/internet/deputado/bandep/pagina_do_deputado/${id}.jpg` : null;
}
