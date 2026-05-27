export default {
  providers: [
    {
      domain: process.env.JWT_ISSUER!,
      applicationID: process.env.JWT_AUDIENCE || "my-app",
    },
  ],
};
