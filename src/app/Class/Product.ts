import {Specification} from './Specification';


export class Product {

    sku: number;
    name: string;
    image: string;
    specifications: Specification;


    constructor(sku: number, name:  string, img: string, specifications: Specification) {
        this.sku = sku;
        this.name = name;
        this.image = img;
        this.specifications = specifications;
    }




}
