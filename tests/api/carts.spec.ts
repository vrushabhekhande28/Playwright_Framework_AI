import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
    apiUrl,
    Cart,
    cartPayload,
    updatedCartPayload,
} from '../../utils/fakeStoreApi';

test.describe('Fake Store Carts API', () => {
    test('GET - All carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(response.status(), 'GET all carts should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'Carts response should be an array').toBe(true);
        expect(carts.length, 'At least one cart should be returned').toBeGreaterThan(0);
    });

    test('GET - Cart by ID @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(listResponse.status(), 'Cart list should return 200').toBe(200);
        const carts = await listResponse.json() as Cart[];
        expect(carts.length, 'A cart ID is needed for this test').toBeGreaterThan(0);
        const cartId = carts[0].id;

        const route = Routes.GET_CART_BY_ID.replace('{id}', String(cartId));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'GET cart by ID should return 200').toBe(200);

        const cart = await response.json() as Cart;
        expect(cart.id, 'Returned cart ID should match the requested ID').toBe(cartId);
        expect(Array.isArray(cart.products), 'Cart products should be an array').toBe(true);
    });

    test('GET - Carts within date range @master @regression @api', async ({ request }) => {
        const startDate = '2020-03-01';
        const endDate = '2020-03-31';
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', encodeURIComponent(startDate))
            .replace('{enddate}', encodeURIComponent(endDate));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Cart date-range request should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'Date-range response should be an array').toBe(true);
        expect(carts.length, 'The selected date range should contain carts').toBeGreaterThan(0);
        const start = Date.parse(`${startDate}T00:00:00.000Z`);
        const end = Date.parse(`${endDate}T23:59:59.999Z`);
        for (const cart of carts) {
            const cartTime = Date.parse(cart.date);
            expect(cartTime, 'Cart date should be on or after the requested start date').toBeGreaterThanOrEqual(start);
            expect(cartTime, 'Cart date should be on or before the requested end date').toBeLessThanOrEqual(end);
        }
    });

    test('GET - Carts by user @master @regression @api', async ({ request }) => {
        const userId = 1;
        const route = Routes.GET_USER_CART.replace('{userId}', String(userId));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'GET user carts should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'User carts response should be an array').toBe(true);
        expect(carts.length, 'The selected user should have carts').toBeGreaterThan(0);
        for (const cart of carts) {
            expect(cart.userId, 'Each cart should belong to the requested user').toBe(userId);
        }
    });

    test('GET - Carts with limit @master @regression @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Limited carts request should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts), 'Limited carts response should be an array').toBe(true);
        expect(carts.length, 'Response count should match requested limit').toBe(limit);
    });

    test('GET - Carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending carts request should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);
        expect(ids, 'Cart IDs should be in ascending order').toEqual(
            [...ids].sort((first, second) => first - second),
        );
    });

    test('GET - Carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending carts request should return 200').toBe(200);

        const carts = await response.json() as Cart[];
        const ids = carts.map((cart) => cart.id);
        expect(ids, 'Cart IDs should be in descending order').toEqual(
            [...ids].sort((first, second) => second - first),
        );
    });

    test('POST - Create cart @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_CART), {
            data: cartPayload,
        });
        expect(response.status(), 'Cart creation should return 201').toBe(201);

        const cart = await response.json() as Cart;
        expect(typeof cart.id, 'Created cart should have a numeric ID').toBe('number');
        expect(cart.userId, 'Created cart user ID should match the request').toBe(cartPayload.userId);
        expect(cart.products, 'Created cart products should match the request').toEqual(cartPayload.products);
    });

    test('PUT - Update cart @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(listResponse.status(), 'Cart list should return 200').toBe(200);
        const carts = await listResponse.json() as Cart[];
        expect(carts.length, 'A cart ID is needed for this test').toBeGreaterThan(0);
        const cartId = carts[0].id;

        const route = Routes.UPDATE_CART.replace('{id}', String(cartId));
        const response = await request.put(apiUrl(route), { data: updatedCartPayload });
        expect(response.status(), 'Cart update should return 200').toBe(200);

        const updated = await response.json() as Cart;
        expect(updated.id, 'Updated cart ID should match the requested ID').toBe(cartId);
        expect(updated.products[0].productId, 'Product ID should be preserved').toBe(
            updatedCartPayload.products[0].productId,
        );
        expect(updated.products[0].quantity, 'Updated product quantity should be returned').toBe(4);
    });

    test('DELETE - Cart @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_CARTS));
        expect(listResponse.status(), 'Cart list should return 200').toBe(200);
        const carts = await listResponse.json() as Cart[];
        expect(carts.length, 'A cart ID is needed for this test').toBeGreaterThan(0);
        const route = Routes.DELETE_CART.replace('{id}', String(carts[0].id));

        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'Cart deletion should return 200').toBe(200);
    });
});
