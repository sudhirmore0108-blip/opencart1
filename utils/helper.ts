export class Helper {
    static convertPriceToNumber(price: string): number {
        return Number(price.replace(/[^\d.]/g, ''));
    }

    static getProductDetails() {
        const isAbstracta = process.env.WEB_APP_URL?.includes('opencart.abstracta.us');
        return {
            productName: "MacBook",
            productQuantity: "1",
            totalPrice: isAbstracta ? "$500.00" : "$602.00"
        };
    }

    static getLoginDetails() {
        return {
            email: "manu@xyz.com",
            password: "test@123"
        };
    }
}
