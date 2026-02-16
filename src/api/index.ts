// API exports
export { apiClient, apiRequest } from './client';
export type { ApiResponse } from './client';
export { API_ENDPOINTS } from './endpoints';

// Services
export { authService } from './services/auth.service';
export { customerService } from './services/customer.service';
export { classesService } from './services/classes.service';
export { assignmentsService } from './services/assignments.service';
export { doubtsService } from './services/doubts.service';
export { certificatesService } from './services/certificates.service';
export { cartService } from './services/cart.service';
export { walletService } from './services/wallet.service';
export { notificationsService } from './services/notifications.service';
export { jobsService } from './services/jobs.service';
export { portfolioService } from './services/portfolio.service';
export { organisationService } from './services/organisation.service';
export { promotionsService } from './services/promotions.service';
export { enrollmentsService } from './services/enrollments.service';
export { resourcesService } from './services/resources.service';
export type { Resource, ResourceFilters } from './services/resources.service';
export { coursesService } from './services/coursesService';

