export interface IFilters {
  [key: string]: string | undefined;
}

export interface Data {
  [key: string]: string | number | undefined;
  id?: number | string;
}

export type Order = 'asc' | 'desc';

export interface HeadCell {
  id: keyof Data;
  label: string;
  isButton?: boolean;
}

