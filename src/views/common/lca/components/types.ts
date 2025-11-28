export interface TabConfig {
  name: string;
  label: string;
  level: number;
  columns: {
    prop: string;
    label: string;
  }[];
}
