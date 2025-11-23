export interface ProductData {
  id: string;
  name: string;
  price: number;
}

export interface IProductService {
  getProductById(id: string): Promise<ProductData | null>;
}
