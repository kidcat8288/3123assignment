const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../src/app");

async function connect() {
  await mongoose.connect(process.env.MONGODB_TEST_URI);
}

async function disconnect() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
}

async function clearDb() {
  const collections = mongoose.connection.collections;
  for (const name in collections) {
    await collections[name].deleteMany({});
  }
}

async function createUserAndLogin(username) {
  await request(app)
    .post("/api/v1/user/signup")
    .send({ username, email: username + "@test.com", password: "Password1" });
  const res = await request(app)
    .post("/api/v1/user/login")
    .send({ username, password: "Password1" });
  return res.body.token;
}

const sampleEmployee = {
  first_name: "John",
  last_name: "Doe",
  email: "john.doe@example.com",
  position: "Software Engineer",
  salary: 90000,
  date_of_joining: "2023-08-01",
  department: "Engineering",
};

module.exports = {
  app,
  request,
  connect,
  disconnect,
  clearDb,
  createUserAndLogin,
  sampleEmployee,
};
