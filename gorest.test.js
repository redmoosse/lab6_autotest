const request = require('supertest');

const baseUrl = 'https://gorest.co.in/public/v2';
const TOKEN = 'gorest_qBOP6r7bMmAiqJHaSb2RLVZWqV7agX23NHgvfO4K5CT0VqXVE';

describe('CRUD-тестування GoREST API (/users)', () => {
  let createdUserId;
  // Додаємо таймстамп, щоб при повторних запусках не ловити помилку 422 (email вже зайнятий)
  const uniqueEmail = `maksimenko_${Date.now()}@example.com`;

  test('1. POST /users — створення нового користувача', async () => {
    const newUser = {
      name: 'Максим Максименко',
      gender: 'male',
      email: uniqueEmail,
      status: 'active'
    };

    const response = await request(baseUrl)
      .post('/users')
      .set('Authorization', `Bearer ${TOKEN}`)
      .set('Content-Type', 'application/json')
      .send(newUser)
      .expect(201);

    createdUserId = response.body.id;

    console.log(`[POST] Створено користувача (Status: ${response.status}):`, response.body);

    expect(createdUserId).toBeDefined();
    expect(response.body.name).toBe(newUser.name);
    expect(response.body.email).toBe(newUser.email);
    expect(response.body.status).toBe('active');
  });

  test('2. GET /users — перевірка списку користувачів', async () => {
    const response = await request(baseUrl)
      .get('/users')
      .expect(200);

    console.log(`[GET ALL] Отримано записів на сторінці: ${response.body.length}`);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  test('3. GET /users/:id — пошук створеного користувача за ID', async () => {
    const response = await request(baseUrl)
      .get(`/users/${createdUserId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(200);

    console.log(`[GET ONE] Знайдено користувача за ID ${createdUserId}:`, response.body);

    expect(response.body.id).toBe(createdUserId);
    expect(response.body.email).toBe(uniqueEmail);
  });

  test('4. PATCH /users/:id — оновлення імені та статусу', async () => {
    const updatedData = {
      name: 'Максим Максименко (Updated)',
      status: 'inactive'
    };

    const response = await request(baseUrl)
      .patch(`/users/${createdUserId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .send(updatedData)
      .expect(200);

    console.log(`[PATCH] Оновлені дані користувача (Status: ${response.status}):`, response.body);

    expect(response.body.name).toBe(updatedData.name);
    expect(response.body.status).toBe(updatedData.status);
    // Перевіряємо, що незмінені поля залишилися на місці
    expect(response.body.email).toBe(uniqueEmail);
  });

  test('5. DELETE /users/:id — видалення користувача', async () => {
    const response = await request(baseUrl)
      .delete(`/users/${createdUserId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(204);

    console.log(`[DELETE] Користувача ID ${createdUserId} видалено (Status: ${response.status})`);
  });

  test('6. GET /users/:id — перевірка, що запис дійсно видалено', async () => {
    const response = await request(baseUrl)
      .get(`/users/${createdUserId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(404);

    console.log(`[GET DELETED] Повторний запит повернув очікувану помилку (Status: ${response.status}):`, response.body);

    expect(response.body.message).toBe('Resource not found');
  });
});