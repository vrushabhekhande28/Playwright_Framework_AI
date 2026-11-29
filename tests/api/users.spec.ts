import { test, expect } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';
import {
    apiUrl,
    updatedUserPayload,
    User,
    userPayload,
} from '../../utils/fakeStoreApi';

test.describe('Fake Store Users API', () => {
    test('GET - All users @master @sanity @api', async ({ request }) => {
        const response = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(response.status(), 'GET all users should return 200').toBe(200);

        const users = await response.json() as User[];
        expect(Array.isArray(users), 'Users response should be an array').toBe(true);
        expect(users.length, 'At least one user should be returned').toBeGreaterThan(0);
    });

    test('GET - User by ID @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(listResponse.status(), 'User list should return 200').toBe(200);
        const users = await listResponse.json() as User[];
        expect(users.length, 'A user ID is needed for this test').toBeGreaterThan(0);
        const userId = users[0].id;

        const route = Routes.GET_USER_BY_ID.replace('{id}', String(userId));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'GET user by ID should return 200').toBe(200);

        const user = await response.json() as User;
        expect(user.id, 'Returned user ID should match the requested ID').toBe(userId);
        expect(typeof user.username, 'Username should be a string').toBe('string');
        expect(typeof user.email, 'Email should be a string').toBe('string');
    });

    test('GET - Users with limit @master @regression @api', async ({ request }) => {
        const limit = 3;
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(limit));
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Limited users request should return 200').toBe(200);

        const users = await response.json() as User[];
        expect(Array.isArray(users), 'Limited users response should be an array').toBe(true);
        expect(users.length, 'Response count should match requested limit').toBe(limit);
    });

    test('GET - Users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Ascending users request should return 200').toBe(200);

        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);
        expect(ids, 'User IDs should be in ascending order').toEqual(
            [...ids].sort((first, second) => first - second),
        );
    });

    test('GET - Users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(apiUrl(route));
        expect(response.status(), 'Descending users request should return 200').toBe(200);

        const users = await response.json() as User[];
        const ids = users.map((user) => user.id);
        expect(ids, 'User IDs should be in descending order').toEqual(
            [...ids].sort((first, second) => second - first),
        );
    });

    test('POST - Create user @master @regression @api', async ({ request }) => {
        const response = await request.post(apiUrl(Routes.CREATE_USER), {
            data: userPayload,
        });
        expect(response.status(), 'User creation should return 201').toBe(201);

        const created = await response.json() as { id?: unknown };
        expect(typeof created.id, 'Created user should have a numeric ID').toBe('number');
        expect(created.id, 'Created user ID should be positive').toBeGreaterThan(0);
    });

    test('PUT - Update user @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(listResponse.status(), 'User list should return 200').toBe(200);
        const users = await listResponse.json() as User[];
        expect(users.length, 'A user ID is needed for this test').toBeGreaterThan(0);
        const userId = users[0].id;

        const route = Routes.UPDATE_USER.replace('{id}', String(userId));
        const response = await request.put(apiUrl(route), { data: updatedUserPayload });
        expect(response.status(), 'User update should return 200').toBe(200);

        const updated = await response.json() as User;
        expect(updated.email, 'Updated email should be returned').toBe(updatedUserPayload.email);
        expect(updated.username, 'Updated username should be returned').toBe(updatedUserPayload.username);
        expect(updated.name.firstname, 'Updated first name should be returned').toBe(
            updatedUserPayload.name.firstname,
        );
    });

    test('DELETE - User @master @regression @api', async ({ request }) => {
        const listResponse = await request.get(apiUrl(Routes.GET_ALL_USERS));
        expect(listResponse.status(), 'User list should return 200').toBe(200);
        const users = await listResponse.json() as User[];
        expect(users.length, 'A user ID is needed for this test').toBeGreaterThan(0);
        const route = Routes.DELETE_USER.replace('{id}', String(users[0].id));

        const response = await request.delete(apiUrl(route));
        expect(response.status(), 'User deletion should return 200').toBe(200);
    });
});
