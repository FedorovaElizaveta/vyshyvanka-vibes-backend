import createHttpError from 'http-errors';

const handleNonExistingRoute = () => {
  throw createHttpError(404, 'Route not found');
};

export { handleNonExistingRoute };
