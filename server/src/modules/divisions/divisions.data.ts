/**
 * The 13 Divisional Secretariat (DS) divisions of the Colombo District covered by Livoreya.
 * Boundaries and population come later from HDX (see docs/data.md); this list is the fixed
 * reference used to seed the database and to check division names everywhere else.
 */
export interface DivisionSeed {
  slug: string;
  name: string;
  nameSi: string;
  order: number;
}

export const DIVISIONS: readonly DivisionSeed[] = [
  { order: 1, slug: 'colombo', name: 'Colombo', nameSi: 'කොළඹ' },
  { order: 2, slug: 'thimbirigasyaya', name: 'Thimbirigasyaya', nameSi: 'තිඹිරිගස්යාය' },
  { order: 3, slug: 'dehiwala', name: 'Dehiwala', nameSi: 'දෙහිවල' },
  { order: 4, slug: 'ratmalana', name: 'Ratmalana', nameSi: 'රත්මලාන' },
  { order: 5, slug: 'moratuwa', name: 'Moratuwa', nameSi: 'මොරටුව' },
  { order: 6, slug: 'kesbewa', name: 'Kesbewa', nameSi: 'කැස්බෑව' },
  { order: 7, slug: 'maharagama', name: 'Maharagama', nameSi: 'මහරගම' },
  { order: 8, slug: 'kotte', name: 'Kotte', nameSi: 'කෝට්ටේ' }, // Sri Jayawardenepura Kotte
  { order: 9, slug: 'kaduwela', name: 'Kaduwela', nameSi: 'කඩුවෙල' },
  { order: 10, slug: 'kolonnawa', name: 'Kolonnawa', nameSi: 'කොළොන්නාව' },
  { order: 11, slug: 'padukka', name: 'Padukka', nameSi: 'පාදුක්ක' },
  { order: 12, slug: 'homagama', name: 'Homagama', nameSi: 'හෝමාගම' },
  { order: 13, slug: 'seethawaka', name: 'Seethawaka', nameSi: 'සීතාවක' },
];
