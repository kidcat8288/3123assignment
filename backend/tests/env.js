process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret";
process.env.MONGODB_URI = "mongodb://not-used-in-tests";
process.env.CORS_ORIGIN = "http://localhost:3000";
// tests need a running mongo (see README), every test file use its own database
process.env.MONGODB_TEST_URI =
  (process.env.MONGODB_TEST_URL || "mongodb://127.0.0.1:27017/") +
  "comp3123_test_" + process.pid + "_" + Date.now();
