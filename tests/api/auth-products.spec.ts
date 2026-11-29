import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
    apiUrl,
    expectProductFields,
    Product,
    productPayload,
    updatedProductPayload,
    User,
} from '../../utils/fakeStoreApi';

test.describe('Fake Store Authentication and Product API', () => {
    test('POST - Login with valid user credentials @master @sanity @api', async ({ request }) => {
        const userResponse = await request.get(
            apiUrl(Routes.GET_USER_BY_ID.replace('{id}', '1')),
        );
        expect(userResponse.status(), 'User lookup should return 200').toBe(200);
        const user = await userResponse.json() as User;

        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username: user.username, password: user.password },
        });
        expect(response.status(), 'Valid login should return 201').toBe(201);

        const body = await response.json() as { token?: unknown };
        expect(typeof body.token, 'Login response token should be a string').toBe('string');
        expect((body.token as string).length, 'Login token should not be empty').toBeGreaterThan(0);
    });

    test('POST - Login with invalid credentials @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.AUTH_LOGIN), {
            data: { username: 'invalid-test-user', password: 'invalid-test-password' },
        });
        expect(response.status(), 'Invalid login should return 401').toBe(401);
        expect(await response.text(), 'Invalid login should explain the authentication failure').toBe(
            'username or password is incorrect',
        );
    });

    test('GET - All products @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));
        expect(response.status(), 'GET all products should return 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'Products response should be an array').toBe(true);
        expect(products.length, 'At least one product should be returned').toBeGreaterThan(0);
        expectProductFields(products[0]);
    });

    test('GET - Product by ID @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));
        expect(listResponse.status(), 'Product list should return 200').toBe(200);
        const products = await listResponse.json() as Product[];
        expect(products.length, 'A product ID is needed for this test').toBeGreaterThan(0);
        const productId = products[0].id;

        const response = await request.get(
            apiUrl(Routes.GET_PRODUCT_BY_ID.replace('{id}', String(productId))),
        );
        expect(response.status(), 'GET product by ID should return 200').toBe(200);

        const product = await response.json() as Product;
        expect(product.id, 'Returned product ID should match the requested ID').toBe(productId);
        expectProductFields(product);
    });

    test('GET - Products with limit @master @regression @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Limited products request should return 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'Limited products response should be an array').toBe(true);
        expect(products.length, 'Response count should match requested limit').toBe(limit);
    });

    test('GET - Products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending products request should return 200').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);
        expect(ids, 'Product IDs should be in ascending order').toEqual(
            [...ids].sort((first, second) => first - second),
        );
    });

    test('GET - Products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending products request should return 200').toBe(200);

        const products = await response.json() as Product[];
        const ids = products.map((product) => product.id);
        expect(ids, 'Product IDs should be in descending order').toEqual(
            [...ids].sort((first, second) => second - first),
        );
    });

    test('GET - All product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CATEGORIES));
        expect(response.status(), 'GET categories should return 200').toBe(200);

        const categories = await response.json() as string[];
        expect(Array.isArray(categories), 'Categories response should be an array').toBe(true);
        expect(categories.length, 'At least one category should be returned').toBeGreaterThan(0);
    });

    test('GET - Products by category @master @regression @api', async ({ request }) => {
        const category = 'electronics';
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace(
            '{category}',
            encodeURIComponent(category),
        );
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'GET products by category should return 200').toBe(200);

        const products = await response.json() as Product[];
        expect(Array.isArray(products), 'Category response should be an array').toBe(true);
        expect(products.length, 'The selected category should contain products').toBeGreaterThan(0);
        for (const product of products) {
            expect(product.category, 'Each product should match the requested category').toBe(category);
        }
    });

    test('POST - Create product @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_PRODUCT), {
            data: productPayload,
        });
        expect(response.status(), 'Product creation should return 201').toBe(201);

        const product = await response.json() as Product;
        expect(typeof product.id, 'Created product should have a numeric ID').toBe('number');
        expect(product.title, 'Created product title should match the request').toBe(productPayload.title);
        expect(product.price, 'Created product price should match the request').toBe(productPayload.price);
        expect(product.category, 'Created product category should match the request').toBe(productPayload.category);
        expect(product.image, 'Created product image should match the request').toBe(productPayload.image);
        expect(product.description, 'Created product description should match the request').toBe(productPayload.description);
    });

    test('PUT - Update product @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));
        expect(listResponse.status(), 'Product list should return 200').toBe(200);
        const products = await listResponse.json() as Product[];
        expect(products.length, 'A product ID is needed for this test').toBeGreaterThan(0);
        const productId = products[0].id;

        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
        const response = await request.put(apiUrl(route), { data: updatedProductPayload });
        expect(response.status(), 'Product update should return 200').toBe(200);

        const product = await response.json() as Product;
        expect(product.id, 'Updated product ID should match the requested ID').toBe(productId);
        expect(product.title, 'Updated title should be returned').toBe(updatedProductPayload.title);
        expect(product.price, 'Updated price should be returned').toBe(updatedProductPayload.price);
        expect(product.category, 'Updated category should be returned').toBe(updatedProductPayload.category);
    });

    test('DELETE - Product @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_PRODUCTS));
        expect(listResponse.status(), 'Product list should return 200').toBe(200);
        const products = await listResponse.json() as Product[];
        expect(products.length, 'A product ID is needed for this test').toBeGreaterThan(0);
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(products[0].id));

        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'Product deletion should return 200').toBe(200);
    });
});
