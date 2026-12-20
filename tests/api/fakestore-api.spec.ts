import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';

dotenv.config({ override: true });

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const VALID_USERNAME = process.env.USERNAME;
const VALID_PASSWORD = process.env.PASSWORD;
const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
const USER_ID = Number(process.env.USER_ID ?? 1);
const CART_ID = Number(process.env.CART_ID ?? 1);
const LIMIT = Number(process.env.LIMIT ?? 3);
const START_DATE = process.env.START_DATE ?? '2019-12-10';
const END_DATE = process.env.END_DATE ?? '2020-10-10';

if (!VALID_USERNAME || !VALID_PASSWORD) {
    throw new Error('USERNAME and PASSWORD must be configured for FakeStore API tests.');
}

type Product = {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
};

type User = {
    id: number;
    email: string;
    username: string;
    password: string;
    name: {
        firstname: string;
        lastname: string;
    };
    address: {
        geolocation: {
            lat: string;
            long: string;
        };
        city: string;
        street: string;
        number: number;
        zipcode: string;
    };
    phone: string;
};

type Cart = {
    id: number;
    userId: number;
    date: string;
    products: Array<{
        productId: number;
        quantity: number;
    }>;
};

const productPayload = {
    title: 'Automation Product',
    price: 19.99,
    description: 'Deterministic product created by the API test.',
    category: 'electronics',
    image: 'https://example.com/automation-product.jpg'
};

const updatedProductPayload = {
    ...productPayload,
    title: 'Updated Automation Product',
    price: 29.99
};

const userPayload = {
    email: 'automation.user@example.com',
    username: 'automation_user',
    password: 'automation_password',
    name: {
        firstname: 'Automation',
        lastname: 'User'
    },
    address: {
        city: 'Test City',
        street: 'Test Street',
        number: 123,
        zipcode: '12345',
        geolocation: {
            lat: '0',
            long: '0'
        }
    },
    phone: '1234567890'
};

const updatedUserPayload = {
    ...userPayload,
    email: 'updated.automation.user@example.com',
    username: 'updated_automation_user',
    name: {
        firstname: 'Updated',
        lastname: 'User'
    }
};

const cartPayload = {
    userId: USER_ID,
    date: '2020-10-10',
    products: [
        {
            productId: 1,
            quantity: 2
        }
    ]
};

const updatedCartPayload = {
    ...cartPayload,
    products: [
        {
            productId: 1,
            quantity: 4
        }
    ]
};

function replaceRoute(route: string, params: Record<string, string | number>): string {
    let resolvedRoute = route;
    for (const [name, value] of Object.entries(params)) {
        resolvedRoute = resolvedRoute.replace(`{${name}}`, String(value));
    }
    return resolvedRoute;
}

function assertProduct(product: Product, expectedId?: number): void {
    expect(typeof product.id, 'Product id should be a number').toBe('number');
    expect(typeof product.title, 'Product title should be a string').toBe('string');
    expect(typeof product.price, 'Product price should be a number').toBe('number');
    expect(typeof product.category, 'Product category should be a string').toBe('string');
    expect(typeof product.image, 'Product image should be a string').toBe('string');
    if (expectedId !== undefined) {
        expect(product.id, 'Returned product id should match the requested id').toBe(expectedId);
    }
}

function assertUser(user: User, expectedId?: number): void {
    expect(typeof user.id, 'User id should be a number').toBe('number');
    expect(typeof user.email, 'User email should be a string').toBe('string');
    expect(typeof user.username, 'User username should be a string').toBe('string');
    expect(typeof user.name?.firstname, 'User first name should be a string').toBe('string');
    expect(typeof user.name?.lastname, 'User last name should be a string').toBe('string');
    if (expectedId !== undefined) {
        expect(user.id, 'Returned user id should match the requested id').toBe(expectedId);
    }
}

function assertCart(cart: Cart, expectedId?: number): void {
    expect(typeof cart.id, 'Cart id should be a number').toBe('number');
    expect(typeof cart.userId, 'Cart user id should be a number').toBe('number');
    expect(typeof cart.date, 'Cart date should be a string').toBe('string');
    expect(Array.isArray(cart.products), 'Cart products should be an array').toBeTruthy();
    if (expectedId !== undefined) {
        expect(cart.id, 'Returned cart id should match the requested id').toBe(expectedId);
    }
}

function validateSchema(schemaPath: string, responseBody: unknown): void {
    const schema = DataProvider.readJson(schemaPath);
    const ajv = new Ajv({ allErrors: true });
    const validate = ajv.compile(schema);
    const valid = validate(responseBody);
    expect(valid, `Schema validation failed: ${JSON.stringify(validate.errors)}`).toBeTruthy();
}

test.describe('Authentication API Tests', () => {
    test('POST - Successful Login @master @sanity @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: {
                username: VALID_USERNAME,
                password: VALID_PASSWORD
            }
        });

        expect(response.status(), 'Successful login should return status 201').toBe(201);
        const responseBody = await response.json();
        expect(typeof responseBody.token, 'Login token should be a string').toBe('string');
        expect(responseBody.token.length, 'Login token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Invalid Login @master @sanity @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
            data: {
                username: 'invalid_user',
                password: 'invalid_password'
            }
        });

        expect(response.status(), 'Invalid login should return status 401').toBe(401);
        const responseBody = await response.text();
        expect(
            responseBody,
            'Invalid login should return the expected authentication error'
        ).toBe('username or password is incorrect');
    });
});

test.describe('Products API Tests', () => {
    test('GET - All Products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

        expect(response.status(), 'Get all products should return status 200').toBe(200);
        const responseBody: Product[] = await response.json();
        expect(Array.isArray(responseBody), 'Products response should be an array').toBeTruthy();
        expect(responseBody.length, 'Products response should not be empty').toBeGreaterThan(0);
        assertProduct(responseBody[0]);
    });

    test('GET - Product by ID @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get product by id should return status 200').toBe(200);
        const responseBody: Product = await response.json();
        assertProduct(responseBody, PRODUCT_ID);
    });

    test('GET - Products with Limit @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_PRODUCTS_WITH_LIMIT, { limit: LIMIT });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get limited products should return status 200').toBe(200);
        const responseBody: Product[] = await response.json();
        expect(Array.isArray(responseBody), 'Limited products response should be an array').toBeTruthy();
        expect(responseBody.length, 'Limited products count should match the requested limit').toBe(LIMIT);
    });

    test('GET - Products Sorted Ascending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_PRODUCTS_SORTED, { order: 'asc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending products request should return status 200').toBe(200);
        const responseBody: Product[] = await response.json();
        const ids = responseBody.map(product => product.id);
        expect(ids, 'Product ids should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Products Sorted Descending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_PRODUCTS_SORTED, { order: 'desc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending products request should return status 200').toBe(200);
        const responseBody: Product[] = await response.json();
        const ids = responseBody.map(product => product.id);
        expect(ids, 'Product ids should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    test('GET - All Product Categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

        expect(response.status(), 'Get categories should return status 200').toBe(200);
        const responseBody: string[] = await response.json();
        expect(Array.isArray(responseBody), 'Categories response should be an array').toBeTruthy();
        expect(responseBody.length, 'Categories response should not be empty').toBeGreaterThan(0);
    });

    test('GET - Products by Category @master @sanity @api', async ({ request }) => {
        const category = 'electronics';
        const route = replaceRoute(Routes.GET_PRODUCTS_BY_CATEGORY, { category });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get products by category should return status 200').toBe(200);
        const responseBody: Product[] = await response.json();
        expect(Array.isArray(responseBody), 'Category products response should be an array').toBeTruthy();
        expect(responseBody.length, 'Category products response should not be empty').toBeGreaterThan(0);
        responseBody.forEach(product => {
            expect(product.category, 'Every product should belong to the requested category').toBe(category);
        });
    });

    test('POST - Create Product @master @regression @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
            data: productPayload
        });

        expect(response.status(), 'Create product should return status 201').toBe(201);
        const responseBody: Product = await response.json();
        expect(typeof responseBody.id, 'Created product id should be returned').toBe('number');
        expect(responseBody.title, 'Created product title should match').toBe(productPayload.title);
        expect(responseBody.price, 'Created product price should match').toBe(productPayload.price);
    });

    test('PUT - Update Product @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.UPDATE_PRODUCT, { id: PRODUCT_ID });
        const response = await request.put(`${BASE_URL}${route}`, {
            data: updatedProductPayload
        });

        expect(response.status(), 'Update product should return status 200').toBe(200);
        const responseBody: Product = await response.json();
        expect(responseBody.id, 'Updated product id should match the requested id').toBe(PRODUCT_ID);
        expect(responseBody.title, 'Updated product title should match').toBe(updatedProductPayload.title);
        expect(responseBody.price, 'Updated product price should match').toBe(updatedProductPayload.price);
    });

    test('DELETE - Delete Product @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.DELETE_PRODUCT, { id: PRODUCT_ID });
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Delete product should return status 200').toBe(200);
        const responseBody: Product = await response.json();
        expect(typeof responseBody, 'Delete product response should be an object').toBe('object');
        expect(responseBody.id, 'Deleted product id should match the requested id').toBe(PRODUCT_ID);
    });
});

test.describe('Users API Tests', () => {
    test('GET - All Users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

        expect(response.status(), 'Get all users should return status 200').toBe(200);
        const responseBody: User[] = await response.json();
        expect(Array.isArray(responseBody), 'Users response should be an array').toBeTruthy();
        expect(responseBody.length, 'Users response should not be empty').toBeGreaterThan(0);
        assertUser(responseBody[0]);
    });

    test('GET - User by ID @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USER_BY_ID, { id: USER_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get user by id should return status 200').toBe(200);
        const responseBody: User = await response.json();
        assertUser(responseBody, USER_ID);
    });

    test('GET - Users with Limit @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USERS_WITH_LIMIT, { limit: LIMIT });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get limited users should return status 200').toBe(200);
        const responseBody: User[] = await response.json();
        expect(Array.isArray(responseBody), 'Limited users response should be an array').toBeTruthy();
        expect(responseBody.length, 'Limited users count should match the requested limit').toBe(LIMIT);
    });

    test('GET - Users Sorted Ascending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USERS_SORTED, { order: 'asc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending users request should return status 200').toBe(200);
        const responseBody: User[] = await response.json();
        const ids = responseBody.map(user => user.id);
        expect(ids, 'User ids should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Users Sorted Descending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USERS_SORTED, { order: 'desc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending users request should return status 200').toBe(200);
        const responseBody: User[] = await response.json();
        const ids = responseBody.map(user => user.id);
        expect(ids, 'User ids should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST - Create User @master @regression @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
            data: userPayload
        });

        expect(response.status(), 'Create user should return status 201').toBe(201);
        const responseBody: { id: number } = await response.json();
        expect(typeof responseBody.id, 'Created user id should be returned').toBe('number');
    });

    test('PUT - Update User @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.UPDATE_USER, { id: USER_ID });
        const response = await request.put(`${BASE_URL}${route}`, {
            data: updatedUserPayload
        });

        expect(response.status(), 'Update user should return status 200').toBe(200);
        const responseBody: User = await response.json();
        expect(responseBody.email, 'Updated user email should match').toBe(updatedUserPayload.email);
        expect(responseBody.username, 'Updated username should match').toBe(updatedUserPayload.username);
    });

    test('DELETE - Delete User @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.DELETE_USER, { id: USER_ID });
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Delete user should return status 200').toBe(200);
        const responseBody: User = await response.json();
        expect(typeof responseBody, 'Delete user response should be an object').toBe('object');
        expect(responseBody.id, 'Deleted user id should match the requested id').toBe(USER_ID);
    });
});

test.describe('Carts API Tests', () => {
    test('GET - All Carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

        expect(response.status(), 'Get all carts should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        expect(Array.isArray(responseBody), 'Carts response should be an array').toBeTruthy();
        expect(responseBody.length, 'Carts response should not be empty').toBeGreaterThan(0);
        assertCart(responseBody[0]);
    });

    test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CART_BY_ID, { id: CART_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get cart by id should return status 200').toBe(200);
        const responseBody: Cart = await response.json();
        assertCart(responseBody, CART_ID);
    });

    test('GET - Carts by Date Range @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CARTS_BY_DATE_RANGE, {
            startdate: START_DATE,
            enddate: END_DATE
        });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get carts by date range should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        expect(Array.isArray(responseBody), 'Date-range carts response should be an array').toBeTruthy();
        const startTime = new Date(START_DATE).getTime();
        const endTime = new Date(END_DATE).getTime();
        responseBody.forEach(cart => {
            const cartTime = new Date(cart.date).getTime();
            expect(cartTime >= startTime && cartTime <= endTime, 'Cart date should be within range').toBeTruthy();
        });
    });

    test('GET - User Cart @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USER_CART, { userId: USER_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get user carts should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        expect(Array.isArray(responseBody), 'User carts response should be an array').toBeTruthy();
        responseBody.forEach(cart => {
            expect(cart.userId, 'Every cart should belong to the requested user').toBe(USER_ID);
        });
    });

    test('GET - Carts with Limit @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CARTS_WITH_LIMIT, { limit: LIMIT });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get limited carts should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        expect(Array.isArray(responseBody), 'Limited carts response should be an array').toBeTruthy();
        expect(responseBody.length, 'Limited carts count should match the requested limit').toBe(LIMIT);
    });

    test('GET - Carts Sorted Ascending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CARTS_SORTED, { order: 'asc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Ascending carts request should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        const ids = responseBody.map(cart => cart.id);
        expect(ids, 'Cart ids should be in ascending order').toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET - Carts Sorted Descending @master @sanity @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CARTS_SORTED, { order: 'desc' });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Descending carts request should return status 200').toBe(200);
        const responseBody: Cart[] = await response.json();
        const ids = responseBody.map(cart => cart.id);
        expect(ids, 'Cart ids should be in descending order').toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST - Create Cart @master @regression @api', async ({ request }) => {
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
            data: cartPayload
        });

        expect(response.status(), 'Create cart should return status 201').toBe(201);
        const responseBody: Cart = await response.json();
        expect(typeof responseBody.id, 'Created cart id should be returned').toBe('number');
        expect(responseBody.userId, 'Created cart user id should match').toBe(cartPayload.userId);
        expect(responseBody.products, 'Created cart products should match').toEqual(cartPayload.products);
    });

    test('PUT - Update Cart @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.UPDATE_CART, { id: CART_ID });
        const response = await request.put(`${BASE_URL}${route}`, {
            data: updatedCartPayload
        });

        expect(response.status(), 'Update cart should return status 200').toBe(200);
        const responseBody: Cart = await response.json();
        expect(responseBody.id, 'Updated cart id should match the requested id').toBe(CART_ID);
        expect(responseBody.products, 'Updated cart products should match').toEqual(
            updatedCartPayload.products
        );
    });

    test('DELETE - Delete Cart @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.DELETE_CART, { id: CART_ID });
        const response = await request.delete(`${BASE_URL}${route}`);

        expect(response.status(), 'Delete cart should return status 200').toBe(200);
        const responseBody: Cart = await response.json();
        expect(typeof responseBody, 'Delete cart response should be an object').toBe('object');
        expect(responseBody.id, 'Deleted cart id should match the requested id').toBe(CART_ID);
    });
});

test.describe('JSON Schema Validation', () => {
    test('GET - Product Response Schema @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get product schema response should return status 200').toBe(200);
        validateSchema('./api/schemas/product_api_schema.json', await response.json());
    });

    test('GET - User Response Schema @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_USER_BY_ID, { id: USER_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get user schema response should return status 200').toBe(200);
        validateSchema('./api/schemas/user_api_schema.json', await response.json());
    });

    test('GET - Cart Response Schema @master @regression @api', async ({ request }) => {
        const route = replaceRoute(Routes.GET_CART_BY_ID, { id: CART_ID });
        const response = await request.get(`${BASE_URL}${route}`);

        expect(response.status(), 'Get cart schema response should return status 200').toBe(200);
        validateSchema('./api/schemas/cart_api_schema.json', await response.json());
    });
});

test.describe.serial('End-to-End API Workflows', () => {
    test('Product CRUD Workflow @master @regression @api', async ({ request }) => {
        let createdProductId: number;

        await test.step('Create product', async () => {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
                data: productPayload
            });
            expect(response.status(), 'Create product workflow should return status 201').toBe(201);
            const responseBody: Product = await response.json();
            createdProductId = responseBody.id;
            expect(typeof createdProductId, 'Create workflow should return a product id').toBe('number');
        });

        await test.step('Update created product', async () => {
            const route = replaceRoute(Routes.UPDATE_PRODUCT, { id: createdProductId });
            const response = await request.put(`${BASE_URL}${route}`, {
                data: updatedProductPayload
            });
            expect(response.status(), 'Update product workflow should return status 200').toBe(200);
            const responseBody: Product = await response.json();
            expect(responseBody.id, 'Update workflow should use the created product id').toBe(
                createdProductId
            );
            expect(responseBody.title, 'Update workflow should return the updated title').toBe(
                updatedProductPayload.title
            );
        });

        await test.step('Delete created product', async () => {
            const route = replaceRoute(Routes.DELETE_PRODUCT, { id: createdProductId });
            const response = await request.delete(`${BASE_URL}${route}`);
            expect(response.status(), 'Delete product workflow should return status 200').toBe(200);
        });
    });

    test('User CRUD Workflow @master @regression @api', async ({ request }) => {
        let createdUserId: number;

        await test.step('Create user', async () => {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
                data: userPayload
            });
            expect(response.status(), 'Create user workflow should return status 201').toBe(201);
            const responseBody: User = await response.json();
            createdUserId = responseBody.id;
            expect(typeof createdUserId, 'Create workflow should return a user id').toBe('number');
        });

        await test.step('Update created user', async () => {
            const route = replaceRoute(Routes.UPDATE_USER, { id: createdUserId });
            const response = await request.put(`${BASE_URL}${route}`, {
                data: updatedUserPayload
            });
            expect(response.status(), 'Update user workflow should return status 200').toBe(200);
            const responseBody: User = await response.json();
            expect(responseBody.email, 'Update workflow should return the updated email').toBe(
                updatedUserPayload.email
            );
        });

        await test.step('Delete created user', async () => {
            const route = replaceRoute(Routes.DELETE_USER, { id: createdUserId });
            const response = await request.delete(`${BASE_URL}${route}`);
            expect(response.status(), 'Delete user workflow should return status 200').toBe(200);
        });
    });

    test('Cart CRUD Workflow @master @regression @api', async ({ request }) => {
        let createdCartId: number;

        await test.step('Create cart', async () => {
            const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
                data: cartPayload
            });
            expect(response.status(), 'Create cart workflow should return status 201').toBe(201);
            const responseBody: Cart = await response.json();
            createdCartId = responseBody.id;
            expect(typeof createdCartId, 'Create workflow should return a cart id').toBe('number');
            expect(responseBody.userId, 'Create workflow should return the submitted user id').toBe(
                cartPayload.userId
            );
            expect(responseBody.products, 'Create workflow should return the submitted products').toEqual(
                cartPayload.products
            );
        });

        await test.step('Update created cart', async () => {
            const route = replaceRoute(Routes.UPDATE_CART, { id: createdCartId });
            const response = await request.put(`${BASE_URL}${route}`, {
                data: updatedCartPayload
            });
            expect(response.status(), 'Update cart workflow should return status 200').toBe(200);
            const responseBody: Cart = await response.json();
            expect(responseBody.id, 'Update workflow should use the created cart id').toBe(createdCartId);
            expect(responseBody.products, 'Update workflow should return the updated quantity').toEqual(
                updatedCartPayload.products
            );
        });

        await test.step('Delete created cart', async () => {
            const route = replaceRoute(Routes.DELETE_CART, { id: createdCartId });
            const response = await request.delete(`${BASE_URL}${route}`);
            expect(response.status(), 'Delete cart workflow should return status 200').toBe(200);
        });
    });
});
