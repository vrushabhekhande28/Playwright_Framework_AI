import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
    apiUrl,
    Cart,
    cartPayload,
    Product,
    productPayload,
    updatedCartPayload,
    updatedProductPayload,
    updatedUserPayload,
    userPayload,
} from '../../utils/fakeStoreApi';

test.describe('Fake Store CRUD workflows', () => {
    test('Workflow - Create, update, and delete product @master @regression @api', async ({ request }) => {
        let productId: number;

        await test.step('1) Create a product', async () => {
            const response = await request.post(apiUrl(Routes.CREATE_PRODUCT), {
                data: productPayload,
            });
            expect(response.status(), 'Product creation should return 201').toBe(201);
            const created = await response.json() as Product;
            expect(typeof created.id, 'Created product should have a numeric ID').toBe('number');
            productId = created.id;
        });

        await test.step('2) Update the created product', async () => {
            const route = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
            const response = await request.put(apiUrl(route), { data: updatedProductPayload });
            expect(response.status(), 'Product update should return 200').toBe(200);
            const updated = await response.json() as Product;
            expect(updated.id, 'Updated product ID should match the created ID').toBe(productId);
            expect(updated.title, 'Updated product title should be returned').toBe(
                updatedProductPayload.title,
            );
            expect(updated.price, 'Updated product price should be returned').toBe(
                updatedProductPayload.price,
            );
        });

        await test.step('3) Delete the same product', async () => {
            const route = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
            const response = await request.delete(apiUrl(route));
            expect(response.status(), 'Product deletion should return 200').toBe(200);
        });
    });

    test('Workflow - Create, update, and delete user @master @regression @api', async ({ request }) => {
        let userId: number;

        await test.step('1) Create a user', async () => {
            const response = await request.post(apiUrl(Routes.CREATE_USER), {
                data: userPayload,
            });
            expect(response.status(), 'User creation should return 201').toBe(201);
            const created = await response.json() as { id?: unknown };
            expect(typeof created.id, 'Created user should have a numeric ID').toBe('number');
            userId = created.id as number;
        });

        await test.step('2) Update the created user', async () => {
            const route = Routes.UPDATE_USER.replace('{id}', String(userId));
            const response = await request.put(apiUrl(route), { data: updatedUserPayload });
            expect(response.status(), 'User update should return 200').toBe(200);
            const updated = await response.json() as {
                email: string;
                username: string;
                name: { firstname: string };
            };
            expect(updated.email, 'Updated user email should be returned').toBe(
                updatedUserPayload.email,
            );
            expect(updated.username, 'Updated username should be returned').toBe(
                updatedUserPayload.username,
            );
            expect(updated.name.firstname, 'Updated first name should be returned').toBe(
                updatedUserPayload.name.firstname,
            );
        });

        await test.step('3) Delete the same user', async () => {
            const route = Routes.DELETE_USER.replace('{id}', String(userId));
            const response = await request.delete(apiUrl(route));
            expect(response.status(), 'User deletion should return 200').toBe(200);
        });
    });

    test('Workflow - Create, update, and delete cart @master @regression @api', async ({ request }) => {
        let cartId: number;

        await test.step('1) Create a cart', async () => {
            const response = await request.post(apiUrl(Routes.CREATE_CART), {
                data: cartPayload,
            });
            expect(response.status(), 'Cart creation should return 201').toBe(201);
            const created = await response.json() as Cart;
            expect(typeof created.id, 'Created cart should have a numeric ID').toBe('number');
            expect(created.userId, 'Created cart user ID should match the request').toBe(
                cartPayload.userId,
            );
            expect(created.products, 'Created cart products should match the request').toEqual(
                cartPayload.products,
            );
            cartId = created.id;
        });

        await test.step('2) Update the created cart quantity', async () => {
            const route = Routes.UPDATE_CART.replace('{id}', String(cartId));
            const response = await request.put(apiUrl(route), { data: updatedCartPayload });
            expect(response.status(), 'Cart update should return 200').toBe(200);
            const updated = await response.json() as Cart;
            expect(updated.id, 'Updated cart ID should match the created ID').toBe(cartId);
            expect(updated.products[0].quantity, 'Updated quantity should be returned').toBe(
                updatedCartPayload.products[0].quantity,
            );
        });

        await test.step('3) Delete the same cart', async () => {
            const route = Routes.DELETE_CART.replace('{id}', String(cartId));
            const response = await request.delete(apiUrl(route));
            expect(response.status(), 'Cart deletion should return 200').toBe(200);
        });
    });
});
