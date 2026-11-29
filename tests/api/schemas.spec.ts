import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import productSchema from '../../api/schemas/product.json';
import userSchema from '../../api/schemas/object.json';
import cartSchema from '../../api/schemas/cart.json';
import { Routes } from '../../api/endpoints/routes';
import { apiUrl } from '../../utils/fakeStoreApi';

test.describe('Fake Store response schemas', () => {
    test('GET - Product response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(
            apiUrl(Routes.GET_PRODUCT_BY_ID.replace('{id}', '1')),
        );
        expect(response.status(), 'Product schema fixture request should return 200').toBe(200);
        const product = await response.json();

        const ajv = new Ajv({ allErrors: true });
        const valid = ajv.validate(productSchema, product);
        expect(valid, `Product schema validation errors: ${ajv.errorsText(ajv.errors)}`).toBe(true);
    });

    test('GET - User response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(
            apiUrl(Routes.GET_USER_BY_ID.replace('{id}', '1')),
        );
        expect(response.status(), 'User schema fixture request should return 200').toBe(200);
        const user = await response.json();

        const ajv = new Ajv({ allErrors: true });
        const valid = ajv.validate(userSchema, user);
        expect(valid, `User schema validation errors: ${ajv.errorsText(ajv.errors)}`).toBe(true);
    });

    test('GET - Cart response matches schema @master @regression @api', async ({ request }) => {
        const response = await request.get(
            apiUrl(Routes.GET_CART_BY_ID.replace('{id}', '1')),
        );
        expect(response.status(), 'Cart schema fixture request should return 200').toBe(200);
        const cart = await response.json();

        const ajv = new Ajv({ allErrors: true });
        const valid = ajv.validate(cartSchema, cart);
        expect(valid, `Cart schema validation errors: ${ajv.errorsText(ajv.errors)}`).toBe(true);
    });
});
