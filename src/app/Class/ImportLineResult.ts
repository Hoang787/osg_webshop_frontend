


export type ImportStatus = 'OK' | 'LOW_STOCK' | 'NOT_FOUND' | 'INVALID';


export interface ImportLineRequest {
  sku: string;
  quantity: number;
}


export interface ImportLineResult {
  sku: string;
  product: string | null;
  price: number | null;
  discount: number | null;
  netPrice: number | null;
  quantity: number;
  stock: number | null;
  total: number | null;
  status: ImportStatus;
  message: string | null;
  rows?: number[];
}


export interface ParsedLine extends ImportLineRequest {
  rows: number[];
}


export interface ParsedFile {
  lines: ParsedLine[];
  invalid: ImportLineResult[];
}
