import { button } from './interviewApi';

// Setup-only refinements; live interview and report controls keep their styles.
export const setupControl = button + ' !rounded-md min-h-10 text-sm transition-colors duration-150 motion-reduce:transition-none enabled:hover:bg-gray-50 enabled:active:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:!opacity-100 disabled:!bg-gray-100 disabled:!border-gray-200 disabled:!text-gray-500';
export const selectedControl = setupControl + ' !border-now-primary !bg-now-primary/5 enabled:hover:!bg-now-primary/10 enabled:active:!bg-now-primary/20';
export const setupPrimary = setupControl + ' !bg-now-primary !border-now-primary !text-white enabled:hover:!bg-now-accent enabled:active:!bg-rose-700';
