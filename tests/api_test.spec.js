import { test, expect, request } from '@playwright/test';
import { UserAPI } from '../pageObjects/UserAPI';
import { AuthAPI } from '../pageObjects/AuthAPI';

let apiContext;
let userAPI;
let authAPI;
const sid = 2;

test.beforeAll(async () => {
  apiContext = await request.newContext({
    baseURL: 'https://reqres.in/api/',
    extraHTTPHeaders: { "x-api-key": "reqres-free-v1" }
  });
  userAPI = new UserAPI(apiContext);
  authAPI = new AuthAPI(apiContext);
});

test.afterAll(async () => {
  await apiContext.dispose();
});


test('Get User Request', async () => {
  const response = await userAPI.getUser(sid);
  expect(response.status()).toBe(200);
  const jsonResponse = await response.json();
  const id = jsonResponse.data.id;
  const firstName = jsonResponse.data.first_name;
  console.log("is is " + id);
  //expect(id).toBe(sid);
  expect(id).toEqual(sid);
  //expect(id.toString()).toMatch(sid.toString());
  expect(firstName).toBe('Janet');
  console.log("Get response is " + JSON.stringify(jsonResponse, null, 1));
  expect(response.headers()['content-type']).toContain('application/json')
  // console.log('All headers: ', response.headers());
});


test('Get User Request for invalid user', async () => {
  const response = await userAPI.getUser(22);
  expect(response.status()).toBe(404);  
});

test('Create User Request', async () => {
  const response = await userAPI.createUser({
    "name": "Shaveta",
    "job": "Automation Engineer"

  },
    { "accept": "application/json" }
  )
  expect(response.status()).toBe(201);
  const json = await response.json();
  console.log("Created user id:", json.id);
});

test('Create User Request with missing fields', async () => {
  const response = await userAPI.createUser({
     "name": "Shaveta"
    // "job": "Automation Engineer"

  },
    { "accept": "application/json" }
  )
  expect(response.status()).toBe(404);
  const json = await response.json();
  console.log("Created user id:", json.id);
});
test('Update User Request with Put', async () => {
  const response = await userAPI.updateUser(sid,
    {
      "name": "morpheus",
      "job": "zion resident"
    }, { "accept": "application/json" }
  );
  expect(response.status()).toBe(200);
  const jsonResponse = await response.json();
  expect(await response.text()).toContain('morpheus');
  console.log("put response is " + JSON.stringify(jsonResponse, null, 1));
});

test('Patch User Request', async () => {
  const response = await userAPI.patchUser(sid,
    { "name": "Shaveta" },
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(200);
  const jsonResponse = await response.json();
  console.log("patch response is " + JSON.stringify(jsonResponse, null, 1));
});

test('Delete User', async () => {
  const response = await userAPI.deleteUser(sid);
  expect(response.status()).toBe(204);
});

test('Query Param Users Get Request', async () => {
  const pageNumber = 2;
  const response = await userAPI.getUsersWithQueryParam(
    { page: pageNumber.toString() },
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(200);
  const jsonResponse = await response.json();
  const dataLength = jsonResponse.data.length;
  console.log("datalength for page2 would be" + dataLength);
  for (let i = 0; i < dataLength; i++) {
    expect(jsonResponse.data[i].email).toContain('@reqres.in');
  }
  // for(const user of jsonResponse.data)
  // {
  //         console.log("email is "+ user.email);
  //         expect(user.email).toContain('@reqres.in');
  // }
  expect(jsonResponse.data.length).toBeGreaterThan(0);
  console.log("Query Param Data is " + JSON.stringify(jsonResponse, null, 1));
  expect(jsonResponse.page).toBe(pageNumber);
  console.log(jsonResponse.data[0].email);
});



test('Custom Header Get Request', async () => {
  const response = await authAPI.getSubscriptionStatus({
    "accept": "application/json",
    "Authorization": "Bearer reqres-free-v1"
  });
  console.log("Status is " + response.status());
  const jsonResponse = await response.json();
  console.log(JSON.stringify(jsonResponse, null, 2));
  expect(jsonResponse.data).toBeFalsy;
  await expect(response).not.toBeOK();

})



test('Register user', async () => {
  const response = await authAPI.register({
    "email": "eve.holt@reqres.in",
    "password": "pistol"
  }, {
    "accept": "application/json",
    "Content-Type": "application/json"
  });
  console.log("register response is " + response.status());
  const jsonResponse = await response.json();
  expect(jsonResponse.id).toBeGreaterThan(0);
  console.log(JSON.stringify(jsonResponse, null, 1));
})

test('Negative Register', async () => {
  const response = await authAPI.register(
    { email: "sydney@fife" }, // missing password
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(400);
  expect(response.status()).toBeTruthy();
  expect(response.token).toBeFalsy();
  await expect(response).not.toBeOK();
  console.log("negative response should be " + response.status());
  const jsonResponse = await response.json();
  console.log("error is " + jsonResponse.error);
  expect(jsonResponse.error).toContain("Missing");
});

test('Login Success', async () => {
  const response = await authAPI.login(
    { email: "eve.holt@reqres.in", password: "cityslicka" },
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(200);
  await expect(response).toBeOK();
  const jsonResponse = await response.json();
  expect(jsonResponse).toHaveProperty('token');
  expect('token' in jsonResponse).toBeTruthy();
  console.log("token is " + jsonResponse.token);
  console.log("json  response is " + JSON.stringify(jsonResponse));
});

test('Login UnSuccessful with email only', async () => {
  const response = await authAPI.login(
    {
      "email": "peter@klaven"
    },
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(400);
   const jsonResponse=await response.json();
   console.log(JSON.stringify(jsonResponse,null,1));

});
test('Login UnSuccessful with password only', async () => {
  const response = await authAPI.login(
    { "password": "eve.holt@reqres.in"},
    { "accept": "application/json" }
  );
  expect(response.status()).toBe(400);
  await expect(response).not.toBeOK();
  const jsonResponse = await response.json();
  console.log("json  response is " + JSON.stringify(jsonResponse));
});
