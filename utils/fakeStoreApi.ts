import { expect } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';
import { Routes } from '../api/endpoints/routes';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const apiBaseUrl = process.env.API_BASE_URL || Routes.BASE_URL;

export function apiUrl(route: string): string {
    return new URL(route, apiBaseUrl).toString();
}

export interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating?: {
        rate: number;
        count: number;
    };
}

export interface ProductPayload {
    title: string;
    price: number;
    description: string;
    image: string;
    category: string;
}

export interface User {
    id: number;
    username: string;
    password: string;
    email: string;
    name: {
        firstname: string;
        lastname: string;
    };
    address: {
        city: string;
        street: string;
        number: number;
        zipcode: string;
        geolocation: {
            lat: string;
            long: string;
        };
    };
    phone: string;
}

export interface UserPayload {
    email: string;
    username: string;
    password: string;
    name: {
        firstname: string;
        lastname: string;
    };
    address: {
        city: string;
        street: string;
        number: number;
        zipcode: string;
        geolocation: {
            lat: string;
            long: string;
        };
    };
    phone: string;
}

export interface CartProduct {
    productId: number;
    quantity: number;
}

export interface Cart {
    id: number;
    userId: number;
    date: string;
    products: CartProduct[];
}

export interface CartPayload {
    userId: number;
    date: string;
    products: CartProduct[];
}

export const productPayload: ProductPayload = {
    title: 'Playwright API test product',
    price: 19.99,
    description: 'Deterministic product data for Fake Store API tests.',
    image: 'https://example.test/playwright-product.png',
    category: 'electronics',
};

export const updatedProductPayload: ProductPayload = {
    ...productPayload,
    title: 'Updated Playwright API test product',
    price: 24.99,
};

export const userPayload: UserPayload = {
    email: 'playwright.user@example.test',
    username: 'playwright-test-user',
    password: 'playwright-test-password',
    name: {
        firstname: 'Playwright',
        lastname: 'Tester',
    },
    address: {
        city: 'Test City',
        street: 'Test Street',
        number: 1,
        zipcode: '12345',
        geolocation: {
            lat: '0',
            long: '0',
        },
    },
    phone: '555-0100',
};

export const updatedUserPayload: UserPayload = {
    ...userPayload,
    email: 'playwright.updated@example.test',
    username: 'playwright-test-user-updated',
};

export const cartPayload: CartPayload = {
    userId: 1,
    date: '2020-03-02',
    products: [{ productId: 1, quantity: 2 }],
};

export const updatedCartPayload: CartPayload = {
    ...cartPayload,
    products: [{ productId: 1, quantity: 4 }],
};

export function expectProductFields(product: Product): void {
    expect(typeof product.id, 'Product ID should be numeric').toBe('number');
    expect(typeof product.title, 'Product title should be a string').toBe('string');
    expect(typeof product.price, 'Product price should be numeric').toBe('number');
    expect(typeof product.category, 'Product category should be a string').toBe('string');
    expect(typeof product.image, 'Product image should be a string').toBe('string');
}
