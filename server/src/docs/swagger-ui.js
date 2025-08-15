import swaggerUi from 'swagger-ui-express';
import specs from './swagger.js';

const swaggerSetup = app => {
  app.use(
    '/api/v1/docs',
    swaggerUi.serve,
    swaggerUi.setup(specs, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'SignFlow API Documentation',
      customfavIcon: '/favicon.ico',
      swaggerOptions: {
        docExpansion: 'list',
        filter: true,
        showRequestHeaders: true,
      },
    })
  );
};

export default swaggerSetup;
