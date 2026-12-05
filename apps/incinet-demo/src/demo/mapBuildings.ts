import type { Building } from '../types';

type DemoSite = [name: string, latitude: number, longitude: number];

const sitesByArea: Record<string, DemoSite[]> = {
  'Madrid Centro y Retiro': [
    ['Edificio Alba', 40.4235, -3.7114],
    ['Centro Bruma', 40.4197, -3.6867],
    ['Edificio Azahar', 40.4126, -3.6781],
    ['Torre Calima', 40.4067, -3.7061],
    ['Centro Mirto', 40.4001, -3.6872],
    ['Edificio Estela', 40.4306, -3.6949],
    ['Edificio Acanto', 40.4159, -3.7167],
  ],
  'Madrid Norte': [
    ['Torre Boreal', 40.4624, -3.6917],
    ['Edificio Dalia', 40.4484, -3.7045],
    ['Centro Órbita', 40.4786, -3.6896],
    ['Edificio Alisio', 40.4913, -3.6967],
    ['Torre Vega', 40.5091, -3.6725],
    ['Edificio Lirio', 40.4721, -3.7240],
    ['Centro Albor', 40.4949, -3.7256],
    ['Edificio Nácar', 40.4582, -3.6695],
  ],
  'Madrid Este': [
    ['Edificio Arcilla', 40.4458, -3.6491],
    ['Centro Acacia', 40.4361, -3.6252],
    ['Torre Helio', 40.4449, -3.6036],
    ['Edificio Senda', 40.4243, -3.6143],
    ['Centro Dintel', 40.4161, -3.6275],
    ['Edificio Olmo', 40.4053, -3.6026],
    ['Torre Ámbar', 40.3975, -3.6129],
    ['Centro Sabina', 40.4653, -3.6098],
  ],
  'Madrid Sur': [
    ['Edificio Clavel', 40.3899, -3.6987],
    ['Centro Pórtico', 40.3758, -3.7106],
    ['Torre Sauce', 40.3674, -3.6927],
    ['Edificio Vela', 40.3868, -3.6678],
    ['Centro Mimbre', 40.3742, -3.6608],
    ['Edificio Fresnedal', 40.3574, -3.6803],
    ['Torre Encina', 40.3448, -3.6961],
    ['Edificio Siroco', 40.3950, -3.7264],
  ],
  'Madrid Oeste': [
    ['Centro Jara', 40.4330, -3.7256],
    ['Edificio Cedro', 40.4519, -3.7448],
    ['Torre Cobalto', 40.4793, -3.7862],
    ['Edificio Umbral', 40.4238, -3.7698],
    ['Centro Madroño', 40.3947, -3.7676],
    ['Edificio Brezo', 40.3807, -3.7410],
    ['Torre Náyade', 40.4026, -3.7378],
  ],
  'Rivas-Vaciamadrid': [
    ['Edificio Horizonte', 40.3689, -3.5268],
    ['Centro Alondra', 40.3520, -3.5435],
    ['Torre Serbal', 40.3402, -3.5327],
    ['Edificio Cuenca', 40.3299, -3.5187],
    ['Centro Talud', 40.3590, -3.5489],
  ],
  'Corredor del Henares': [
    ['Edificio Vértice', 40.4276, -3.5665],
    ['Centro Ladera', 40.4211, -3.5362],
    ['Torre Zafiro', 40.4534, -3.4881],
    ['Edificio Caléndula', 40.4729, -3.4584],
  ],
};

export function createMapBuildings(createdAt: string): Building[] {
  return Object.entries(sitesByArea).flatMap(([region, sites]) =>
    sites.map(([name, latitude, longitude], index) => ({
      id: 'map-' + name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll(' ', '-'),
      name: name + ' (demo)',
      region,
      address: 'Ubicación simulada en ' + region,
      floors: Array.from({ length: 2 + index % 4 }, (_, floor) => floor === 0 ? 'PB' : String(floor)),
      latitude,
      longitude,
      createdAt,
    })),
  );
}
