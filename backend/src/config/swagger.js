const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TaskFlow API',
      version: '1.0.0',
      description: `
## TaskFlow REST API

Scalable REST API with JWT auth, role-based access control, and MongoDB.

### Authentication
Add \`Authorization: Bearer <your_jwt_token>\` to protected requests.

### Roles
- **user** – Manages their own tasks
- **admin** – Manages all tasks and all users

### Versioning
All endpoints prefixed with \`/api/v1\`
      `,
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
